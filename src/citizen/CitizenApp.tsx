import { useCallback, useEffect, useRef, useState } from 'react';
import type { AxiomApiClient } from '../api/client';
import type { CitizenTicket } from '../api/types';
import {
  AppHeader,
  BottomNav,
  BottomSheet,
  Button,
  ChevronRightIcon,
  CitizenComplaintCard,
  ConfirmDialog,
  EmptyState,
  GlobeIcon,
  HomeIcon,
  Input,
  KeyboardIcon,
  LanguageSelector,
  LoadingSkeleton,
  MenuIcon,
  MicIcon,
  NotificationBanner,
  PlusCircleIcon,
  ShieldIcon,
  TextArea,
  TicketIcon,
  type BottomNavItem,
  type LifecycleStatus,
  type SupportedLanguage,
} from '../components/ui';
import {
  INTERFACE_LANGUAGE_OPTIONS,
  getCitizenStrings,
  getComplaintLanguageOptions,
  isInterfaceLanguage,
  type InterfaceLanguage,
} from '../i18n/citizen';
import { registerOverlay } from '../navigation/overlayStack';
import {
  getSavedInterfaceLanguage,
  listSensitiveDrafts,
  removeSensitiveDraft,
  saveInterfaceLanguage,
  saveSensitiveDraft,
  type SecureStorageBackendMode,
} from '../storage/secureStorage';
import { formatHumanDate } from '../utils/formatDate';
import {
  INITIAL_CITIZEN_DRAFT,
  MAX_COMPLAINT_CHARS,
  hasUnsentDraft,
  validateComplaintText,
  type CitizenDraftForm,
  type CitizenTab,
} from './types';
import { VoiceIntakePanel } from './VoiceIntakePanel';
import { cleanupOrphanRecordings } from '../audio/voiceService';

const ACTIVE_DRAFT_ID = 'citizen_active_draft';

const VALID_STATUSES: ReadonlySet<string> = new Set([
  'Pending Citizen Confirmation',
  'In Progress',
  'Resolved',
  'Closed',
]);

function toLifecycleStatus(raw: string): LifecycleStatus {
  if (VALID_STATUSES.has(raw)) {
    return raw as LifecycleStatus;
  }
  return 'In Progress';
}

export interface CitizenAppProps {
  client: AxiomApiClient;
  connected: boolean;
  storageMode: SecureStorageBackendMode;
  savedTicketIds: string[];
  /** Optional dev-only callback slots (never passed in production builds). */
  onOpenDevTool?: (tool: 'diagnostics' | 'showcase' | 'settings') => void;
}

