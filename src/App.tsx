import { useEffect, useMemo, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { AxiomApiClient } from './api/client';
import { ApiError } from './api/errors';
import { getCurrentNetworkState, subscribeNetworkState, type NetworkState } from './api/network';
import { isReplayResponse, type CitizenTicket, type MetaResponse } from './api/types';
import {
  DEV_EMULATOR_DEFAULT_URL,
  DEV_USB_DEFAULT_URL,
  getConfiguredExtensionFlags,
  getDefaultBaseUrl,
  validateEndpointUrl,
} from './config/env';
import { ComponentShowcase } from './showcase/ComponentShowcase';
import {
  FullScreenPreview,
  type FullScreenPreviewId,
} from './showcase/FullScreenPreviews';
import {
  bindAndroidBackButton,
  popRoute,
  pushRoute,
  type FoundationRoute,
} from './navigation/router';
import {
  clearOfficerSession,
  getOfficerSession,
  getSavedDevServerUrl,
  initSecureStorage,
  listPendingSubmissions,
  listSavedTicketIds,
  purgeOriginState,
  saveDevServerUrl,
  setOfficerSession,
  type PendingSubmissionRecord,
  type SecureStorageBackendMode,
} from './storage/secureStorage';

interface LogEntry {
  id: string;
  label: string;
  status: 'PASS' | 'FAIL' | 'INFO';
  detail: string;
}

function formatError(err: unknown): string {
  if (err instanceof ApiError) {
    const code = err.status !== undefined ? `HTTP ${err.status}` : err.kind.toUpperCase();
    const extNote = err.extensionDisabled ? ' (extension disabled)' : '';
    const reqNote = err.requestId ? ` [req:${err.requestId}]` : '';
    return `${code}${extNote}: ${err.message}${reqNote}`;
  }
  return err instanceof Error ? err.message : 'Unexpected error.';
}

export function App() {
  const isNative = Capacitor.isNativePlatform();
  const [routeStack, setRouteStack] = useState<FoundationRoute[]>(['home']);
  const currentRoute = routeStack[routeStack.length - 1] ?? 'home';
  const [fullScreenPreview, setFullScreenPreview] = useState<FullScreenPreviewId | null>(null);

  const [network, setNetwork] = useState<NetworkState>({ connected: true, connectionType: 'unknown' });
  const [storageMode, setStorageMode] = useState<SecureStorageBackendMode>('memory-only');
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  const [baseUrl, setBaseUrl] = useState<string>(() => getDefaultBaseUrl(isNative, import.meta.env.MODE !== 'production'));
  const [urlInput, setUrlInput] = useState<string>(() => getDefaultBaseUrl(isNative, import.meta.env.MODE !== 'production'));
  const [urlMessage, setUrlMessage] = useState<string | null>(null);

  const [savedTicketIds, setSavedTicketIds] = useState<string[]>([]);
  const [pendingRecords, setPendingRecords] = useState<PendingSubmissionRecord[]>([]);
  const [officerId, setOfficerId] = useState<string | null>(() => getOfficerSession()?.officerId ?? null);

  const extFlags = useMemo(() => getConfiguredExtensionFlags(), []);
  const client = useMemo(
    () => new AxiomApiClient({ baseUrl, devMode: import.meta.env.MODE !== 'production', extensionFlags: extFlags }),
    [baseUrl, extFlags]
  );

  // Diagnostics state (DEV builds only)
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [meta, setMeta] = useState<MetaResponse | null>(null);
  const [counts, setCounts] = useState<{ categories: number; departments: number } | null>(null);
  const [complaintText, setComplaintText] = useState<string>(
    'Synthetic M1 test: street light outage near test square.'
  );
  const [taluka, setTaluka] = useState<string>('Test Taluka');
  const [locality, setLocality] = useState<string>('Test Locality');
  const [lastGrievanceId, setLastGrievanceId] = useState<string>('');
  const [lastIdemKey, setLastIdemKey] = useState<string>('');
  const [lastNonce, setLastNonce] = useState<string>('');
  const [ticketView, setTicketView] = useState<CitizenTicket | null>(null);
  const [officerTokenInput, setOfficerTokenInput] = useState<string>('');
  const [lastSubmissionId, setLastSubmissionId] = useState<string>('');
  const [beforePhotoFile, setBeforePhotoFile] = useState<File | null>(null);
  const [afterPhotoFile, setAfterPhotoFile] = useState<File | null>(null);
  const [evidencePreviewUrl, setEvidencePreviewUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const stackRef = useRef<FoundationRoute[]>(routeStack);
  stackRef.current = routeStack;

  const pushLog = (label: string, status: LogEntry['status'], detail: string) => {
    setLogs((prev) => [{ id: `${Date.now()}-${Math.random()}`, label, status, detail }, ...prev.slice(0, 24)]);
  };

  const refreshStored = async (activeUrl: string) => {
    const [ids, pend] = await Promise.all([
      listSavedTicketIds(activeUrl),
      listPendingSubmissions(activeUrl),
    ]);
    setSavedTicketIds(ids);
    setPendingRecords(pend);
    if (!lastGrievanceId && ids[0]) setLastGrievanceId(ids[0]);
  };

  useEffect(() => {
    let mounted = true;
    void (async () => {
      const storage = await initSecureStorage();
      if (!mounted) return;
      setStorageMode(storage.mode);
      setStorageWarning(storage.warning);

      let activeUrl = getDefaultBaseUrl(isNative, import.meta.env.MODE !== 'production');
      if (import.meta.env.MODE !== 'production') {
        const storedUrl = await getSavedDevServerUrl();
        if (storedUrl !== null) {
          try {
            activeUrl = validateEndpointUrl(storedUrl, true);
          } catch {
            // Keep default if invalid
          }
        }
      }
      if (!mounted) return;
      setBaseUrl(activeUrl);
      setUrlInput(activeUrl);
      await refreshStored(activeUrl);

      const net = await getCurrentNetworkState();
      if (mounted) setNetwork(net);
    })();

    const unsubNet = subscribeNetworkState((state) => setNetwork(state));
    const unsubBack = bindAndroidBackButton(() => {
      const { nextStack, handled } = popRoute(stackRef.current);
      if (handled) {
        setRouteStack(nextStack);
        return true;
      }
      return false;
    });

    return () => {
      mounted = false;
      unsubNet();
      unsubBack();
    };
  }, [isNative]);

  useEffect(() => {
    return () => {
      if (evidencePreviewUrl) URL.revokeObjectURL(evidencePreviewUrl);
    };
  }, [evidencePreviewUrl]);

  const navigate = (next: FoundationRoute) => {
    setRouteStack((prev) => pushRoute(prev, next));
  };

  const handleSaveEndpoint = async (raw: string) => {
    if (import.meta.env.MODE === 'production') return;
    setUrlMessage(null);
    try {
      const validated = validateEndpointUrl(raw, true);
      if (validated !== baseUrl) {
        // Isolate credentials, cached data, and officer session on origin change
        await purgeOriginState(baseUrl);
        setOfficerId(null);
        setTicketView(null);
        setMeta(null);
        setCounts(null);
      }
      await saveDevServerUrl(validated);
      setBaseUrl(validated);
      setUrlInput(validated);
      await refreshStored(validated);
      setUrlMessage('Endpoint updated. Previous origin session cleared for isolation.');
    } catch (err) {
      setUrlMessage(formatError(err));
    }
  };

  const runHealthCheck = async () => {
    setBusy('health');
    try {
      const [metaRes, catRes, deptRes] = await Promise.all([
        client.getMeta(),
        client.getCategories(),
        client.getDepartments(),
      ]);
      setMeta(metaRes.data);
      setCounts({ categories: catRes.data.items.length, departments: deptRes.data.items.length });
      pushLog(
        'Connectivity & Reference',
        'PASS',
        `backend=${metaRes.data.decision_backend}, categories=${catRes.data.items.length}, departments=${deptRes.data.items.length}`
      );
    } catch (err) {
      pushLog('Connectivity & Reference', 'FAIL', formatError(err));
    } finally {
      setBusy(null);
    }
  };

  const runSubmitTest = async (opts?: { forceRetry?: boolean; forceTriageText?: boolean }) => {
    setBusy('submit');
    try {
      const text = opts?.forceTriageText
        ? 'unclear hold triage synthetic M1 test'
        : complaintText.trim();
      const res = await client.submitGrievanceSafe(
        {
          raw_text: text,
          normalized_english: text,
          language: 'en',
          broad_location_taluka: taluka.trim(),
          broad_location_locality: locality.trim(),
          intake_model: 'm1-foundation-test',
          intake_ms: 0,
        },
        opts?.forceRetry
          ? { idempotencyKey: lastIdemKey, recoveryNonce: lastNonce, retry: true }
          : undefined
      );
      setLastIdemKey(res.idempotencyKey);
      setLastNonce(res.recoveryNonce);
      setLastGrievanceId(res.data.grievance_id);
      if (isReplayResponse(res.data)) {
        pushLog(
          'Idempotent Replay',
          'PASS',
          `HTTP ${res.status} REPLAYED grievance_id=${res.data.grievance_id} (no access_token returned, as expected)`
        );
      } else {
        const catLabel = res.data.triage_pending
          ? 'Under manual review (category=null)'
          : res.data.category?.category ?? 'assigned';
        pushLog(
          'Submit Complaint',
          'PASS',
          `HTTP ${res.status} CREATED grievance_id=${res.data.grievance_id} status=${res.data.status} category=${catLabel}`
        );
      }
      await refreshStored(baseUrl);
    } catch (err) {
      pushLog(opts?.forceRetry ? 'Idempotent Replay' : 'Submit Complaint', 'FAIL', formatError(err));
      await refreshStored(baseUrl);
    } finally {
      setBusy(null);
    }
  };

  const runRecoverTest = async () => {
    if (!lastIdemKey || !lastNonce) {
      pushLog('Recover Access', 'FAIL', 'Submit a complaint first to capture idempotency key & nonce.');
      return;
    }
    setBusy('recover');
    try {
      const recovered = await client.recoverTicketAccess(lastIdemKey, lastNonce);
      setLastGrievanceId(recovered.grievance_id);
      pushLog('Recover Access (E05)', 'PASS', `Rotated ticket token stored securely for ${recovered.grievance_id}.`);
      await refreshStored(baseUrl);
    } catch (err) {
      pushLog('Recover Access (E05)', 'FAIL', formatError(err));
    } finally {
      setBusy(null);
    }
  };

  const runFetchTicket = async (useInvalidToken = false) => {
    const gid = lastGrievanceId.trim().toUpperCase();
    if (!gid) {
      pushLog('Ticket Retrieval', 'FAIL', 'Enter or submit a grievance ID first.');
      return;
    }
    setBusy('ticket');
    try {
      const res = await client.getCitizenTicket(
        gid,
        useInvalidToken ? 'invalid-token-probe' : undefined
      );
      setTicketView(res.data);
      pushLog(
        useInvalidToken ? 'Invalid Token Rejection' : 'Ticket Retrieval',
        useInvalidToken ? 'FAIL' : 'PASS',
        `HTTP ${res.status} id=${res.data.grievance_id} status=${res.data.status}`
      );
    } catch (err) {
      pushLog(
        useInvalidToken ? 'Invalid Token Rejection' : 'Ticket Retrieval',
        useInvalidToken && err instanceof ApiError && (err.status === 401 || err.status === 403)
          ? 'PASS'
          : 'FAIL',
        formatError(err)
      );
    } finally {
      setBusy(null);
    }
  };

  const runOfficerVerify = async () => {
    const tok = officerTokenInput.trim();
    if (!tok) {
      pushLog('Officer Verify', 'FAIL', 'Enter an officer token.');
      return;
    }
    setBusy('officer');
    try {
      const res = await client.verifyOfficerToken(tok);
      setOfficerSession({ officerId: res.data.officer_id, officerToken: tok });
      setOfficerId(res.data.officer_id);
      setOfficerTokenInput('');
      pushLog('Officer Verify', 'PASS', `Session active for officer_id=${res.data.officer_id} (memory-only).`);
      const modStatus = await client.getModuleStatus('operations');
      pushLog(
        'Operations Flags (Officer)',
        'INFO',
        `E03=${String(modStatus.data.flags.E03)} E04=${String(modStatus.data.flags.E04)} E05=${String(modStatus.data.flags.E05)}`
      );
    } catch (err) {
      pushLog('Officer Verify', 'FAIL', formatError(err));
    } finally {
      setBusy(null);
    }
  };

  const runOfficerLogout = () => {
    clearOfficerSession();
    setOfficerId(null);
    setEvidencePreviewUrl(null);
    pushLog('Officer Logout', 'PASS', 'Cleared session-scoped officer credentials.');
  };

  const handleAudioPick = async (file: File | undefined) => {
    if (!file) return;
    setBusy('audio');
    try {
      const res = await client.uploadIntakeAudio(file, file.name, file.type || 'audio/wav');
      pushLog('Audio Upload (POST /api/intake)', 'PASS', `HTTP ${res.status} model=${res.data.model}`);
    } catch (err) {
      pushLog('Audio Upload (POST /api/intake)', 'FAIL', formatError(err));
    } finally {
      setBusy(null);
    }
  };

  const handlePairedPhotoUpload = async () => {
    if (!beforePhotoFile || !afterPhotoFile || !lastGrievanceId) {
      pushLog(
        'Evidence Upload (E04)',
        'FAIL',
        'Select both before_photo and after_photo and enter a grievance ID first.'
      );
      return;
    }
    setBusy('photo');
    try {
      const res = await client.uploadEvidencePhotos({
        grievanceId: lastGrievanceId,
        workNote: 'M1 synthetic paired before_after multipart upload verification',
        evidenceMode: 'before_after',
        beforePhoto: {
          blob: beforePhotoFile,
          fileName: beforePhotoFile.name || 'before.png',
          contentType: beforePhotoFile.type || 'image/png',
        },
        afterPhoto: {
          blob: afterPhotoFile,
          fileName: afterPhotoFile.name || 'after.png',
          contentType: afterPhotoFile.type || 'image/png',
        },
      });
      setLastSubmissionId(res.data.submission_id);
      const hasPhotos = Boolean(res.data.before_mime && res.data.after_mime);
      pushLog(
        'Evidence Upload (E04)',
        hasPhotos ? 'PASS' : 'FAIL',
        `HTTP ${res.status} submission_id=${res.data.submission_id} mode=${res.data.evidence_mode ?? 'unknown'} before_mime=${res.data.before_mime ?? 'null'} after_mime=${res.data.after_mime ?? 'null'}`
      );
    } catch (err) {
      pushLog('Evidence Upload (E04)', 'FAIL', formatError(err));
    } finally {
      setBusy(null);
    }
  };

  const handleFetchEvidencePhoto = async () => {
    if (!lastSubmissionId) {
      pushLog('Evidence Photo GET', 'FAIL', 'Upload an evidence photo first.');
      return;
    }
    setBusy('photo-get');
    try {
      const res = await client.fetchEvidencePhoto(lastSubmissionId, 'before');
      if (evidencePreviewUrl) URL.revokeObjectURL(evidencePreviewUrl);
      const objUrl = URL.createObjectURL(res.blob);
      setEvidencePreviewUrl(objUrl);
      pushLog(
        'Evidence Photo GET',
        'PASS',
        `HTTP ${res.status} bytes=${res.blob.size} type=${res.contentType}`
      );
    } catch (err) {
      pushLog('Evidence Photo GET', 'FAIL', formatError(err));
    } finally {
      setBusy(null);
    }
  };

  if (import.meta.env.MODE !== 'production' && fullScreenPreview !== null) {
    return (
      <FullScreenPreview
        preview={fullScreenPreview}
        onNavigate={setFullScreenPreview}
        onExit={() => setFullScreenPreview(null)}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#eef3f7] text-[#0f1f30]">
      <header className="safe-top bg-[#0f1f30] text-white sticky top-0 z-20 border-b border-white/10">
        <div className="max-w-xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <svg width="24" height="24" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <path d="M16 3L29 27H22.5L16 14.5L9.5 27H3L16 3Z" fill="#ffffff" />
              <path d="M16 19L20.5 27H11.5L16 19Z" fill="#34d399" />
            </svg>
            <span className="text-sm font-bold tracking-[0.08em]">AXIOM ZERO</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-medium ${
                network.connected ? 'bg-emerald-500/20 text-emerald-200' : 'bg-red-500/25 text-red-200'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${network.connected ? 'bg-emerald-300' : 'bg-red-300'}`}
              />
              {network.connected ? 'Online' : 'Offline'}
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-xl w-full mx-auto px-4 py-5 pb-24 space-y-4">
        {storageWarning && (
          <div
            role="alert"
            className="rounded-xl border border-[#c26d09]/30 bg-[#fef3dc] px-4 py-3 text-xs text-[#7c4605]"
          >
            <strong className="font-semibold">Storage Notice:</strong> {storageWarning}
          </div>
        )}

        {currentRoute === 'home' && (
          <section className="space-y-4">
            <div className="rounded-2xl bg-white border border-[#dce5ee] p-5 shadow-sm space-y-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#e6f4ee] text-[#1f6b56] text-[11px] font-semibold">
                M1 Foundation Shell
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight">
                Your Voice. <span className="text-[#1f6b56]">Our Priority.</span>
              </h1>
              <p className="text-sm text-[#5f7185]">
                Mobile foundation verified for API connectivity, Android Keystore-backed encrypted
                storage, native HTTP, and navigation. Full Citizen &amp; Officer screens begin in M2–M4.
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#dce5ee] p-4 grid grid-cols-2 gap-3 text-xs">
              <div>
                <div className="text-[#5f7185]">Platform</div>
                <div className="font-semibold mt-0.5">{isNative ? 'Capacitor Android' : 'Web Browser'}</div>
              </div>
              <div>
                <div className="text-[#5f7185]">Protected Storage</div>
                <div className="font-semibold mt-0.5">
                  {storageMode === 'android-keystore' ? 'Android Keystore' : 'Memory Only'}
                </div>
              </div>
              <div>
                <div className="text-[#5f7185]">Saved Tickets (Origin)</div>
                <div className="font-semibold tabular mt-0.5">{savedTicketIds.length}</div>
              </div>
              <div>
                <div className="text-[#5f7185]">Pending Submissions</div>
                <div className="font-semibold tabular mt-0.5">{pendingRecords.length}</div>
              </div>
              <div className="col-span-2">
                <div className="text-[#5f7185]">Officer Session</div>
                <div className="font-semibold mt-0.5">{officerId ? `Active (${officerId})` : 'Signed out'}</div>
              </div>
            </div>

            {import.meta.env.MODE !== 'production' && (
              <div className="grid grid-cols-1 gap-2.5">
                <button
                  type="button"
                  onClick={() => navigate('showcase')}
                  className="w-full min-h-[48px] rounded-xl bg-[#1f6b56] text-white font-semibold text-sm active:scale-[0.99]"
                >
                  Open M2 Component Showcase
                </button>
                <button
                  type="button"
                  onClick={() => navigate('diagnostics')}
                  className="w-full min-h-[48px] rounded-xl bg-white border border-[#c1cedc] text-[#0f1f30] font-semibold text-sm active:scale-[0.99]"
                >
                  Open Dev Diagnostics (M1 Probes)
                </button>
              </div>
            )}
          </section>
        )}

        {import.meta.env.MODE !== 'production' && currentRoute === 'showcase' && (
          <ComponentShowcase onOpenFullScreen={setFullScreenPreview} />
        )}

        {import.meta.env.MODE !== 'production' && currentRoute === 'diagnostics' && (
          <section className="space-y-4">
            <div className="rounded-2xl bg-white border border-[#dce5ee] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold">1. Backend Connectivity &amp; Reference</h2>
                <span className="text-[11px] font-mono text-[#5f7185]">{baseUrl || 'vite-proxy'}</span>
              </div>
              <button
                type="button"
                disabled={busy !== null}
                onClick={() => void runHealthCheck()}
                className="w-full min-h-[44px] rounded-xl bg-[#0f1f30] text-white text-sm font-semibold disabled:opacity-60"
              >
                {busy === 'health' ? 'Checking...' : 'Test /api/meta, /categories, /departments'}
              </button>
              {meta && counts && (
                <div className="text-xs bg-[#f4f7fa] rounded-lg p-3 space-y-1">
                  <div>Backend: <strong>{meta.decision_backend}</strong></div>
                  <div>Embeddings: <strong>{meta.embedding_backend}</strong></div>
                  <div className="tabular">
                    Categories: <strong>{counts.categories}</strong> · Departments:{' '}
                    <strong>{counts.departments}</strong> · Seeded:{' '}
                    <strong>{meta.seeded.history}</strong>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-white border border-[#dce5ee] p-4 space-y-3">
              <h2 className="text-sm font-bold">2. Submit Complaint, Replay &amp; E05 Recovery</h2>
              <textarea
                aria-label="Synthetic complaint text"
                value={complaintText}
                onChange={(e) => setComplaintText(e.target.value)}
                rows={2}
                className="w-full rounded-xl border border-[#dce5ee] px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  aria-label="Taluka"
                  value={taluka}
                  onChange={(e) => setTaluka(e.target.value)}
                  className="rounded-xl border border-[#dce5ee] px-3 py-2 text-xs"
                  placeholder="Taluka"
                />
                <input
                  aria-label="Locality"
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  className="rounded-xl border border-[#dce5ee] px-3 py-2 text-xs"
                  placeholder="Locality"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => void runSubmitTest()}
                  className="min-h-[44px] rounded-xl bg-[#1f6b56] text-white text-xs font-semibold disabled:opacity-60"
                >
                  Submit Test Ticket
                </button>
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => void runSubmitTest({ forceTriageText: true })}
                  className="min-h-[44px] rounded-xl border border-[#c26d09]/40 bg-[#fef3dc] text-[#7c4605] text-xs font-semibold disabled:opacity-60"
                >
                  Test Triage Hold
                </button>
                <button
                  type="button"
                  disabled={busy !== null || !lastIdemKey}
                  onClick={() => void runSubmitTest({ forceRetry: true })}
                  className="min-h-[44px] rounded-xl border border-[#dce5ee] text-xs font-semibold disabled:opacity-50"
                >
                  Replay Same Key
                </button>
                <button
                  type="button"
                  disabled={busy !== null || !lastIdemKey}
                  onClick={() => void runRecoverTest()}
                  className="min-h-[44px] rounded-xl border border-[#dce5ee] text-xs font-semibold disabled:opacity-50"
                >
                  Recover Token (E05)
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#dce5ee] p-4 space-y-3">
              <h2 className="text-sm font-bold">3. Retrieve Saved Ticket &amp; Reject Invalid Token</h2>
              <input
                aria-label="Grievance ID"
                value={lastGrievanceId}
                onChange={(e) => setLastGrievanceId(e.target.value)}
                placeholder="GRV-00801"
                className="w-full rounded-xl border border-[#dce5ee] px-3 py-2 text-sm font-mono"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => void runFetchTicket(false)}
                  className="min-h-[44px] rounded-xl bg-[#0f1f30] text-white text-xs font-semibold disabled:opacity-60"
                >
                  Fetch Saved Ticket
                </button>
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => void runFetchTicket(true)}
                  className="min-h-[44px] rounded-xl border border-[#b42318]/40 bg-[#fde8e8] text-[#b42318] text-xs font-semibold disabled:opacity-60"
                >
                  Test Invalid Token
                </button>
              </div>
              {ticketView && (
                <div className="text-xs bg-[#f4f7fa] rounded-lg p-3 space-y-1">
                  <div className="font-mono font-bold">{ticketView.grievance_id}</div>
                  <div>Status: <strong>{ticketView.status}</strong></div>
                  <div>
                    Category: <strong>{ticketView.category ?? 'Under manual review'}</strong>
                  </div>
                  <div>
                    Department: <strong>{ticketView.department_name ?? 'Pending triage'}</strong>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-white border border-[#dce5ee] p-4 space-y-3">
              <h2 className="text-sm font-bold">4. Officer Auth &amp; Multipart Uploads</h2>
              {!officerId ? (
                <div className="flex gap-2">
                  <input
                    type="password"
                    aria-label="Officer token"
                    value={officerTokenInput}
                    onChange={(e) => setOfficerTokenInput(e.target.value)}
                    placeholder="Officer token (session-only)"
                    className="flex-1 rounded-xl border border-[#dce5ee] px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => void runOfficerVerify()}
                    className="min-h-[44px] px-4 rounded-xl bg-[#0f1f30] text-white text-xs font-semibold"
                  >
                    Verify
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between text-xs bg-[#e6f4ee] rounded-xl px-3 py-2">
                  <span>Officer session: <strong>{officerId}</strong></span>
                  <button
                    type="button"
                    onClick={runOfficerLogout}
                    className="text-[#b42318] font-semibold"
                  >
                    Logout
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 gap-2 text-xs">
                <label className="rounded-xl border border-dashed border-[#dce5ee] p-3 block">
                  <span className="font-semibold block mb-1">Audio Upload Probe (POST /api/intake)</span>
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={(e) => void handleAudioPick(e.target.files?.[0])}
                  />
                </label>
                <div className="rounded-xl border border-dashed border-[#dce5ee] p-3 space-y-2">
                  <span className="font-semibold block">Evidence Photo Upload Probe (E04 before_after)</span>
                  <label className="block">
                    <span className="text-[#5f7185] block">before_photo</span>
                    <input
                      aria-label="Before photo"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => setBeforePhotoFile(e.target.files?.[0] ?? null)}
                    />
                  </label>
                  <label className="block">
                    <span className="text-[#5f7185] block">after_photo</span>
                    <input
                      aria-label="After photo"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => setAfterPhotoFile(e.target.files?.[0] ?? null)}
                    />
                  </label>
                  <button
                    type="button"
                    disabled={busy !== null || !beforePhotoFile || !afterPhotoFile}
                    onClick={() => void handlePairedPhotoUpload()}
                    className="w-full min-h-[44px] rounded-xl bg-[#1f6b56] text-white font-semibold disabled:opacity-50"
                  >
                    Upload Paired Evidence Photos
                  </button>
                </div>
                <button
                  type="button"
                  disabled={busy !== null || !lastSubmissionId}
                  onClick={() => void handleFetchEvidencePhoto()}
                  className="min-h-[44px] rounded-xl border border-[#dce5ee] font-semibold disabled:opacity-50"
                >
                  Fetch Uploaded Evidence Photo
                </button>
                {evidencePreviewUrl && (
                  <img
                    src={evidencePreviewUrl}
                    alt="Verified E04 evidence"
                    className="rounded-lg border border-[#dce5ee] max-h-40 object-contain"
                  />
                )}
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#dce5ee] p-4 space-y-2">
              <h2 className="text-sm font-bold">Diagnostic Log (Redacted)</h2>
              {logs.length === 0 ? (
                <p className="text-xs text-[#5f7185]">No checks run yet.</p>
              ) : (
                <ul className="space-y-1.5 text-xs">
                  {logs.map((entry) => (
                    <li key={entry.id} className="rounded-lg bg-[#f4f7fa] p-2">
                      <span
                        className={`inline-block font-bold mr-1.5 ${
                          entry.status === 'PASS'
                            ? 'text-[#1f6b56]'
                            : entry.status === 'FAIL'
                              ? 'text-[#b42318]'
                              : 'text-[#0f1f30]'
                        }`}
                      >
                        [{entry.status}]
                      </span>
                      <strong>{entry.label}:</strong> {entry.detail}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}

        {import.meta.env.MODE !== 'production' && currentRoute === 'settings' && (
          <section className="space-y-4">
            <div className="rounded-2xl bg-white border border-[#dce5ee] p-4 space-y-3">
              <h2 className="text-sm font-bold">Development Server Endpoint</h2>
              <p className="text-xs text-[#5f7185]">
                Only available in dev builds. Changing destination clears the active officer session
                and isolates saved credentials per origin.
              </p>
              <input
                aria-label="Development server URL"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="http://127.0.0.1:5050"
                className="w-full rounded-xl border border-[#dce5ee] px-3 py-2 text-sm font-mono"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void handleSaveEndpoint(urlInput)}
                  className="min-h-[44px] px-4 rounded-xl bg-[#1f6b56] text-white text-xs font-semibold"
                >
                  Save Endpoint
                </button>
                <button
                  type="button"
                  onClick={() => void handleSaveEndpoint(DEV_USB_DEFAULT_URL)}
                  className="min-h-[44px] px-3 rounded-xl border border-[#dce5ee] text-xs font-semibold"
                >
                  USB (127.0.0.1)
                </button>
                <button
                  type="button"
                  onClick={() => void handleSaveEndpoint(DEV_EMULATOR_DEFAULT_URL)}
                  className="min-h-[44px] px-3 rounded-xl border border-[#dce5ee] text-xs font-semibold"
                >
                  Emulator (10.0.2.2)
                </button>
              </div>
              {urlMessage && <p className="text-xs text-[#0f1f30]">{urlMessage}</p>}
            </div>

            <div className="rounded-2xl bg-white border border-[#dce5ee] p-4 space-y-2 text-xs">
              <h2 className="text-sm font-bold">Configured Dev Feature Flags</h2>
              <div className="grid grid-cols-4 gap-2 font-mono">
                {Object.entries(extFlags).map(([code, enabled]) => (
                  <div
                    key={code}
                    className={`rounded-lg px-2 py-1.5 text-center font-semibold ${
                      enabled ? 'bg-[#e6f4ee] text-[#1f6b56]' : 'bg-[#f4f7fa] text-[#5f7185]'
                    }`}
                  >
                    {code}: {enabled ? 'ON' : 'OFF'}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <nav
        aria-label="Primary navigation"
        className="safe-bottom fixed bottom-0 inset-x-0 bg-white border-t border-[#dce5ee] z-20"
      >
        <div className="max-w-xl mx-auto flex">
          <button
            type="button"
            onClick={() => navigate('home')}
            className={`flex-1 min-h-[56px] text-xs font-semibold ${
              currentRoute === 'home' ? 'text-[#1f6b56]' : 'text-[#5f7185]'
            }`}
          >
            Home
          </button>
          {import.meta.env.MODE !== 'production' && (
            <>
              <button
                type="button"
                onClick={() => navigate('showcase')}
                className={`flex-1 min-h-[56px] text-xs font-semibold ${
                  currentRoute === 'showcase' ? 'text-[#1f6b56]' : 'text-[#526579]'
                }`}
              >
                Showcase
              </button>
              <button
                type="button"
                onClick={() => navigate('diagnostics')}
                className={`flex-1 min-h-[56px] text-xs font-semibold ${
                  currentRoute === 'diagnostics' ? 'text-[#1f6b56]' : 'text-[#526579]'
                }`}
              >
                Diagnostics
              </button>
              <button
                type="button"
                onClick={() => navigate('settings')}
                className={`flex-1 min-h-[56px] text-xs font-semibold ${
                  currentRoute === 'settings' ? 'text-[#1f6b56]' : 'text-[#526579]'
                }`}
              >
                Settings
              </button>
            </>
          )}
        </div>
      </nav>
    </div>
  );
}
