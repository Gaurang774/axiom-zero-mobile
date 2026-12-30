import { useEffect, useState } from 'react';
import {
  AppHeader,
  BottomNav,
  BottomSheet,
  BriefcaseIcon,
  Button,
  ChevronRightIcon,
  CitizenComplaintCard,
  ClipboardIcon,
  ClockIcon,
  DashboardIcon,
  FilterChips,
  GlobeIcon,
  HomeIcon,
  Input,
  KeyboardIcon,
  LanguageSelector,
  LayersIcon,
  ListIcon,
  MenuIcon,
  MicIcon,
  OfficerComplaintCard,
  PauseIcon,
  PlayIcon,
  PlusCircleIcon,
  SearchBar,
  ShieldIcon,
  StatusBadge,
  TextArea,
  TicketIcon,
  Timeline,
  TrashIcon,
  type BottomNavItem,
  type SupportedLanguage,
} from '../components/ui';
import { registerOverlay } from '../navigation/overlayStack';
import { formatHumanDate } from '../utils/formatDate';

export type FullScreenPreviewId =
  | 'citizen-home'
  | 'compose'
  | 'tracking'
  | 'officer-dash'
  | 'officer-queue';

const CITIZEN_NAV_EN: BottomNavItem[] = [
  { id: 'home', label: 'Home', icon: <HomeIcon className="w-5 h-5" /> },
  {
    id: 'new',
    label: 'New Complaint',
    icon: <PlusCircleIcon className="w-5 h-5" />,
    prominent: true,
  },
  { id: 'tickets', label: 'My Tickets', icon: <TicketIcon className="w-5 h-5" />, badgeCount: 2 },
  { id: 'more', label: 'More', icon: <MenuIcon className="w-5 h-5" /> },
];

const CITIZEN_NAV_MR: BottomNavItem[] = [
  { id: 'home', label: 'मुख्यपृष्ठ', icon: <HomeIcon className="w-5 h-5" /> },
  {
    id: 'new',
    label: 'नवीन तक्रार',
    icon: <PlusCircleIcon className="w-5 h-5" />,
    prominent: true,
  },
  { id: 'tickets', label: 'माझ्या तक्रारी', icon: <TicketIcon className="w-5 h-5" />, badgeCount: 2 },
  { id: 'more', label: 'अधिक', icon: <MenuIcon className="w-5 h-5" /> },
];

const CITIZEN_NAV_HI: BottomNavItem[] = [
  { id: 'home', label: 'होम', icon: <HomeIcon className="w-5 h-5" /> },
  {
    id: 'new',
    label: 'नई शिकायत',
    icon: <PlusCircleIcon className="w-5 h-5" />,
    prominent: true,
  },
  { id: 'tickets', label: 'मेरी शिकायतें', icon: <TicketIcon className="w-5 h-5" />, badgeCount: 2 },
  { id: 'more', label: 'अधिक', icon: <MenuIcon className="w-5 h-5" /> },
];

const OFFICER_NAV: BottomNavItem[] = [
  { id: 'overview', label: 'Overview', icon: <DashboardIcon className="w-5 h-5" /> },
  { id: 'queue', label: 'Queue', icon: <ListIcon className="w-5 h-5" />, badgeCount: 14 },
  { id: 'operations', label: 'Operations', icon: <LayersIcon className="w-5 h-5" /> },
  { id: 'more', label: 'More', icon: <MenuIcon className="w-5 h-5" /> },
];

export interface FullScreenPreviewProps {
  preview: FullScreenPreviewId;
  onNavigate: (next: FullScreenPreviewId) => void;
  onExit: () => void;
}

/**
 * Renders the intended production mobile layout at 100% viewport with zero
 * showcase banner, outer dev header, border frame, or dev bottom navigation.
 * Dev-only — tree-shaken out of production builds.
 */