export function CitizenApp({
  client,
  connected,
  storageMode,
  savedTicketIds,
  onOpenDevTool,
}: CitizenAppProps) {
  const [interfaceLang, setInterfaceLang] = useState<InterfaceLanguage>('en');
  const [activeTab, setActiveTab] = useState<CitizenTab>('home');
  const [draft, setDraft] = useState<CitizenDraftForm>(INITIAL_CITIZEN_DRAFT);
  const [touchedText, setTouchedText] = useState(false);
  const [draftValidatedNotice, setDraftValidatedNotice] = useState(false);
  const [transcriptAppliedNotice, setTranscriptAppliedNotice] = useState(false);
  const [langSheetOpen, setLangSheetOpen] = useState(false);
  const [discardDialogOpen, setDiscardDialogOpen] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  const [tickets, setTickets] = useState<CitizenTicket[]>([]);
  const [ticketsLoading, setTicketsLoading] = useState(false);
  const [ticketsError, setTicketsError] = useState<string | null>(null);
  const [ticketsPartialWarning, setTicketsPartialWarning] = useState<string | null>(null);
  const [draftHydrated, setDraftHydrated] = useState(false);

  const s = getCitizenStrings(interfaceLang);
  const complaintLangOptions = getComplaintLanguageOptions(s);
  const validation = validateComplaintText(draft.text);
  const isComposeValid = validation === 'ok';
  const origin = client.getBaseUrl();

  const tabRef = useRef<CitizenTab>(activeTab);
  tabRef.current = activeTab;
  const draftRef = useRef<CitizenDraftForm>(draft);
  draftRef.current = draft;

  // Clean up any orphaned temporary audio files left from a prior crash/session.
  useEffect(() => {
    void cleanupOrphanRecordings();
  }, []);

  // Restore saved non-sensitive interface language preference on mount.
  useEffect(() => {
    let mounted = true;
    void getSavedInterfaceLanguage().then((stored) => {
      if (mounted && isInterfaceLanguage(stored)) {
        setInterfaceLang(stored);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Restore encrypted unsent draft from secure storage (when available) on mount.
  useEffect(() => {
    let mounted = true;
    setDraftHydrated(false);
    void listSensitiveDrafts(origin)
      .then((drafts) => {
        if (!mounted) return;
        const saved = drafts.find((d) => d.draftId === ACTIVE_DRAFT_ID);
        if (saved && (saved.rawText.trim().length > 0 || (saved.locality ?? '').trim().length > 0)) {
          const validLang: SupportedLanguage =
            saved.complaintLanguage === 'mr' ||
            saved.complaintLanguage === 'hi' ||
            saved.complaintLanguage === 'mixed' ||
            saved.complaintLanguage === 'en'
              ? saved.complaintLanguage
              : 'en';
          setDraft((prev) => ({
            ...prev,
            text: saved.rawText,
            areaLandmark: saved.locality ?? '',
            complaintLanguage: validLang,
          }));
        }
      })
      .catch(() => {
        // Ignore read failure; keep empty in-memory form honestly
      })
      .finally(() => {
        if (mounted) setDraftHydrated(true);
      });
    return () => {
      mounted = false;
    };
  }, [origin]);

  // Persist unsent draft to secure storage (debounced) when hydrated.
  useEffect(() => {
    if (!draftHydrated) return;
    const timer = setTimeout(() => {
      if (hasUnsentDraft(draft)) {
        void saveSensitiveDraft(origin, {
          draftId: ACTIVE_DRAFT_ID,
          updatedAt: new Date().toISOString(),
          rawText: draft.text,
          locality: draft.areaLandmark,
          complaintLanguage: draft.complaintLanguage,
        }).catch(() => {
          // Do not crash UI if secure storage write fails
        });
      } else {
        void removeSensitiveDraft(origin, ACTIVE_DRAFT_ID).catch(() => {});
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [draft, draftHydrated, origin]);

  // Load genuinely saved citizen tickets (zero synthetic records, never officer tokens).
  const loadSavedTickets = useCallback(async () => {
    if (savedTicketIds.length === 0) {
      setTickets([]);
      setTicketsError(null);
      setTicketsPartialWarning(null);
      setTicketsLoading(false);
      return;
    }
    if (!connected) {
      setTicketsError(s.ticketLoadErrorMsg);
      setTicketsPartialWarning(null);
      setTicketsLoading(false);
      return;
    }
    setTicketsLoading(true);
    setTicketsError(null);
    setTicketsPartialWarning(null);
    try {
      const ids = savedTicketIds.slice(0, 5);
      const settled = await Promise.allSettled(
        ids.map((id) => client.getCitizenTicket(id))
      );
      const loaded: CitizenTicket[] = [];
      let failedCount = 0;
      for (const r of settled) {
        if (r.status === 'fulfilled') {
          loaded.push(r.value.data);
        } else {
          failedCount += 1;
        }
      }
      if (loaded.length > 0) {
        setTickets(loaded);
        if (failedCount > 0) {
          setTicketsPartialWarning(s.partialTicketLoadMsg);
        }
      } else if (failedCount > 0) {
        // Preserve any previously retrieved ticket snapshot if refresh temporarily fails.
        setTicketsError(s.ticketLoadErrorMsg);
      }
    } catch {
      setTicketsError(s.ticketLoadErrorMsg);
    } finally {
      setTicketsLoading(false);
    }
  }, [client, connected, savedTicketIds, s.ticketLoadErrorMsg, s.partialTicketLoadMsg]);

  useEffect(() => {
    void loadSavedTickets();
  }, [loadSavedTickets]);

  // Hide fixed BottomNav while the Android soft keyboard is open so inputs stay unobstructed.
  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        setKeyboardOpen(true);
      }
    };
    const onFocusOut = () => {
      // Delay briefly so moving focus between inputs does not flash BottomNav.
      setTimeout(() => {
        const tag = document.activeElement?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
          setKeyboardOpen(false);
        }
      }, 120);
    };
    const vv = window.visualViewport;
    const onResize = () => {
      if (!vv) return;
      const shrunk = window.innerHeight - vv.height > 140;
      if (!shrunk) {
        const tag = document.activeElement?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
          setKeyboardOpen(false);
        }
      } else {
        setKeyboardOpen(true);
      }
    };
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    vv?.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
      vv?.removeEventListener('resize', onResize);
    };
  }, []);

  // Register Back button behavior for non-home tabs without silently discarding unsent drafts.
  useEffect(() => {
    if (activeTab === 'home' || discardDialogOpen) return;
    return registerOverlay(`citizen-tab-${activeTab}`, () => {
      if (tabRef.current === 'compose' && hasUnsentDraft(draftRef.current)) {
        setDiscardDialogOpen(true);
        return;
      }
      setActiveTab('home');
    });
  }, [activeTab, discardDialogOpen]);

  const handleSelectInterfaceLang = async (next: InterfaceLanguage) => {
    setInterfaceLang(next);
    setLangSheetOpen(false);
    await saveInterfaceLanguage(next);
  };

  const handleOpenCompose = (mode: 'voice' | 'text') => {
    setDraft((prev) => ({ ...prev, inputMode: mode }));
    setDraftValidatedNotice(false);
    setActiveTab('compose');
  };

  const handleComposeBack = () => {
    if (hasUnsentDraft(draft)) {
      setDiscardDialogOpen(true);
      return;
    }
    setActiveTab('home');
  };

  const handleDiscardDraft = () => {
    setDraft((prev) => ({
      ...INITIAL_CITIZEN_DRAFT,
      complaintLanguage: prev.complaintLanguage,
      inputMode: prev.inputMode,
    }));
    void removeSensitiveDraft(origin, ACTIVE_DRAFT_ID).catch(() => {});
    setTouchedText(false);
    setDraftValidatedNotice(false);
    setTranscriptAppliedNotice(false);
    setDiscardDialogOpen(false);
    setActiveTab('home');
  };

  const handleContinueDraft = () => {
    setTouchedText(true);
    if (!isComposeValid) return;
    // M3.1 boundary: do NOT submit to POST /api/grievances until draft confirmation in M3.3.
    setDraftValidatedNotice(true);
  };

  const navItems: BottomNavItem[] = [
    { id: 'home', label: s.navHome, icon: <HomeIcon className="w-5 h-5" /> },
    {
      id: 'compose',
      label: s.navNewComplaint,
      icon: <PlusCircleIcon className="w-5 h-5" />,
      prominent: true,
    },
    {
      id: 'tickets',
      label: s.navMyTickets,
      icon: <TicketIcon className="w-5 h-5" />,
      ...(savedTicketIds.length > 0 ? { badgeCount: savedTicketIds.length } : {}),
    },
    { id: 'more', label: s.navMore, icon: <MenuIcon className="w-5 h-5" /> },
  ];

  const langChipLabel =
    interfaceLang === 'mr' ? 'मराठी' : interfaceLang === 'hi' ? 'हिन्दी' : 'EN';

  const textError =
    touchedText && validation === 'empty'
      ? s.descriptionEmptyError
      : validation === 'too_long'
        ? s.descriptionTooLongError
        : undefined;

  return (
    <div className="h-dvh overflow-hidden flex flex-col bg-[#eef3f7] text-[#0f1f30]">
      {activeTab === 'home' && (
        <AppHeader
          title={s.appName}
          showLogo
          rightSlot={
            <button
              type="button"
              onClick={() => setLangSheetOpen(true)}
              aria-label={s.langSheetTitle}
              className="ax-focus min-h-[40px] px-3 rounded-full bg-white/12 hover:bg-white/20 text-white text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <GlobeIcon className="w-4 h-4" />
              {langChipLabel}
            </button>
          }
        />
      )}

      {activeTab === 'compose' && (
        <AppHeader
          title={s.composeTitle}
          backLabel={s.backLabel}
          onBack={handleComposeBack}
        />
      )}

      {activeTab === 'tickets' && (
        <AppHeader
          title={s.ticketsTitle}
          backLabel={s.backLabel}
          onBack={() => setActiveTab('home')}
        />
      )}

      {activeTab === 'more' && (
        <AppHeader
          title={s.moreTitle}
          backLabel={s.backLabel}
          onBack={() => setActiveTab('home')}
        />
      )}

      <main
        className={`flex-1 overflow-y-auto max-w-2xl w-full mx-auto px-4 pt-5 space-y-5 ${
          keyboardOpen ? 'pb-8' : 'pb-32'
        }`}
      >
        {!connected && (
          <NotificationBanner
            tone="warning"
            title={s.offlineTitle}
            message={
              storageMode === 'android-keystore'
                ? s.offlineMessage
                : s.offlineMessageMemory
            }
          />
        )}

        {/* HOME */}
        {activeTab === 'home' && (
          <>
            <section className="space-y-2">
              <h2 className="text-[28px] font-extrabold tracking-[-0.02em] leading-[1.2] text-[#0f1f30]">
                {s.heroTitleStart}{' '}
                <span className="text-[#1f6b56]">{s.heroTitleHighlight}</span>
              </h2>
              <p className="text-[15px] text-[#526579] leading-[1.5]">
                {s.heroSubtitle}
              </p>
            </section>

            <section className="space-y-3">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                leftIcon={<MicIcon className="w-5 h-5" />}
                onClick={() => handleOpenCompose('voice')}
              >
                {s.speakCta}
              </Button>
              <Button
                variant="outline"
                size="lg"
                fullWidth
                leftIcon={<KeyboardIcon className="w-5 h-5" />}
                onClick={() => handleOpenCompose('text')}
              >
                {s.typeCta}
              </Button>
            </section>

            <button
              type="button"
              onClick={() => setActiveTab('tickets')}
              className="ax-focus ax-press w-full rounded-[14px] bg-white border border-[#dce5ee] px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer"
            >
              <span className="inline-flex items-center gap-3 min-w-0">
                <span className="w-10 h-10 rounded-full bg-[#e6f4ee] text-[#1f6b56] flex items-center justify-center shrink-0">
                  <TicketIcon className="w-5 h-5" />
                </span>
                <span className="text-left min-w-0">
                  <span className="block text-[15px] font-semibold text-[#0f1f30] leading-[1.35]">
                    {s.trackTitle}
                  </span>
                  <span className="block text-[13px] text-[#526579] leading-[1.4]">
                    {s.trackSubtitle}
                  </span>
                </span>
              </span>
              <ChevronRightIcon className="w-5 h-5 text-[#526579] shrink-0" />
            </button>

            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-[15px] font-bold text-[#0f1f30]">{s.recentActivity}</h3>
                {savedTicketIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('tickets')}
                    className="ax-focus text-[13.5px] font-semibold text-[#1f6b56] min-h-[36px] px-1 cursor-pointer"
                  >
                    {s.viewAll}
                  </button>
                )}
              </div>

              {ticketsLoading ? (
                <LoadingSkeleton variant="card" count={1} label={s.loadingTickets} />
              ) : (
                <div className="space-y-2.5">
                  {(ticketsError || ticketsPartialWarning) && (
                    <NotificationBanner
                      tone="warning"
                      message={ticketsPartialWarning ?? ticketsError ?? s.ticketLoadErrorMsg}
                      action={
                        <Button
                          variant="outline"
                          onClick={() => void loadSavedTickets()}
                        >
                          {s.retryBtn}
                        </Button>
                      }
                    />
                  )}
                  {tickets.length === 0 ? (
                    !ticketsError && (
                      <EmptyState
                        icon={<TicketIcon className="w-6 h-6" />}
                        title={s.emptyTicketsTitle}
                        description={s.emptyTicketsDesc}
                        actionLabel={s.emptyTicketsAction}
                        onAction={() => handleOpenCompose('text')}
                      />
                    )
                  ) : (
                    tickets.slice(0, 2).map((t) => (
                      <CitizenComplaintCard
                        key={t.grievance_id}
                        grievanceId={t.grievance_id}
                        summary={t.masked_text || t.raw_text || t.grievance_id}
                        status={toLifecycleStatus(t.status)}
                        categoryLabel={t.category}
                        departmentLabel={t.department_name}
                        manualReviewLabel={s.manualReviewLabel}
                        expectedResolutionPrefix={s.expectedResolutionPrefix}
                        {...(t.due_date
                          ? { expectedResolutionDate: formatHumanDate(t.due_date, interfaceLang) }
                          : {})}
                        {...(t.category === null ? { derivedState: 'triage-hold' as const } : {})}
                        onPress={() => setActiveTab('tickets')}
                      />
                    ))
                  )}
                </div>
              )}
            </section>

            <p className="text-[12.5px] text-[#526579] leading-[1.45] flex items-start gap-2 pt-1">
              <ShieldIcon className="w-4 h-4 text-[#1f6b56] shrink-0 mt-0.5" />
              <span>{s.privacyLine}</span>
            </p>
          </>
        )}

        {/* COMPOSE (M3.1: Voice honest placeholder + full Text intake validation) */}
        {activeTab === 'compose' && (
          <div className="space-y-5">
            <LanguageSelector
              compact
              purpose="complaint"
              label={s.complaintLangLabel}
              options={complaintLangOptions}
              value={draft.complaintLanguage}
              onChange={(lang: SupportedLanguage) =>
                setDraft((prev) => ({ ...prev, complaintLanguage: lang }))
              }
            />

            <div
              role="tablist"
              aria-label={s.composeTitle}
              className="grid grid-cols-2 p-1 rounded-[12px] bg-[#dde6ef]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={draft.inputMode === 'voice'}
                onClick={() =>
                  setDraft((prev) => ({ ...prev, inputMode: 'voice' }))
                }
                className={[
                  'ax-focus min-h-[44px] rounded-[9px] text-[14.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors',
                  draft.inputMode === 'voice'
                    ? 'bg-white text-[#0f1f30] shadow-xs'
                    : 'text-[#526579]',
                ].join(' ')}
              >
                <MicIcon className="w-4 h-4" />
                {s.tabVoice}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={draft.inputMode === 'text'}
                onClick={() =>
                  setDraft((prev) => ({ ...prev, inputMode: 'text' }))
                }
                className={[
                  'ax-focus min-h-[44px] rounded-[9px] text-[14.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors',
                  draft.inputMode === 'text'
                    ? 'bg-white text-[#0f1f30] shadow-xs'
                    : 'text-[#526579]',
                ].join(' ')}
              >
                <KeyboardIcon className="w-4 h-4" />
                {s.tabText}
              </button>
            </div>

            {draft.inputMode === 'voice' ? (
              <VoiceIntakePanel
                client={client}
                connected={connected}
                strings={s}
                existingTypedText={draft.text}
                onSwitchToText={() =>
                  setDraft((prev) => ({ ...prev, inputMode: 'text' }))
                }
                onApplyTranscript={(text, locality) => {
                  setDraft((prev) => ({
                    ...prev,
                    text,
                    areaLandmark: prev.areaLandmark.trim() ? prev.areaLandmark : (locality ?? ''),
                    inputMode: 'text',
                  }));
                  setTouchedText(false);
                  setDraftValidatedNotice(false);
                  setTranscriptAppliedNotice(true);
                }}
              />
            ) : (
              <section className="space-y-4">
                {transcriptAppliedNotice && (
                  <NotificationBanner
                    tone="success"
                    message={s.voiceDraftAppliedNote}
                    onDismiss={() => setTranscriptAppliedNotice(false)}
                  />
                )}
                <TextArea
                  label={s.descriptionLabel}
                  value={draft.text}
                  onChange={(e) => {
                    setDraftValidatedNotice(false);
                    setDraft((prev) => ({ ...prev, text: e.target.value }));
                  }}
                  onBlur={() => setTouchedText(true)}
                  rows={6}
                  maxLength={MAX_COMPLAINT_CHARS}
                  showCount
                  placeholder={s.descriptionPlaceholder}
                  {...(textError ? { error: textError } : {})}
                />

                <Input
                  label={s.areaLabel}
                  value={draft.areaLandmark}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, areaLandmark: e.target.value }))
                  }
                  placeholder={s.areaPlaceholder}
                  maxLength={120}
                />

                {draftValidatedNotice && (
                  <NotificationBanner
                    tone="info"
                    title={s.draftReadyTitle}
                    message={s.draftReadyMessage}
                  />
                )}

                {hasUnsentDraft(draft) && (
                  <p className="text-[12.5px] text-[#526579] leading-[1.45]">
                    {storageMode === 'android-keystore'
                      ? s.draftSavedSecurely
                      : s.draftMemoryOnlyNote}
                  </p>
                )}

                <div className="space-y-2 pt-1 pb-2">
                  <Button
                    variant="primary"
                    size="lg"
                    fullWidth
                    disabled={!isComposeValid}
                    onClick={handleContinueDraft}
                  >
                    {s.continueBtn}
                  </Button>
                  {hasUnsentDraft(draft) && (
                    <Button
                      variant="ghost"
                      fullWidth
                      onClick={() => setDiscardDialogOpen(true)}
                    >
                      {s.clearDraftBtn}
                    </Button>
                  )}
                </div>
              </section>
            )}
          </div>
        )}

        {/* MY TICKETS (genuine saved tickets only) */}
        {activeTab === 'tickets' && (
          <div className="space-y-4">
            <NotificationBanner tone="info" message={s.ticketsInfoNote} />

            {ticketsLoading ? (
              <LoadingSkeleton variant="card" count={2} label={s.loadingTickets} />
            ) : (
              <div className="space-y-2.5">
                {(ticketsError || ticketsPartialWarning) && (
                  <NotificationBanner
                    tone="warning"
                    message={ticketsPartialWarning ?? ticketsError ?? s.ticketLoadErrorMsg}
                    action={
                      <Button
                        variant="outline"
                        onClick={() => void loadSavedTickets()}
                      >
                        {s.retryBtn}
                      </Button>
                    }
                  />
                )}
                {tickets.length === 0 ? (
                  !ticketsError && (
                    <EmptyState
                      icon={<TicketIcon className="w-6 h-6" />}
                      title={s.emptyTicketsTitle}
                      description={s.emptyTicketsDesc}
                      actionLabel={s.emptyTicketsAction}
                      onAction={() => handleOpenCompose('text')}
                    />
                  )
                ) : (
                  tickets.map((t) => (
                    <CitizenComplaintCard
                      key={t.grievance_id}
                      grievanceId={t.grievance_id}
                      summary={t.masked_text || t.raw_text || t.grievance_id}
                      status={toLifecycleStatus(t.status)}
                      categoryLabel={t.category}
                      departmentLabel={t.department_name}
                      manualReviewLabel={s.manualReviewLabel}
                      expectedResolutionPrefix={s.expectedResolutionPrefix}
                      {...(t.due_date
                        ? { expectedResolutionDate: formatHumanDate(t.due_date, interfaceLang) }
                        : {})}
                      {...(t.category === null ? { derivedState: 'triage-hold' as const } : {})}
                    />
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {/* MORE */}
        {activeTab === 'more' && (
          <div className="space-y-4">
            <section className="rounded-[16px] bg-white border border-[#dce5ee] p-4 space-y-3">
              <h2 className="text-[15px] font-bold text-[#0f1f30] inline-flex items-center gap-2">
                <GlobeIcon className="w-4 h-4 text-[#526579]" />
                {s.appLangLabel}
              </h2>
              <div
                role="radiogroup"
                aria-label={s.appLangLabel}
                className="grid grid-cols-3 gap-2"
              >
                {INTERFACE_LANGUAGE_OPTIONS.map((opt) => {
                  const selected = opt.code === interfaceLang;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => void handleSelectInterfaceLang(opt.code)}
                      className={[
                        'ax-focus ax-press min-h-[48px] px-2 py-2 rounded-[12px] border text-[14px] cursor-pointer',
                        selected
                          ? 'bg-[#e6f4ee] border-[#1f6b56] text-[#175242] font-bold'
                          : 'bg-white border-[#c1cedc] text-[#0f1f30] font-medium',
                      ].join(' ')}
                    >
                      {opt.nativeLabel}
                    </button>
                  );
                })}
              </div>
              <p className="text-[13px] text-[#526579] leading-[1.45]">{s.appLangHelper}</p>
            </section>

            {storageMode === 'android-keystore' ? (
              <NotificationBanner tone="success" message={s.storageSecureLabel} />
            ) : (
              <NotificationBanner
                tone="warning"
                title={s.storageMemoryTitle}
                message={s.storageMemoryDesc}
              />
            )}

            <section className="rounded-[16px] bg-white border border-[#dce5ee] p-4 space-y-1.5">
              <h2 className="text-[15px] font-bold text-[#0f1f30]">{s.privacyCardTitle}</h2>
              <p className="text-[14px] text-[#526579] leading-[1.5]">{s.privacyCardDesc}</p>
            </section>

            <section className="rounded-[16px] bg-white border border-[#dce5ee] p-4 space-y-1.5">
              <h2 className="text-[15px] font-bold text-[#0f1f30]">{s.officerPortalTitle}</h2>
              <p className="text-[14px] text-[#526579] leading-[1.5]">{s.officerPortalDesc}</p>
            </section>

            {import.meta.env.MODE !== 'production' && onOpenDevTool && (
              <section className="rounded-[16px] bg-white border border-dashed border-[#c1cedc] p-4 space-y-2.5">
                <h2 className="text-[14px] font-bold text-[#526579]">
                  Developer Tools (Debug Build Only)
                </h2>
                <div className="grid grid-cols-1 gap-2">
                  <Button variant="outline" onClick={() => onOpenDevTool('diagnostics')}>
                    M1 Diagnostics
                  </Button>
                  <Button variant="outline" onClick={() => onOpenDevTool('showcase')}>
                    M2 Component Showcase
                  </Button>
                  <Button variant="outline" onClick={() => onOpenDevTool('settings')}>
                    Dev Server Settings
                  </Button>
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      {!keyboardOpen && (
        <BottomNav
          ariaLabel={s.appName}
          items={navItems}
          activeId={activeTab}
          onSelect={(id) => {
            setActiveTab(id as CitizenTab);
          }}
        />
      )}

      <BottomSheet
        open={langSheetOpen}
        title={s.langSheetTitle}
        onClose={() => setLangSheetOpen(false)}
      >
        <div className="space-y-2">
          {INTERFACE_LANGUAGE_OPTIONS.map((opt) => {
            const selected = opt.code === interfaceLang;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => void handleSelectInterfaceLang(opt.code)}
                className={[
                  'ax-focus ax-press w-full min-h-[52px] px-4 rounded-[12px] border text-left text-[16px] flex items-center justify-between cursor-pointer',
                  selected
                    ? 'bg-[#e6f4ee] border-[#1f6b56] text-[#175242] font-bold'
                    : 'bg-white border-[#dce5ee] text-[#0f1f30] font-medium',
                ].join(' ')}
              >
                <span>{opt.nativeLabel}</span>
                {selected && <span aria-hidden="true">✓</span>}
              </button>
            );
          })}
          <p className="text-[13px] text-[#526579] pt-1 leading-[1.45]">{s.appLangHelper}</p>
        </div>
      </BottomSheet>

      <ConfirmDialog
        open={discardDialogOpen}
        title={s.discardTitle}
        description={s.discardDesc}
        cancelLabel={s.continueEditing}
        secondaryAction={{
          label: s.saveAndLeave,
          onClick: () => {
            setDiscardDialogOpen(false);
            setActiveTab('home');
          },
        }}
        confirmLabel={s.discardConfirm}
        tone="danger"
        onConfirm={handleDiscardDraft}
        onCancel={() => {
          setDiscardDialogOpen(false);
        }}
      />
    </div>
  );
}
