import { Capacitor, CapacitorHttp, type HttpOptions, type HttpResponse } from '@capacitor/core';
import {
  getConfiguredExtensionFlags,
  isDevBuild,
  validateEndpointUrl,
  type ExtensionCode,
  type ExtensionFlagMap,
} from '../config/env';
import { ApiError, classifyHttpError } from './errors';
import { getCurrentNetworkState } from './network';
import type {
  CategoryItem,
  CitizenTicket,
  ConsoleSummaryResponse,
  DepartmentItem,
  EvidenceSubmission,
  GrievanceReplayResponse,
  GrievanceSubmitRequest,
  GrievanceSubmitResponse,
  IntakeResponse,
  ListResponse,
  MetaResponse,
  ModuleStatusResponse,
  OfficerMeResponse,
  RecoverAccessResponse,
} from './types';
import { isReplayResponse } from './types';
import {
  getOfficerSession,
  getTicketToken,
  savePendingSubmission,
  saveTicketToken,
} from '../storage/secureStorage';
import { safeLog } from '../security/redact';

export type AuthRole = 'public' | 'citizen' | 'officer';

export interface MultipartField {
  key: string;
  value: string;
}

export interface MultipartFileField {
  key: string;
  blob: Blob;
  fileName: string;
  contentType: string;
}

export interface RequestOptions {
  method: 'GET' | 'POST' | 'PATCH' | 'PUT';
  path: string;
  auth: AuthRole;
  /** Required when auth === 'citizen' so we never attach an unrelated ticket token. */
  grievanceId?: string;
  /** Explicit token override for verification tests (e.g., invalid-token check). */
  ticketTokenOverride?: string;
  officerTokenOverride?: string;
  headers?: Record<string, string>;
  query?: Record<string, string | number | undefined>;
  body?: unknown;
  timeoutMs?: number;
  signal?: AbortSignal;
  extensionCode?: ExtensionCode;
}

export interface ApiClientConfig {
  baseUrl: string;
  devMode?: boolean;
  extensionFlags?: ExtensionFlagMap;
  defaultTimeoutMs?: number;
}

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

async function blobToPureBase64(blob: Blob): Promise<string> {
  const buf = await blob.arrayBuffer();
  const bytes = new Uint8Array(buf);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function base64ToBlob(base64: string, contentType: string): Blob {
  const clean = base64.includes(',') ? (base64.split(',', 2)[1] ?? '') : base64;
  const bin = atob(clean);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new Blob([bytes], { type: contentType });
}

function buildUrl(baseUrl: string, path: string, query?: Record<string, string | number | undefined>): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const full = `${baseUrl}${normalizedPath}`;
  if (!query) return full;
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== '') {
      params.set(k, String(v));
    }
  }
  const qs = params.toString();
  return qs ? `${full}?${qs}` : full;
}

export class AxiomApiClient {
  private baseUrl: string;
  private readonly devMode: boolean;
  private readonly extensionFlags: ExtensionFlagMap;
  private readonly defaultTimeoutMs: number;

  constructor(config: ApiClientConfig) {
    this.devMode = config.devMode ?? isDevBuild();
    this.baseUrl = validateEndpointUrl(config.baseUrl, this.devMode);
    this.extensionFlags = config.extensionFlags ?? getConfiguredExtensionFlags();
    this.defaultTimeoutMs = config.defaultTimeoutMs ?? 15000;
  }

  getBaseUrl(): string {
    return this.baseUrl;
  }

  setBaseUrl(nextUrl: string): void {
    this.baseUrl = validateEndpointUrl(nextUrl, this.devMode);
  }

  getExtensionFlags(): ExtensionFlagMap {
    return { ...this.extensionFlags };
  }