export function FullScreenPreview({ preview, onNavigate, onExit }: FullScreenPreviewProps) {
  const [lang, setLang] = useState<SupportedLanguage>('en');
  const [complaintLang, setComplaintLang] = useState<SupportedLanguage>('mr');
  const [inputMode, setInputMode] = useState<'voice' | 'text'>('voice');
  const [voiceState, setVoiceState] = useState<'idle' | 'recording' | 'recorded'>('idle');
  const [voiceSec, setVoiceSec] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [text, setText] = useState(
    'दोन दिवसांपासून स्टेशन रोड भागात पाणी पुरवठा बंद आहे.'
  );
  const [locality, setLocality] = useState('');
  const [search, setSearch] = useState('');
  const [queueFilter, setQueueFilter] = useState('all');
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

  useEffect(() => {
    return registerOverlay('fullscreen-preview', onExit);
  }, [onExit]);

  useEffect(() => {
    if (voiceState !== 'recording') return;
    const t = setInterval(() => setVoiceSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [voiceState]);

  const citizenNav =
    lang === 'mr' ? CITIZEN_NAV_MR : lang === 'hi' ? CITIZEN_NAV_HI : CITIZEN_NAV_EN;

  const langBadgeLabel = lang === 'mr' ? 'मराठी' : lang === 'hi' ? 'हिन्दी' : 'EN';
  const cycleLang = () =>
    setLang((cur) => (cur === 'en' ? 'mr' : cur === 'mr' ? 'hi' : 'en'));

  const handleCitizenNav = (id: string) => {
    if (id === 'home') onNavigate('citizen-home');
    else if (id === 'new') onNavigate('compose');
    else if (id === 'tickets') onNavigate('tracking');
  };

  const handleOfficerNav = (id: string) => {
    if (id === 'overview') onNavigate('officer-dash');
    else if (id === 'queue') onNavigate('officer-queue');
  };

  const formatDuration = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  if (preview === 'citizen-home') {
    return (
      <div className="min-h-dvh flex flex-col bg-[#eef3f7] text-[#0f1f30]">
        <AppHeader
          title="AXIOM ZERO"
          showLogo
          rightSlot={
            <button
              type="button"
              onClick={cycleLang}
              aria-label="Switch language preview"
              className="ax-focus min-h-[40px] px-3 rounded-full bg-white/12 hover:bg-white/20 text-white text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <GlobeIcon className="w-4 h-4" />
              {langBadgeLabel}
            </button>
          }
        />

        <main className="flex-1 max-w-2xl w-full mx-auto px-4 pt-6 pb-24 space-y-6">
          {/* Open calm hero — zero unnecessary nested card box */}
          <section className="space-y-2">
            <h2 className="text-[28px] font-extrabold tracking-[-0.02em] leading-[1.15] text-[#0f1f30]">
              Your Voice. <span className="text-[#1f6b56]">Our Priority.</span>
            </h2>
            <p className="text-[15px] text-[#526579] leading-[1.5]">
              Report a civic issue quickly and track updates on this device.
            </p>
          </section>

          {/* Voice-first primary + typing secondary */}
          <section className="space-y-3">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              leftIcon={<MicIcon className="w-5 h-5" />}
              onClick={() => {
                setInputMode('voice');
                onNavigate('compose');
              }}
            >
              Speak your complaint
            </Button>
            <Button
              variant="outline"
              size="lg"
              fullWidth
              leftIcon={<KeyboardIcon className="w-5 h-5" />}
              onClick={() => {
                setInputMode('text');
                onNavigate('compose');
              }}
            >
              Type your complaint
            </Button>
          </section>

          {/* Compact Track quick access */}
          <button
            type="button"
            onClick={() => onNavigate('tracking')}
            className="ax-focus ax-press w-full rounded-[14px] bg-white border border-[#dce5ee] px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer"
          >
            <span className="inline-flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 rounded-full bg-[#e6f4ee] text-[#1f6b56] flex items-center justify-center shrink-0">
                <TicketIcon className="w-5 h-5" />
              </span>
              <span className="text-left min-w-0">
                <span className="block text-[15px] font-semibold text-[#0f1f30] leading-[1.35]">
                  Track a complaint
                </span>
                <span className="block text-[13px] text-[#526579] leading-[1.4]">
                  Use ticket ID or saved complaints
                </span>
              </span>
            </span>
            <ChevronRightIcon className="w-5 h-5 text-[#526579] shrink-0" />
          </button>

          {/* Recent Activity (2 latest synthetic complaints) */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-[#0f1f30]">Recent activity</h3>
              <button
                type="button"
                onClick={() => onNavigate('tracking')}
                className="ax-focus text-[13.5px] font-semibold text-[#1f6b56] min-h-[36px] px-1 cursor-pointer"
              >
                View all
              </button>
            </div>
            <div className="space-y-2.5">
              <CitizenComplaintCard
                grievanceId="GRV-00804"
                summary="दोन दिवसांपासून स्टेशन रोड भागात पाणी पुरवठा बंद आहे."
                status="Pending Citizen Confirmation"
                categoryLabel="Water Supply"
                departmentLabel="Water Supply Department"
                expectedResolutionDate={formatHumanDate('2027-01-03', lang)}
                onPress={() => onNavigate('tracking')}
              />
              <CitizenComplaintCard
                grievanceId="GRV-00805"
                summary="गली नंबर 4 में स्ट्रीट लाइट तीन दिन से बंद है।"
                status="In Progress"
                categoryLabel={null}
                departmentLabel={null}
                derivedState="triage-hold"
                onPress={() => onNavigate('tracking')}
              />
            </div>
          </section>

          {/* Compact accurate privacy statement */}
          <p className="text-[12.5px] text-[#526579] leading-[1.45] flex items-start gap-2 pt-1">
            <ShieldIcon className="w-4 h-4 text-[#1f6b56] shrink-0 mt-0.5" />
            <span>
              Text and voice notes are screened for personal information before processing.
            </span>
          </p>
        </main>

        <BottomNav
          ariaLabel="Citizen navigation"
          items={citizenNav}
          activeId="home"
          onSelect={handleCitizenNav}
        />
      </div>
    );
  }

  if (preview === 'compose') {
    return (
      <div className="min-h-dvh flex flex-col bg-[#eef3f7] text-[#0f1f30]">
        <AppHeader title="New Complaint" onBack={() => onNavigate('citizen-home')} />

        <main className="flex-1 max-w-2xl w-full mx-auto px-4 pt-4 pb-28 space-y-5">
          {/* Compact complaint language selector — no repeated explanatory prose */}
          <LanguageSelector
            compact
            purpose="complaint"
            value={complaintLang}
            onChange={setComplaintLang}
          />

          {/* Clean segmented control: Voice / Text */}
          <div
            role="tablist"
            aria-label="Complaint input method"
            className="grid grid-cols-2 p-1 rounded-[12px] bg-[#dde6ef]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={inputMode === 'voice'}
              onClick={() => setInputMode('voice')}
              className={[
                'ax-focus min-h-[44px] rounded-[9px] text-[14.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors',
                inputMode === 'voice'
                  ? 'bg-white text-[#0f1f30] shadow-xs'
                  : 'text-[#526579]',
              ].join(' ')}
            >
              <MicIcon className="w-4 h-4" />
              Voice
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={inputMode === 'text'}
              onClick={() => setInputMode('text')}
              className={[
                'ax-focus min-h-[44px] rounded-[9px] text-[14.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors',
                inputMode === 'text'
                  ? 'bg-white text-[#0f1f30] shadow-xs'
                  : 'text-[#526579]',
              ].join(' ')}
            >
              <KeyboardIcon className="w-4 h-4" />
              Text
            </button>
          </div>

          {inputMode === 'voice' ? (
            <section className="rounded-[16px] bg-white border border-[#dce5ee] px-5 py-8 flex flex-col items-center text-center gap-5">
              {voiceState === 'idle' && (
                <>
                  <button
                    type="button"
                    aria-label="Start recording"
                    onClick={() => {
                      setVoiceSec(0);
                      setPlaying(false);
                      setVoiceState('recording');
                    }}
                    className="ax-focus ax-press w-24 h-24 rounded-full bg-[#1f6b56] hover:bg-[#195847] text-white flex items-center justify-center shadow-[0_10px_24px_-8px_rgba(31,107,86,0.55)] cursor-pointer"
                  >
                    <MicIcon className="w-10 h-10" />
                  </button>
                  <div className="space-y-1">
                    <p className="text-[17px] font-bold text-[#0f1f30]">Tap to speak</p>
                    <p className="text-[13.5px] text-[#526579]">
                      Describe the issue and location clearly.
                    </p>
                  </div>
                </>
              )}

              {voiceState === 'recording' && (
                <>
                  <button
                    type="button"
                    aria-label="Stop recording"
                    onClick={() => setVoiceState('recorded')}
                    className="ax-focus ax-press w-24 h-24 rounded-full bg-[#b42318] text-white flex items-center justify-center cursor-pointer animate-pulse"
                  >
                    <span className="w-7 h-7 rounded-[6px] bg-white" />
                  </button>
                  <div className="space-y-1">
                    <p className="text-[15px] font-bold text-[#b42318]">Listening…</p>
                    <p className="tabular font-mono text-[22px] font-bold text-[#0f1f30]">
                      {formatDuration(voiceSec)}
                    </p>
                  </div>
                </>
              )}

              {voiceState === 'recorded' && (
                <div className="w-full space-y-4">
                  <div className="flex items-center gap-3 rounded-[12px] bg-[#f4f7fa] border border-[#dce5ee] p-3">
                    <button
                      type="button"
                      aria-label={playing ? 'Pause recording' : 'Play recording'}
                      onClick={() => setPlaying((p) => !p)}
                      className="ax-focus min-w-[48px] min-h-[48px] rounded-full bg-[#1f6b56] text-white flex items-center justify-center cursor-pointer shrink-0"
                    >
                      {playing ? <PauseIcon className="w-5 h-5" /> : <PlayIcon className="w-5 h-5" />}
                    </button>
                    <div className="flex-1 text-left">
                      <p className="text-[14.5px] font-semibold text-[#0f1f30]">Voice note ready</p>
                      <p className="tabular font-mono text-[13px] text-[#526579]">
                        {formatDuration(voiceSec)}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label="Delete recording"
                      onClick={() => {
                        setVoiceState('idle');
                        setVoiceSec(0);
                        setPlaying(false);
                      }}
                      className="ax-focus min-w-[44px] min-h-[44px] rounded-[10px] text-[#b42318] hover:bg-[#fde8e8] flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  </div>
                  <Button
                    variant="outline"
                    fullWidth
                    leftIcon={<MicIcon className="w-4 h-4" />}
                    onClick={() => {
                      setVoiceSec(0);
                      setPlaying(false);
                      setVoiceState('recording');
                    }}
                  >
                    Record again
                  </Button>
                </div>
              )}

              <p className="text-[12px] text-[#526579]">
                Preview only · live microphone capture connects in M3.
              </p>
            </section>
          ) : (
            <section className="space-y-4">
              <TextArea
                label="Describe your complaint"
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={6}
                maxLength={2000}
                showCount
                placeholder="Write what happened and where."
              />
              <Input
                label="Area or landmark"
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                placeholder="e.g. Station Road, Bhokar"
              />
            </section>
          )}
        </main>

        <div className="safe-bottom fixed bottom-0 inset-x-0 bg-white border-t border-[#dce5ee] px-4 py-3">
          <div className="max-w-2xl mx-auto">
            <Button variant="primary" size="lg" fullWidth onClick={() => onNavigate('tracking')}>
              Continue
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (preview === 'tracking') {
    const dueLabel = formatHumanDate('2027-01-03', lang);
    return (
      <div className="min-h-dvh flex flex-col bg-[#eef3f7] text-[#0f1f30]">
        <AppHeader title="My Tickets" onBack={() => onNavigate('citizen-home')} />

        <main className="flex-1 max-w-2xl w-full mx-auto px-4 pt-5 pb-28 space-y-5">
          {/* Open summary header — minimal nesting */}
          <section className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="tabular font-mono text-[13.5px] font-bold text-[#0f1f30] bg-white border border-[#dce5ee] px-2.5 py-1 rounded-[8px]">
                GRV-00804
              </span>
              <StatusBadge
                kind="lifecycle"
                status="Pending Citizen Confirmation"
                audience="citizen"
              />
            </div>
            <h2 className="text-[19px] font-bold text-[#0f1f30] leading-[1.4]">
              दोन दिवसांपासून स्टेशन रोड भागात पाणी पुरवठा बंद आहे.
            </h2>
            <p className="text-[14px] text-[#526579] leading-[1.5]">
              Water Supply · Water Supply Department
            </p>
            <p className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#33465a] tabular">
              <ClockIcon className="w-4 h-4 text-[#1f6b56]" />
              Expected resolution · {dueLabel}
            </p>
          </section>

          {/* Strong progress timeline (backend-supported events only) */}
          <section className="rounded-[16px] bg-white border border-[#dce5ee] p-4 space-y-4">
            <h3 className="text-[15px] font-bold text-[#0f1f30]">Progress</h3>
            <Timeline
              items={[
                {
                  id: 's1',
                  title: 'Complaint submitted',
                  timestamp: formatHumanDate('2026-12-28', lang),
                  description: 'Saved securely on this device.',
                  tone: 'success',
                },
                {
                  id: 's2',
                  title: 'Assigned to department',
                  timestamp: formatHumanDate('2026-12-28', lang),
                  description: 'Water Supply Department',
                  tone: 'success',
                },
                {
                  id: 's3',
                  title: 'Awaiting your confirmation',
                  timestamp: 'Current step',
                  description: 'Please confirm whether the issue is resolved.',
                  tone: 'active',
                },
                {
                  id: 's4',
                  title: 'Closed',
                  timestamp: 'Pending',
                  tone: 'neutral',
                },
              ]}
            />
          </section>

          {/* Next action */}
          <section className="grid grid-cols-2 gap-2.5">
            <Button variant="primary" size="lg">
              Confirm Fixed
            </Button>
            <Button variant="outline" size="lg">
              Reopen Issue
            </Button>
          </section>
        </main>

        <BottomNav
          ariaLabel="Citizen navigation"
          items={citizenNav}
          activeId="tickets"
          onSelect={handleCitizenNav}
        />
      </div>
    );
  }

  if (preview === 'officer-dash') {
    const kpis = [
      {
        label: 'Total cases',
        value: '804',
        note: '800 seeded · 4 live',
        icon: <ClipboardIcon className="w-5 h-5 text-[#2a578a]" />,
        iconBg: 'bg-[#e8f0f9]',
      },
      {
        label: 'Overdue open',
        value: '304',
        note: '304 seeded · 0 live',
        icon: <ClockIcon className="w-5 h-5 text-[#b42318]" />,
        iconBg: 'bg-[#fde8e8]',
        alert: true,
      },
      {
        label: 'Incident groups',
        value: '12',
        note: '3 pending review',
        icon: <LayersIcon className="w-5 h-5 text-[#1f6b56]" />,
        iconBg: 'bg-[#e6f4ee]',
      },
      {
        label: 'Work orders',
        value: '47',
        note: 'Mock dispatches',
        icon: <BriefcaseIcon className="w-5 h-5 text-[#526579]" />,
        iconBg: 'bg-[#eef3f7]',
      },
    ];

    return (
      <div className="min-h-dvh flex flex-col bg-[#eef3f7] text-[#0f1f30]">
        <AppHeader
          title="Overview"
          subtitle="Municipal Operations"
          showLogo
        />

        <main className="flex-1 max-w-2xl w-full mx-auto px-4 pt-4 pb-24 space-y-4">
          {/* Clear dataset origin bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#e6f4ee] text-[#175242] font-semibold">
              Seeded demo data (800) · Live (4)
            </span>
            <span className="text-[#526579] tabular">Updated just now</span>
          </div>

          {/* 4-card KPI grid with consistent outlined icons */}
          <section className="grid grid-cols-2 gap-3">
            {kpis.map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-[14px] bg-white border border-[#dce5ee] p-3.5 space-y-2 shadow-[var(--ax-shadow-card)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12.5px] font-semibold text-[#526579] leading-[1.3]">
                    {kpi.label}
                  </span>
                  <span
                    className={`w-8 h-8 rounded-[8px] ${kpi.iconBg} flex items-center justify-center shrink-0`}
                  >
                    {kpi.icon}
                  </span>
                </div>
                <p
                  className={`tabular text-[26px] font-bold leading-[1.15] ${
                    kpi.alert ? 'text-[#b42318]' : 'text-[#0f1f30]'
                  }`}
                >
                  {kpi.value}
                </p>
                <p className="text-[12px] text-[#526579] leading-[1.35]">{kpi.note}</p>
              </div>
            ))}
          </section>

          {/* SLA Overdue Age Bands */}
          <section className="rounded-[14px] bg-white border border-[#dce5ee] p-4 space-y-3 shadow-[var(--ax-shadow-card)]">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-[15px] font-bold text-[#0f1f30]">Overdue age bands</h3>
              <span className="text-[12px] text-[#526579]">Seeded dataset</span>
            </div>
            {[
              { label: '1–3 days', pct: 8, count: 14 },
              { label: '4–7 days', pct: 18, count: 29 },
              { label: '8–14 days', pct: 32, count: 52 },
              { label: '> 14 days', pct: 85, count: 209, danger: true },
            ].map((band) => (
              <div key={band.label} className="space-y-1">
                <div className="flex justify-between text-[13px]">
                  <span className="text-[#33465a] font-medium">{band.label}</span>
                  <span className="tabular font-semibold text-[#0f1f30]">{band.count}</span>
                </div>
                <div className="h-2 rounded-full bg-[#eef3f7] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${band.danger ? 'bg-[#b42318]' : 'bg-[#1f6b56]'}`}
                    style={{ width: `${band.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </section>
        </main>

        <BottomNav
          ariaLabel="Officer navigation"
          items={OFFICER_NAV}
          activeId="overview"
          onSelect={handleOfficerNav}
        />
      </div>
    );
  }

  // officer-queue
  return (
    <div className="min-h-dvh flex flex-col bg-[#eef3f7] text-[#0f1f30]">
      <AppHeader title="Queue" subtitle="14 requiring review" />

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 pt-4 pb-24 space-y-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search complaints"
          onFilterClick={() => setFilterSheetOpen(true)}
          activeFilterCount={1}
        />

        <FilterChips
          ariaLabel="Queue filters"
          options={[
            { id: 'all', label: 'All', count: 804 },
            { id: 'triage', label: 'Needs Triage', count: 3 },
            { id: 'overdue', label: 'Overdue', count: 304 },
            { id: 'live', label: 'Live', count: 4 },
          ]}
          selectedId={queueFilter}
          onSelect={setQueueFilter}
        />

        <div className="space-y-2.5 pt-0.5">
          <OfficerComplaintCard
            grievanceId="GRV-00807"
            summary="Pipeline leakage near market square causing waterlogging."
            status="In Progress"
            priority="CRITICAL"
            categoryLabel="Pipeline leakage"
            departmentLabel="Water Supply"
            location="Market Square"
            ageLabel="2h ago"
            derivedStates={['safety-flagged']}
          />
          <OfficerComplaintCard
            grievanceId="GRV-00802"
            summary="Unclear report pending manual classification."
            status="In Progress"
            priority="MEDIUM"
            categoryLabel={null}
            departmentLabel={null}
            ageLabel="5h ago"
            derivedStates={['triage-hold']}
          />
          <OfficerComplaintCard
            grievanceId="GRV-00798"
            summary="Blocked drainage near bus stand affecting commuters."
            status="Pending Citizen Confirmation"
            priority="HIGH"
            categoryLabel="Blocked drainage"
            departmentLabel="Sanitation"
            location="Bus Stand"
            ageLabel="3d open"
            derivedStates={['overdue', 'duplicate']}
          />
        </div>
      </main>

      <BottomNav
        ariaLabel="Officer navigation"
        items={OFFICER_NAV}
        activeId="queue"
        onSelect={handleOfficerNav}
      />

      <BottomSheet
        open={filterSheetOpen}
        title="Queue Filters"
        onClose={() => setFilterSheetOpen(false)}
        footer={
          <Button variant="primary" fullWidth onClick={() => setFilterSheetOpen(false)}>
            Apply Filters
          </Button>
        }
      >
        <div className="space-y-3">
          <FilterChips
            ariaLabel="Priority filter"
            options={[
              { id: 'any', label: 'Any' },
              { id: 'high', label: 'High' },
              { id: 'critical', label: 'Critical' },
            ]}
            selectedId="high"
            onSelect={() => undefined}
          />
        </div>
      </BottomSheet>
    </div>
  );
}
