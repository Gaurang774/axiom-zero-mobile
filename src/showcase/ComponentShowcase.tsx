import { useEffect, useState } from 'react';
import {
  AppHeader,
  BottomNav,
  BottomSheet,
  Button,
  CitizenComplaintCard,
  ConfirmDialog,
  DashboardIcon,
  EmptyState,
  ErrorMessage,
  FileUploadControl,
  FilterChips,
  HomeIcon,
  Input,
  KeyboardIcon,
  LanguageSelector,
  LayersIcon,
  ListIcon,
  LoadingSkeleton,
  MenuIcon,
  MicIcon,
  NotificationBanner,
  OfficerComplaintCard,
  PlusCircleIcon,
  SearchBar,
  ShieldIcon,
  StatusBadge,
  TextArea,
  TicketIcon,
  Timeline,
  VoiceRecorder,
  type BottomNavItem,
  type SupportedLanguage,
  type VoiceRecorderState,
} from '../components/ui';

type ShowcaseSection =
  | 'components'
  | 'citizen-home'
  | 'compose'
  | 'tracking'
  | 'officer-dash'
  | 'officer-queue';

const SECTION_CHIPS = [
  { id: 'components', label: 'All Components' },
  { id: 'citizen-home', label: 'Citizen Home' },
  { id: 'compose', label: 'Complaint Compose' },
  { id: 'tracking', label: 'Ticket Tracking' },
  { id: 'officer-dash', label: 'Officer Overview' },
  { id: 'officer-queue', label: 'Officer Queue' },
];