  private async buildAuthHeaders(opts: {
    auth: AuthRole;
    grievanceId?: string;
    ticketTokenOverride?: string;
    officerTokenOverride?: string;
  }): Promise<{ headers: Record<string, string>; knownSecrets: string[] }> {
    const headers: Record<string, string> = {};
    const knownSecrets: string[] = [];

    if (opts.auth === 'public') {
      // Strictly never attach officer or ticket credentials to public routes.
      return { headers, knownSecrets };
    }

    if (opts.auth === 'citizen') {
      // Strictly never attach officer credentials to citizen routes.
      const token =
        opts.ticketTokenOverride !== undefined
          ? opts.ticketTokenOverride
          : opts.grievanceId
            ? await getTicketToken(this.baseUrl, opts.grievanceId)
            : null;
      if (token) {
        headers['X-Ticket-Token'] = token;
        knownSecrets.push(token);
      }
      return { headers, knownSecrets };
    }

    // Officer route
    const token =
      opts.officerTokenOverride !== undefined
        ? opts.officerTokenOverride
        : getOfficerSession()?.officerToken ?? '';
    if (!token) {
      throw new ApiError({
        kind: 'http',
        status: 401,
        message: 'Officer session required. Please verify your officer token.',
      });
    }
    headers['X-Officer-Token'] = token;
    knownSecrets.push(token);
    return { headers, knownSecrets };
  }

  private async ensureOnline(): Promise<void> {
    const state = await getCurrentNetworkState();
    if (!state.connected) {
      throw new ApiError({
        kind: 'offline',
        message: 'No network connection detected.',
      });
    }
  }

  private async runNativeRequest(
    url: string,
    opts: HttpOptions,
    signal?: AbortSignal
  ): Promise<HttpResponse> {
    if (signal?.aborted) {
      throw new ApiError({ kind: 'aborted', message: 'Request cancelled.' });
    }
    try {
      const requestPromise = CapacitorHttp.request({ ...opts, url });
      if (!signal) {
        return await requestPromise;
      }
      return await new Promise<HttpResponse>((resolve, reject) => {
        const onAbort = () => reject(new ApiError({ kind: 'aborted', message: 'Request cancelled.' }));
        signal.addEventListener('abort', onAbort, { once: true });
        requestPromise.then(
          (res) => {
            signal.removeEventListener('abort', onAbort);
            resolve(res);
          },
          (err) => {
            signal.removeEventListener('abort', onAbort);
            reject(err);
          }
        );
      });
    } catch (err) {
      if (err instanceof ApiError) throw err;
      const msg = err instanceof Error ? err.message : String(err);
      if (/timeout|timed out|SocketTimeout/i.test(msg)) {
        throw new ApiError({ kind: 'timeout', message: 'Server request timed out.' });
      }
      throw new ApiError({ kind: 'network', message: 'Unable to reach the backend server.' });
    }
  }

  private async runWebFetch(
    url: string,
    init: RequestInit,
    timeoutMs: number,
    externalSignal?: AbortSignal
  ): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort('timeout'), timeoutMs);
    const onExternalAbort = () => controller.abort('cancelled');
    if (externalSignal) {
      if (externalSignal.aborted) {
        clearTimeout(timer);
        throw new ApiError({ kind: 'aborted', message: 'Request cancelled.' });
      }
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }

    try {
      return await fetch(url, { ...init, signal: controller.signal });
    } catch (err) {
      if (controller.signal.aborted) {
        if (controller.signal.reason === 'timeout') {
          throw new ApiError({ kind: 'timeout', message: 'Server request timed out.' });
        }
        throw new ApiError({ kind: 'aborted', message: 'Request cancelled.' });
      }
      safeLog('warn', 'http', { event: 'fetch_network_error', errType: err instanceof Error ? err.name : 'unknown' });
      throw new ApiError({ kind: 'network', message: 'Unable to reach the backend server.' });
    } finally {
      clearTimeout(timer);
      if (externalSignal) {
        externalSignal.removeEventListener('abort', onExternalAbort);
      }
    }
  }

  async request<T>(opts: RequestOptions): Promise<{ status: number; data: T; headers: Record<string, string> }> {
    await this.ensureOnline();

    const authOpts: Parameters<AxiomApiClient['buildAuthHeaders']>[0] = { auth: opts.auth };
    if (opts.grievanceId !== undefined) authOpts.grievanceId = opts.grievanceId;
    if (opts.ticketTokenOverride !== undefined) authOpts.ticketTokenOverride = opts.ticketTokenOverride;
    if (opts.officerTokenOverride !== undefined) authOpts.officerTokenOverride = opts.officerTokenOverride;

    const { headers: authHeaders, knownSecrets } = await this.buildAuthHeaders(authOpts);
    const headers: Record<string, string> = {
      Accept: 'application/json',
      ...authHeaders,
      ...(opts.headers ?? {}),
    };

    const hasJsonBody = opts.body !== undefined;
    if (hasJsonBody && !Object.keys(headers).some((k) => k.toLowerCase() === 'content-type')) {
      headers['Content-Type'] = 'application/json';
    }

    const url = buildUrl(this.baseUrl, opts.path, opts.query);
    const timeoutMs = opts.timeoutMs ?? this.defaultTimeoutMs;

    if (Capacitor.isNativePlatform()) {
      const httpOpts: HttpOptions = {
        url,
        method: opts.method,
        headers,
        connectTimeout: timeoutMs,
        readTimeout: timeoutMs,
        responseType: 'json',
      };
      if (hasJsonBody) {
        httpOpts.data = opts.body;
      }
      const res = await this.runNativeRequest(url, httpOpts, opts.signal);
      if (res.status < 200 || res.status >= 300) {
        const errCtx: Parameters<typeof classifyHttpError>[2] = { knownSecrets };
        if (opts.extensionCode !== undefined) errCtx.extensionCode = opts.extensionCode;
        throw classifyHttpError(res.status, res.data, errCtx);
      }
      return {
        status: res.status,
        data: res.data as T,
        headers: res.headers ?? {},
      };
    }

    const init: RequestInit = { method: opts.method, headers };
    if (hasJsonBody) {
      init.body = JSON.stringify(opts.body);
    }
    const res = await this.runWebFetch(url, init, timeoutMs, opts.signal);
    const text = await res.text();
    let parsed: unknown = null;
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = { raw: text };
      }
    }
    if (!res.ok) {
      const errCtx: Parameters<typeof classifyHttpError>[2] = { knownSecrets };
      if (opts.extensionCode !== undefined) errCtx.extensionCode = opts.extensionCode;
      throw classifyHttpError(res.status, parsed, errCtx);
    }
    const respHeaders: Record<string, string> = {};
    res.headers.forEach((v, k) => {
      respHeaders[k] = v;
    });
    return { status: res.status, data: parsed as T, headers: respHeaders };
  }

  /**
   * Multipart upload supporting Capacitor 9 Android native HTTP (`dataType: 'formData'`)
   * and standard browser FormData when running on web dev proxy.
   */
  async uploadMultipart<T>(opts: {
    path: string;
    auth: AuthRole;
    grievanceId?: string;
    ticketTokenOverride?: string;
    officerTokenOverride?: string;
    fields?: MultipartField[];
    files: MultipartFileField[];
    timeoutMs?: number;
    signal?: AbortSignal;
    extensionCode?: ExtensionCode;
  }): Promise<{ status: number; data: T }> {
    await this.ensureOnline();

    const authOpts: Parameters<AxiomApiClient['buildAuthHeaders']>[0] = { auth: opts.auth };
    if (opts.grievanceId !== undefined) authOpts.grievanceId = opts.grievanceId;
    if (opts.ticketTokenOverride !== undefined) authOpts.ticketTokenOverride = opts.ticketTokenOverride;
    if (opts.officerTokenOverride !== undefined) authOpts.officerTokenOverride = opts.officerTokenOverride;

    const { headers: authHeaders, knownSecrets } = await this.buildAuthHeaders(authOpts);
    const url = buildUrl(this.baseUrl, opts.path);
    const timeoutMs = opts.timeoutMs ?? 30000;

    if (Capacitor.isNativePlatform()) {
      const entries: Array<Record<string, string>> = [];
      for (const f of opts.fields ?? []) {
        entries.push({ type: 'string', key: f.key, value: f.value });
      }
      for (const file of opts.files) {
        const b64 = await blobToPureBase64(file.blob);
        entries.push({
          type: 'base64File',
          key: file.key,
          value: b64,
          fileName: file.fileName,
          contentType: file.contentType,
        });
      }

      const res = await this.runNativeRequest(
        url,
        {
          url,
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'multipart/form-data',
            ...authHeaders,
          },
          data: entries,
          dataType: 'formData',
          connectTimeout: timeoutMs,
          readTimeout: timeoutMs,
          responseType: 'json',
        },
        opts.signal
      );

      if (res.status < 200 || res.status >= 300) {
        const errCtx: Parameters<typeof classifyHttpError>[2] = { knownSecrets };
        if (opts.extensionCode !== undefined) errCtx.extensionCode = opts.extensionCode;
        throw classifyHttpError(res.status, res.data, errCtx);
      }
      return { status: res.status, data: res.data as T };
    }

    const formData = new FormData();
    for (const f of opts.fields ?? []) {
      formData.append(f.key, f.value);
    }
    for (const file of opts.files) {
      formData.append(file.key, file.blob, file.fileName);
    }

    const res = await this.runWebFetch(
      url,
      {
        method: 'POST',
        headers: { Accept: 'application/json', ...authHeaders },
        body: formData,
      },
      timeoutMs,
      opts.signal
    );

    const text = await res.text();
    let parsed: unknown = null;
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = { raw: text };
      }
    }
    if (!res.ok) {
      const errCtx: Parameters<typeof classifyHttpError>[2] = { knownSecrets };
      if (opts.extensionCode !== undefined) errCtx.extensionCode = opts.extensionCode;
      throw classifyHttpError(res.status, parsed, errCtx);
    }
    return { status: res.status, data: parsed as T };
  }

  /**
   * Authenticated binary download (e.g., E04 evidence photo GET).
   */
  async fetchBinary(opts: {
    path: string;
    auth: AuthRole;
    officerTokenOverride?: string;
    grievanceId?: string;
    timeoutMs?: number;
    extensionCode?: ExtensionCode;
  }): Promise<{ blob: Blob; contentType: string; status: number }> {
    await this.ensureOnline();

    const authOpts: Parameters<AxiomApiClient['buildAuthHeaders']>[0] = { auth: opts.auth };
    if (opts.grievanceId !== undefined) authOpts.grievanceId = opts.grievanceId;
    if (opts.officerTokenOverride !== undefined) authOpts.officerTokenOverride = opts.officerTokenOverride;

    const { headers: authHeaders, knownSecrets } = await this.buildAuthHeaders(authOpts);
    const url = buildUrl(this.baseUrl, opts.path);
    const timeoutMs = opts.timeoutMs ?? 20000;

    if (Capacitor.isNativePlatform()) {
      const res = await this.runNativeRequest(url, {
        url,
        method: 'GET',
        headers: authHeaders,
        responseType: 'blob',
        connectTimeout: timeoutMs,
        readTimeout: timeoutMs,
      });
      if (res.status < 200 || res.status >= 300) {
        const errCtx: Parameters<typeof classifyHttpError>[2] = { knownSecrets };
        if (opts.extensionCode !== undefined) errCtx.extensionCode = opts.extensionCode;
        throw classifyHttpError(res.status, res.data, errCtx);
      }
      const headerEntry = Object.entries(res.headers ?? {}).find(
        ([k]) => k.toLowerCase() === 'content-type'
      );
      const contentType = headerEntry?.[1] ?? 'application/octet-stream';
      const blob =
        res.data instanceof Blob
          ? res.data
          : base64ToBlob(String(res.data ?? ''), contentType);
      return { blob, contentType, status: res.status };
    }

    const res = await this.runWebFetch(url, { method: 'GET', headers: authHeaders }, timeoutMs);
    if (!res.ok) {
      let body: unknown = null;
      try {
        body = await res.json();
      } catch {
        body = null;
      }
      const errCtx: Parameters<typeof classifyHttpError>[2] = { knownSecrets };
      if (opts.extensionCode !== undefined) errCtx.extensionCode = opts.extensionCode;
      throw classifyHttpError(res.status, body, errCtx);
    }
    const blob = await res.blob();
    return {
      blob,
      contentType: res.headers.get('content-type') ?? blob.type ?? 'application/octet-stream',
      status: res.status,
    };
  }

  // --- Typed convenience endpoints (strictly role-scoped) ---

  getMeta(): Promise<{ status: number; data: MetaResponse; headers: Record<string, string> }> {
    return this.request<MetaResponse>({ method: 'GET', path: '/api/meta', auth: 'public' });
  }

  getConsoleSummary(): Promise<{ status: number; data: ConsoleSummaryResponse; headers: Record<string, string> }> {
    return this.request<ConsoleSummaryResponse>({
      method: 'GET',
      path: '/api/console/summary',
      auth: 'public',
    });
  }

  getCategories(): Promise<{ status: number; data: ListResponse<CategoryItem>; headers: Record<string, string> }> {
    return this.request<ListResponse<CategoryItem>>({
      method: 'GET',
      path: '/api/categories',
      auth: 'public',
    });
  }

  getDepartments(): Promise<{ status: number; data: ListResponse<DepartmentItem>; headers: Record<string, string> }> {
    return this.request<ListResponse<DepartmentItem>>({
      method: 'GET',
      path: '/api/departments',
      auth: 'public',
    });
  }

  verifyOfficerToken(officerToken: string): Promise<{ status: number; data: OfficerMeResponse; headers: Record<string, string> }> {
    return this.request<OfficerMeResponse>({
      method: 'GET',
      path: '/api/officer/me',
      auth: 'officer',
      officerTokenOverride: officerToken,
    });
  }

  getModuleStatus(moduleName: 'intelligence' | 'governance' | 'operations') {
    return this.request<ModuleStatusResponse>({
      method: 'GET',
      path: `/api/${moduleName}/status`,
      auth: 'officer',
    });
  }

  /**
   * Submit grievance safely:
   * - Persists original payload, idempotency_key, and recovery_nonce securely BEFORE sending.
   * - Never blindly auto-retries on uncertain failures.
   * - Handles HTTP 200 idempotent replay (which omits `access_token`) separately from HTTP 201 creation.
   */
  async submitGrievanceSafe(
    payload: GrievanceSubmitRequest,
    options?: {
      idempotencyKey?: string;
      recoveryNonce?: string;
      retry?: boolean;
      e05Enabled?: boolean;
      timeoutMs?: number;
      signal?: AbortSignal;
    }
  ): Promise<{
    status: number;
    outcome: 'CREATED' | 'REPLAYED';
    data: GrievanceSubmitResponse | GrievanceReplayResponse;
    idempotencyKey: string;
    recoveryNonce: string;
    storageSaved: boolean;
  }> {
    const idempotencyKey = options?.idempotencyKey ?? payload.idempotency_key ?? generateId('idem');
    const recoveryNonce = options?.recoveryNonce ?? payload.recovery_nonce ?? generateId('nonce');
    const e05Enabled = options?.e05Enabled ?? this.extensionFlags.E05;

    if (options?.retry && !e05Enabled) {
      throw new ApiError({
        kind: 'validation',
        message: 'Automatic/manual retry with idempotency is blocked because E05 is not enabled on this endpoint.',
      });
    }

    const requestBody: GrievanceSubmitRequest = e05Enabled
      ? {
          ...payload,
          idempotency_key: idempotencyKey,
          recovery_nonce: recoveryNonce,
        }
      : { ...payload };

    // Persist submission credentials BEFORE sending when E05 is enabled so lost replies can be recovered.
    if (e05Enabled) {
      await savePendingSubmission(this.baseUrl, {
        idempotencyKey,
        recoveryNonce,
        payload: requestBody,
        createdAt: new Date().toISOString(),
        status: 'PENDING_SEND',
      });
    }

    try {
      const reqOpts: RequestOptions = {
        method: 'POST',
        path: '/api/grievances',
        auth: 'public',
        headers: e05Enabled ? { 'Idempotency-Key': idempotencyKey } : {},
        body: requestBody,
      };
      if (options?.timeoutMs !== undefined) reqOpts.timeoutMs = options.timeoutMs;
      if (options?.signal !== undefined) reqOpts.signal = options.signal;

      const res = await this.request<GrievanceSubmitResponse | GrievanceReplayResponse>(reqOpts);

      if (isReplayResponse(res.data)) {
        let storageSaved = true;
        if (e05Enabled) {
          try {
            await savePendingSubmission(this.baseUrl, {
              idempotencyKey,
              recoveryNonce,
              payload: requestBody,
              createdAt: new Date().toISOString(),
              status: 'CONFIRMED',
              grievanceId: res.data.grievance_id,
            });
          } catch {
            storageSaved = false;
          }
        }
        return {
          status: res.status,
          outcome: 'REPLAYED',
          data: res.data,
          idempotencyKey,
          recoveryNonce,
          storageSaved,
        };
      }

      // Server ALREADY created the ticket — never fail/trigger resubmit if local secure storage throws.
      let storageSaved = true;
      try {
        if (res.data.access_token) {
          await saveTicketToken(this.baseUrl, res.data.grievance_id, res.data.access_token);
        }
        if (e05Enabled) {
          await savePendingSubmission(this.baseUrl, {
            idempotencyKey,
            recoveryNonce,
            payload: requestBody,
            createdAt: new Date().toISOString(),
            status: 'CONFIRMED',
            grievanceId: res.data.grievance_id,
          });
        }
      } catch {
        storageSaved = false;
        safeLog('warn', 'storage', { event: 'post_create_token_persist_failed' });
      }
      return {
        status: res.status,
        outcome: 'CREATED',
        data: res.data,
        idempotencyKey,
        recoveryNonce,
        storageSaved,
      };
    } catch (err) {
      if (e05Enabled) {
        try {
          if (err instanceof ApiError && err.status === 409) {
            await savePendingSubmission(this.baseUrl, {
              idempotencyKey,
              recoveryNonce,
              payload: requestBody,
              createdAt: new Date().toISOString(),
              status: 'CONFLICT',
            });
          } else {
            // Uncertain outcome (network drop / timeout / 5xx) — preserve key & nonce honestly.
            await savePendingSubmission(this.baseUrl, {
              idempotencyKey,
              recoveryNonce,
              payload: requestBody,
              createdAt: new Date().toISOString(),
              status: 'UNCERTAIN',
            });
          }
        } catch {
          // Do not mask original HTTP/network error
        }
      }
      throw err;
    }
  }

  async recoverTicketAccess(idempotencyKey: string, recoveryNonce: string): Promise<RecoverAccessResponse> {
    const res = await this.request<RecoverAccessResponse>({
      method: 'POST',
      path: '/api/governance/recover',
      auth: 'public',
      extensionCode: 'E05',
      body: {
        idempotency_key: idempotencyKey,
        recovery_nonce: recoveryNonce,
      },
    });
    if (res.data.access_token && res.data.grievance_id) {
      await saveTicketToken(this.baseUrl, res.data.grievance_id, res.data.access_token);
    }
    return res.data;
  }

  getCitizenTicket(grievanceId: string, ticketTokenOverride?: string) {
    const opts: RequestOptions = {
      method: 'GET',
      path: `/api/grievances/${encodeURIComponent(grievanceId.trim().toUpperCase())}`,
      auth: 'citizen',
      grievanceId,
    };
    if (ticketTokenOverride !== undefined) opts.ticketTokenOverride = ticketTokenOverride;
    return this.request<CitizenTicket>(opts);
  }

  confirmCitizenTicket(
    grievanceId: string,
    options?: { ticketTokenOverride?: string; timeoutMs?: number }
  ) {
    const opts: RequestOptions = {
      method: 'POST',
      path: `/api/grievances/${encodeURIComponent(grievanceId.trim().toUpperCase())}/confirm`,
      auth: 'citizen',
      grievanceId,
    };
    if (options?.ticketTokenOverride !== undefined) {
      opts.ticketTokenOverride = options.ticketTokenOverride;
    }
    if (options?.timeoutMs !== undefined) opts.timeoutMs = options.timeoutMs;
    return this.request<CitizenTicket>(opts);
  }

  disputeCitizenTicket(
    grievanceId: string,
    reason: string,
    options?: { ticketTokenOverride?: string; timeoutMs?: number }
  ) {
    const opts: RequestOptions = {
      method: 'POST',
      path: `/api/grievances/${encodeURIComponent(grievanceId.trim().toUpperCase())}/dispute`,
      auth: 'citizen',
      grievanceId,
      body: { reason: reason.trim() },
    };
    if (options?.ticketTokenOverride !== undefined) {
      opts.ticketTokenOverride = options.ticketTokenOverride;
    }
    if (options?.timeoutMs !== undefined) opts.timeoutMs = options.timeoutMs;
    return this.request<CitizenTicket>(opts);
  }

  parseIntakeText(
    text: string,
    options?: { useIntake?: boolean; signal?: AbortSignal; timeoutMs?: number }
  ) {
    const req: RequestOptions = {
      method: 'POST',
      path: '/api/intake/draft',
      auth: 'public',
      body: {
        text,
        use_intake: options?.useIntake ?? true,
      },
      timeoutMs: options?.timeoutMs ?? 20000,
    };
    if (options?.signal !== undefined) req.signal = options.signal;
    return this.request<IntakeResponse>(req);
  }

  uploadIntakeAudio(
    audioBlob: Blob,
    fileName: string,
    contentType: string,
    options?: { signal?: AbortSignal; timeoutMs?: number }
  ) {
    const req: Parameters<AxiomApiClient['uploadMultipart']>[0] = {
      path: '/api/intake',
      auth: 'public',
      files: [{ key: 'audio', blob: audioBlob, fileName, contentType }],
      timeoutMs: options?.timeoutMs ?? 40000,
    };
    if (options?.signal !== undefined) req.signal = options.signal;
    return this.uploadMultipart<IntakeResponse>(req);
  }

  uploadEvidencePhotos(opts: {
    grievanceId: string;
    workNote: string;
    evidenceMode?: string;
    beforePhoto?: { blob: Blob; fileName: string; contentType: string };
    afterPhoto?: { blob: Blob; fileName: string; contentType: string };
  }) {
    const fields: MultipartField[] = [{ key: 'work_note', value: opts.workNote }];
    if (opts.evidenceMode) fields.push({ key: 'evidence_mode', value: opts.evidenceMode });

    const files: MultipartFileField[] = [];
    if (opts.beforePhoto) {
      files.push({ key: 'before_photo', ...opts.beforePhoto });
    }
    if (opts.afterPhoto) {
      files.push({ key: 'after_photo', ...opts.afterPhoto });
    }
    return this.uploadMultipart<EvidenceSubmission>({
      path: `/api/operations/grievances/${encodeURIComponent(opts.grievanceId.trim().toUpperCase())}/evidence`,
      auth: 'officer',
      fields,
      files,
      extensionCode: 'E04',
    });
  }

  fetchEvidencePhoto(submissionId: string, side: 'before' | 'after') {
    return this.fetchBinary({
      path: `/api/operations/evidence/${encodeURIComponent(submissionId)}/photo/${side}`,
      auth: 'officer',
      extensionCode: 'E04',
    });
  }
}