const CITIZEN_NAV_ITEMS: BottomNavItem[] = [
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

const OFFICER_NAV_ITEMS: BottomNavItem[] = [
  { id: 'overview', label: 'Overview', icon: <DashboardIcon className="w-5 h-5" /> },
  { id: 'queue', label: 'Queue', icon: <ListIcon className="w-5 h-5" />, badgeCount: 14 },
  { id: 'operations', label: 'Operations', icon: <LayersIcon className="w-5 h-5" /> },
  { id: 'more', label: 'More', icon: <MenuIcon className="w-5 h-5" /> },
];

import type { FullScreenPreviewId } from './FullScreenPreviews';

export interface ComponentShowcaseProps {
  onOpenFullScreen?: (screen: FullScreenPreviewId) => void;
}

export function ComponentShowcase({ onOpenFullScreen }: ComponentShowcaseProps) {
  const [section, setSection] = useState<ShowcaseSection>('components');
  const [uiLang, setUiLang] = useState<SupportedLanguage>('en');
  const [complaintLang, setComplaintLang] = useState<SupportedLanguage>('mr');
  const [composeText, setComposeText] = useState(
    'दोन दिवसांपासून स्टेशन रोड भागात पाणी पुरवठा बंद आहे. कृपया तातडीने तपासा.'
  );
  const [searchValue, setSearchValue] = useState('');
  const [queueFilter, setQueueFilter] = useState('all');
  const [voiceState, setVoiceState] = useState<VoiceRecorderState>('idle');
  const [voiceSec, setVoiceSec] = useState(0);
  const [voicePlaying, setVoicePlaying] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sampleFile, setSampleFile] = useState<{
    name: string;
    sizeBytes: number;
    mimeType: string;
  } | null>(null);
  const [citizenTab, setCitizenTab] = useState('home');
  const [officerTab, setOfficerTab] = useState('overview');
  const [showBanner, setShowBanner] = useState(true);

  useEffect(() => {
    if (voiceState !== 'recording') return;
    const t = setInterval(() => setVoiceSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [voiceState]);

  const handleVoiceStart = () => {
    setVoiceSec(0);
    setVoicePlaying(false);
    setVoiceState('recording');
  };

  return (
    <div className="space-y-4">
      <NotificationBanner
        tone="info"
        title="Design System Showcase (Dev Only)"
        message="Visual previews use synthetic data only and are excluded from production builds."
      />

      <FilterChips
        ariaLabel="Showcase sections"
        options={SECTION_CHIPS}
        selectedId={section}
        onSelect={(id) => setSection(id as ShowcaseSection)}
      />

      {onOpenFullScreen && (
        <div className="rounded-[12px] bg-white border border-[#dce5ee] p-3 space-y-2">
          <p className="text-[12.5px] font-semibold text-[#526579]">
            Full-Screen Production Previews (no showcase banner or outer nav)
          </p>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['citizen-home', 'Citizen Home'],
                ['compose', 'Compose'],
                ['tracking', 'Tracking'],
                ['officer-dash', 'Officer Overview'],
                ['officer-queue', 'Officer Queue'],
              ] as Array<[FullScreenPreviewId, string]>
            ).map(([id, label]) => (
              <Button
                key={id}
                variant="outline"
                onClick={() => onOpenFullScreen(id)}
                className="min-h-[40px] px-3 py-1.5 text-[13px]"
              >
                {label}
              </Button>
            ))}
          </div>
        </div>
      )}

      {section === 'components' && (
        <div className="space-y-5">
          {/* Buttons */}
          <section className="rounded-[16px] bg-white border border-[#dce5ee] p-4 space-y-3">
            <h2 className="text-[16px] font-bold text-[#0f1f30]">1. Buttons (48dp touch targets)</h2>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="primary">Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="danger">Danger</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="primary" loading>
                Saving
              </Button>
            </div>
            <Button variant="primary" disabled fullWidth>
              Disabled Action
            </Button>
          </section>

          {/* Inputs & Devanagari */}
          <section className="rounded-[16px] bg-white border border-[#dce5ee] p-4 space-y-3">
            <h2 className="text-[16px] font-bold text-[#0f1f30]">2. Inputs &amp; Devanagari Text</h2>
            <Input
              label="Area / Locality (परिसर)"
              placeholder="e.g. स्टेशन रोड / Station Road"
              helperText="Enter the nearest landmark or road name."
            />
            <Input
              label="Ticket ID"
              defaultValue="BAD-ID"
              error="Please check your ticket number and try again."
            />
            <TextArea
              label="Complaint description (तक्रार / शिकायत)"
              value={composeText}
              onChange={(e) => setComposeText(e.target.value)}
              maxLength={2000}
              showCount
              helperText="हिन्दी उदाहरण: गली में स्ट्रीट लाइट तीन दिन से बंद है।"
            />
          </section>

          {/* Status Badges */}
          <section className="rounded-[16px] bg-white border border-[#dce5ee] p-4 space-y-3">
            <h2 className="text-[16px] font-bold text-[#0f1f30]">
              3. Status Badges (Lifecycle vs Derived)
            </h2>
            <div className="space-y-2">
              <p className="text-[12.5px] font-semibold text-[#526579]">
                Backend Lifecycle Statuses (Solid border)
              </p>
              <div className="flex flex-wrap gap-2">
                <StatusBadge kind="lifecycle" status="Pending Citizen Confirmation" audience="citizen" />
                <StatusBadge kind="lifecycle" status="In Progress" audience="citizen" />
                <StatusBadge kind="lifecycle" status="Resolved" audience="citizen" />
                <StatusBadge kind="lifecycle" status="Closed" audience="citizen" />
              </div>
              <p className="text-[12.5px] font-semibold text-[#526579] pt-1">
                Derived Presentation States (Dashed border)
              </p>
              <div className="flex flex-wrap gap-2">
                <StatusBadge kind="derived" state="overdue" />
                <StatusBadge kind="derived" state="blocked" />
                <StatusBadge kind="derived" state="triage-hold" />
                <StatusBadge kind="derived" state="safety-flagged" />
                <StatusBadge kind="derived" state="duplicate" />
                <StatusBadge kind="derived" state="pending-sync" />
              </div>
            </div>
          </section>

          {/* Language Selector */}
          <section className="rounded-[16px] bg-white border border-[#dce5ee] p-4 space-y-4">
            <h2 className="text-[16px] font-bold text-[#0f1f30]">
              4. Language Selector (Interface vs Complaint)
            </h2>
            <LanguageSelector purpose="interface" value={uiLang} onChange={setUiLang} />
            <LanguageSelector purpose="complaint" value={complaintLang} onChange={setComplaintLang} />
          </section>

          {/* Complaint Cards */}
          <section className="space-y-3">
            <h2 className="text-[16px] font-bold text-[#0f1f30] px-1">
              5. Complaint Cards (Separate Citizen &amp; Officer Contracts)
            </h2>
            <CitizenComplaintCard
              grievanceId="GRV-00804"
              summary="दोन दिवसांपासून स्टेशन रोड भागात पाणी पुरवठा बंद आहे."
              status="Pending Citizen Confirmation"
              categoryLabel="Water Supply"
              departmentLabel="Water Supply Department"
              location="Station Road, Bhokar"
              expectedResolutionDate="2027-01-04"
            />
            <CitizenComplaintCard
              grievanceId="GRV-00805"
              summary="Unclear issue reported near market square."
              status="In Progress"
              categoryLabel={null}
              departmentLabel={null}
              derivedState="triage-hold"
            />
            <OfficerComplaintCard
              grievanceId="GRV-00806"
              summary="Recurring blocked drainage near bus stand affecting morning commuters."
              status="In Progress"
              priority="HIGH"
              categoryLabel="Blocked drainage"
              departmentLabel="Sanitation"
              location="Bus Stand"
              ageLabel="3d open"
              derivedStates={['overdue', 'duplicate']}
            />
          </section>

          {/* Voice Recorder & File Upload */}
          <section className="space-y-3">
            <h2 className="text-[16px] font-bold text-[#0f1f30] px-1">
              6. Voice Recorder &amp; File Upload (Simulated States in M2)
            </h2>
            <VoiceRecorder
              state={voiceState}
              durationSeconds={voiceSec}
              isPlaying={voicePlaying}
              previewNotice="Visual preview only in M2. Native microphone recording will be connected in M3."
              onStartRecord={handleVoiceStart}
              onStopRecord={() => setVoiceState('recorded')}
              onTogglePlayback={() => setVoicePlaying((p) => !p)}
              onReRecord={handleVoiceStart}
              onDelete={() => {
                setVoiceState('idle');
                setVoiceSec(0);
                setVoicePlaying(false);
              }}
            />
            <div className="rounded-[16px] bg-white border border-[#dce5ee] p-4 space-y-3">
              <FileUploadControl
                label="Upload supporting photo"
                accept="image/jpeg,image/png,image/webp"
                maxBytes={5 * 1024 * 1024}
                selectedFile={sampleFile}
                onFileSelect={(file) => {
                  if (!file) return;
                  setSampleFile({
                    name: file.name,
                    sizeBytes: file.size,
                    mimeType: file.type,
                  });
                }}
                onClear={() => setSampleFile(null)}
              />
            </div>
          </section>

          {/* Search, Chips, Timeline */}
          <section className="rounded-[16px] bg-white border border-[#dce5ee] p-4 space-y-4">
            <h2 className="text-[16px] font-bold text-[#0f1f30]">
              7. Search Bar, Filter Chips &amp; Timeline
            </h2>
            <SearchBar
              value={searchValue}
              onChange={setSearchValue}
              onFilterClick={() => setSheetOpen(true)}
              activeFilterCount={2}
            />
            <FilterChips
              options={[
                { id: 'all', label: 'All', count: 24 },
                { id: 'overdue', label: 'Overdue', count: 5 },
                { id: 'triage', label: 'Needs Triage', count: 3 },
              ]}
              selectedId={queueFilter}
              onSelect={setQueueFilter}
            />
            <Timeline
              items={[
                {
                  id: '1',
                  title: 'Complaint received',
                  timestamp: 'Today, 10:15',
                  description: 'Saved securely on this device. Personal information screened.',
                  tone: 'success',
                },
                {
                  id: '2',
                  title: 'Assigned to Water Supply Department',
                  timestamp: 'Today, 10:16',
                  description: 'Expected resolution date: 2027-01-04',
                  tone: 'active',
                },
                {
                  id: '3',
                  title: 'An officer will review your complaint',
                  timestamp: 'Pending',
                  tone: 'warning',
                },
              ]}
            />
          </section>

          {/* Banners, Errors, Skeletons, Empty */}
          <section className="space-y-3">
            <h2 className="text-[16px] font-bold text-[#0f1f30] px-1">
              8. Banners, Errors, Loading &amp; Empty States
            </h2>
            {showBanner && (
              <NotificationBanner
                tone="success"
                message="Saved securely on this device."
                onDismiss={() => setShowBanner(false)}
              />
            )}
            <NotificationBanner
              tone="warning"
              title="No internet connection"
              message="Your draft stays available while offline. Submit once you reconnect."
            />
            <ErrorMessage
              title="Service temporarily unavailable"
              message="We could not check your ticket right now. Please try again in a moment."
              retryLabel="Retry safely"
              onRetry={() => undefined}
            />
            <LoadingSkeleton variant="card" count={1} />
            <EmptyState
              icon={<TicketIcon className="w-6 h-6" />}
              title="No tickets saved yet"
              description="Complaints submitted on this device will appear here for easy tracking."
              actionLabel="New Complaint"
              onAction={() => setSection('compose')}
            />
          </section>

          {/* Dialog & Sheet Triggers */}
          <section className="rounded-[16px] bg-white border border-[#dce5ee] p-4 space-y-3">
            <h2 className="text-[16px] font-bold text-[#0f1f30]">
              9. Dialog &amp; Bottom Sheet (Android Back Dismisses First)
            </h2>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={() => setDialogOpen(true)}>
                Open ConfirmDialog
              </Button>
              <Button variant="outline" onClick={() => setSheetOpen(true)}>
                Open BottomSheet
              </Button>
            </div>
          </section>
        </div>
      )}

      {/* PREVIEW 1: Citizen Home */}
      {section === 'citizen-home' && (
        <div className="rounded-[20px] border border-[#c1cedc] overflow-hidden bg-[#eef3f7]">
          <AppHeader
            title="AXIOM ZERO"
            subtitle="Municipal Grievance Portal"
            showLogo
            useSafeArea={false}
          />
          <div className="p-4 space-y-4">
            <div className="rounded-[16px] bg-white border border-[#dce5ee] p-5 space-y-3">
              <h2 className="text-[24px] font-extrabold tracking-tight leading-[1.2] text-[#0f1f30]">
                Your Voice. <span className="text-[#1f6b56]">Our Priority.</span>
              </h2>
              <p className="text-[15px] text-[#526579] leading-[1.5]">
                Report a civic issue in Marathi, Hindi, English, or mixed language.
              </p>
              <div className="grid grid-cols-1 gap-2.5 pt-1">
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  leftIcon={<MicIcon className="w-5 h-5" />}
                  onClick={() => setSection('compose')}
                >
                  Speak your complaint
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  fullWidth
                  leftIcon={<KeyboardIcon className="w-5 h-5" />}
                  onClick={() => setSection('compose')}
                >
                  Type your complaint
                </Button>
              </div>
              <div className="flex items-center gap-2 text-[13px] text-[#175242] bg-[#e6f4ee] rounded-[10px] px-3 py-2 font-medium">
                <ShieldIcon className="w-4 h-4 shrink-0" />
                Personal information screened before processing.
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-[15px] font-bold text-[#0f1f30]">Recent Ticket</h3>
                <button
                  type="button"
                  onClick={() => setSection('tracking')}
                  className="text-[13px] font-semibold text-[#1f6b56] min-h-[36px] px-1 cursor-pointer"
                >
                  View all
                </button>
              </div>
              <CitizenComplaintCard
                grievanceId="GRV-00804"
                summary="दोन दिवसांपासून स्टेशन रोड भागात पाणी पुरवठा बंद आहे."
                status="In Progress"
                categoryLabel="Water Supply"
                departmentLabel="Water Supply Department"
                expectedResolutionDate="2027-01-04"
                onPress={() => setSection('tracking')}
              />
            </div>
          </div>
          <BottomNav
            fixed={false}
            ariaLabel="Citizen preview navigation"
            items={CITIZEN_NAV_ITEMS}
            activeId={citizenTab}
            onSelect={setCitizenTab}
          />
        </div>
      )}

      {/* PREVIEW 2: Complaint Composition */}
      {section === 'compose' && (
        <div className="rounded-[20px] border border-[#c1cedc] overflow-hidden bg-[#eef3f7]">
          <AppHeader title="New Complaint" onBack={() => setSection('citizen-home')} useSafeArea={false} />
          <div className="p-4 space-y-4">
            <LanguageSelector
              purpose="complaint"
              value={complaintLang}
              onChange={setComplaintLang}
            />
            <VoiceRecorder
              state={voiceState}
              durationSeconds={voiceSec}
              isPlaying={voicePlaying}
              previewNotice="Visual preview only — live microphone capture is added in M3."
              onStartRecord={handleVoiceStart}
              onStopRecord={() => setVoiceState('recorded')}
              onTogglePlayback={() => setVoicePlaying((p) => !p)}
              onReRecord={handleVoiceStart}
              onDelete={() => {
                setVoiceState('idle');
                setVoiceSec(0);
              }}
            />
            <div className="rounded-[16px] bg-white border border-[#dce5ee] p-4 space-y-3">
              <TextArea
                label="Or type your complaint"
                value={composeText}
                onChange={(e) => setComposeText(e.target.value)}
                maxLength={2000}
                showCount
                helperText="Personal information screened automatically."
              />
              <Input label="Area / Locality" placeholder="e.g. Station Road, Bhokar" />
              <Button variant="primary" size="lg" fullWidth>
                Review Complaint
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* PREVIEW 3: Ticket Tracking */}
      {section === 'tracking' && (
        <div className="rounded-[20px] border border-[#c1cedc] overflow-hidden bg-[#eef3f7]">
          <AppHeader title="My Tickets" onBack={() => setSection('citizen-home')} useSafeArea={false} />
          <div className="p-4 space-y-4">
            <NotificationBanner
              tone="success"
              message="Saved securely on this device."
            />
            <CitizenComplaintCard
              grievanceId="GRV-00804"
              summary="हिन्दी: गली नंबर 4 में स्ट्रीट लाइट तीन दिन से बंद है।"
              status="Pending Citizen Confirmation"
              categoryLabel="Street Lighting"
              departmentLabel="Electricity Department"
              location="Ward 4"
              expectedResolutionDate="2027-01-03"
            />
            <div className="rounded-[16px] bg-white border border-[#dce5ee] p-4 space-y-3">
              <h3 className="text-[15px] font-bold text-[#0f1f30]">Updates</h3>
              <Timeline
                items={[
                  {
                    id: 'u1',
                    title: 'Complaint submitted',
                    timestamp: 'Yesterday',
                    description: 'Personal information screened.',
                    tone: 'success',
                  },
                  {
                    id: 'u2',
                    title: 'Work marked complete',
                    timestamp: 'Today, 09:30',
                    description: 'Please confirm if the issue is fixed.',
                    tone: 'active',
                  },
                ]}
              />
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Button variant="primary">Confirm Fixed</Button>
                <Button variant="outline">Reopen Issue</Button>
              </div>
            </div>
          </div>
          <BottomNav
            fixed={false}
            ariaLabel="Citizen tracking preview navigation"
            items={CITIZEN_NAV_ITEMS}
            activeId="tickets"
            onSelect={() => undefined}
          />
        </div>
      )}

      {/* PREVIEW 4: Officer Dashboard */}
      {section === 'officer-dash' && (
        <div className="rounded-[20px] border border-[#c1cedc] overflow-hidden bg-[#eef3f7]">
          <AppHeader title="Overview" subtitle="Municipal Operations" showLogo useSafeArea={false} />
          <div className="p-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Total cases', value: '804', note: '4 live · 800 seeded' },
                { label: 'Overdue open', value: '304', note: 'Needs attention', alert: true },
                { label: 'Incident groups', value: '12', note: '3 pending approval' },
                { label: 'Work orders', value: '47', note: 'Active dispatches' },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-[12px] bg-white border border-[#dce5ee] p-3.5 space-y-1"
                >
                  <p className="text-[12.5px] font-medium text-[#526579]">{kpi.label}</p>
                  <p
                    className={`tabular text-[26px] font-bold leading-[1.2] ${
                      kpi.alert ? 'text-[#b42318]' : 'text-[#0f1f30]'
                    }`}
                  >
                    {kpi.value}
                  </p>
                  <p className="text-[12px] text-[#526579]">{kpi.note}</p>
                </div>
              ))}
            </div>

            <div className="rounded-[12px] bg-white border border-[#dce5ee] p-4 space-y-3">
              <h3 className="text-[15px] font-bold text-[#0f1f30]">Overdue Age Bands</h3>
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
            </div>
          </div>
          <BottomNav
            fixed={false}
            ariaLabel="Officer preview navigation"
            items={OFFICER_NAV_ITEMS}
            activeId={officerTab}
            onSelect={setOfficerTab}
          />
        </div>
      )}

      {/* PREVIEW 5: Officer Queue */}
      {section === 'officer-queue' && (
        <div className="rounded-[20px] border border-[#c1cedc] overflow-hidden bg-[#eef3f7]">
          <AppHeader title="Queue" subtitle="14 requiring review" useSafeArea={false} />
          <div className="p-4 space-y-3">
            <SearchBar
              value={searchValue}
              onChange={setSearchValue}
              onFilterClick={() => setSheetOpen(true)}
              activeFilterCount={1}
            />
            <FilterChips
              options={[
                { id: 'all', label: 'All', count: 804 },
                { id: 'triage', label: 'Triage Hold', count: 3 },
                { id: 'overdue', label: 'Overdue', count: 304 },
                { id: 'live', label: 'Live', count: 4 },
              ]}
              selectedId={queueFilter}
              onSelect={setQueueFilter}
            />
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
          </div>
          <BottomNav
            fixed={false}
            ariaLabel="Officer queue preview navigation"
            items={OFFICER_NAV_ITEMS}
            activeId="queue"
            onSelect={() => undefined}
          />
        </div>
      )}

      <ConfirmDialog
        open={dialogOpen}
        title="Discard draft?"
        description="You have unsaved complaint details. Discarding will clear what you entered."
        confirmLabel="Discard"
        cancelLabel="Keep editing"
        tone="danger"
        onConfirm={() => setDialogOpen(false)}
        onCancel={() => setDialogOpen(false)}
      />

      <BottomSheet
        open={sheetOpen}
        title="Queue Filters"
        onClose={() => setSheetOpen(false)}
        footer={
          <Button variant="primary" fullWidth onClick={() => setSheetOpen(false)}>
            Apply Filters
          </Button>
        }
      >
        <div className="space-y-4">
          <FilterChips
            ariaLabel="Priority filter"
            options={[
              { id: 'any', label: 'Any priority' },
              { id: 'high', label: 'High' },
              { id: 'critical', label: 'Critical' },
            ]}
            selectedId="high"
            onSelect={() => undefined}
          />
          <p className="text-[14px] text-[#526579] leading-[1.5]">
            Android Back button dismisses this sheet before navigating back.
          </p>
        </div>
      </BottomSheet>
    </div>
  );
}
