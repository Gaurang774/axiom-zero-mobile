import { useEffect, useMemo, useRef, useState } from 'react';
import type { AxiomApiClient } from '../api/client';
import { openAppSettingsForMic } from '../audio/voiceService';
import { AppHeader, Button, MicIcon, NotificationBanner, PhoneIcon } from '../components/ui';
import type { CitizenStrings, InterfaceLanguage } from '../i18n/citizen';
import { registerOverlay } from '../navigation/overlayStack';
import { createFileGrievanceTool, createTicketStatusTool, type CallFilingNotice } from './callTools';
import { VaaniCall, type CallErrorCode, type CallPhase, type CallSpeaker } from './vaaniCall';

const GREETING_LANGUAGE: Record<InterfaceLanguage, string> = { en: 'English', mr: 'Marathi', hi: 'Hindi' };

function buildOpeningText(lang: InterfaceLanguage): string {
  return [
    `The call just connected. Greet the caller first, in ${GREETING_LANGUAGE[lang]}, using your usual opening line, then adapt to the language they speak.`,
    'Never call file_grievance on your own. First read the complaint and place back, ask "Shall I file this?", and wait. Call it only after the caller has answered yes to that exact question.',
    'The caller is using the AXIOM ZERO phone app. After file_grievance succeeds, say the complaint is saved on this phone under My Tickets. There is no token on screen, so do not mention one.',
    "To check a complaint saved on this phone, call check_ticket_status with its number and the token 'saved'. This works without asking the caller for a token, so never ask for one.",
  ].join(' ');
}

interface TranscriptTurn {
  speaker: CallSpeaker;
  text: string;
}

export interface VaaniCallScreenProps {
  client: AxiomApiClient;
  connected: boolean;
  interfaceLang: InterfaceLanguage;
  strings: CitizenStrings;
  savedTicketIds: string[];
  onClose: () => void;
  /** A complaint was created or may have been created: refresh tickets and pending records. */
  onFilingChanged: () => void;
  onOpenTicket: (grievanceId: string) => void;
  onOpenPending: () => void;
}

export function VaaniCallScreen({
  client,
  connected,
  interfaceLang,
  strings: s,
  savedTicketIds,
  onClose,
  onFilingChanged,
  onOpenTicket,
  onOpenPending,
}: VaaniCallScreenProps) {
  const [phase, setPhase] = useState<CallPhase>('idle');
  const [error, setError] = useState<CallErrorCode | null>(null);
  const [muted, setMuted] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [turns, setTurns] = useState<TranscriptTurn[]>([]);
  const [notices, setNotices] = useState<CallFilingNotice[]>([]);
  const callRef = useRef<VaaniCall | null>(null);
  const transcriptRef = useRef<HTMLDivElement>(null);

  const savedIdsRef = useRef(savedTicketIds);
  savedIdsRef.current = savedTicketIds;
  const onFilingChangedRef = useRef(onFilingChanged);
  onFilingChangedRef.current = onFilingChanged;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // One filing tool for the whole screen, so "call again" cannot file the same complaint twice.
  const tools = useMemo(
    () => ({
      file_grievance: createFileGrievanceTool(client, (notice) => {
        setNotices((prev) => [...prev, notice]);
        onFilingChangedRef.current();
      }),
      check_ticket_status: createTicketStatusTool(client, (id) => savedIdsRef.current.includes(id)),
    }),
    [client]
  );

  const active = phase === 'connecting' || phase === 'live';

  useEffect(() => registerOverlay('vaani-call', () => onCloseRef.current()), []);
  useEffect(() => () => callRef.current?.end(), []);

  // Android stops the microphone in the background, so a hidden call would only be silence.
  useEffect(() => {
    if (!active) return;
    const onHidden = () => {
      if (document.hidden) callRef.current?.end();
    };
    document.addEventListener('visibilitychange', onHidden);
    let lock: { release: () => Promise<void> } | null = null;
    let released = false;
    navigator.wakeLock
      ?.request('screen')
      .then((l) => {
        if (released) void l.release().catch(() => {});
        else lock = l;
      })
      .catch(() => {});
    return () => {
      released = true;
      void lock?.release().catch(() => {});
      document.removeEventListener('visibilitychange', onHidden);
    };
  }, [active]);

  useEffect(() => {
    if (phase !== 'live') return;
    const startedAt = Date.now();
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - startedAt) / 1000)), 500);
    return () => clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    const box = transcriptRef.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [turns]);

  const startCall = () => {
    callRef.current?.end();
    setError(null);
    setMuted(false);
    setSeconds(0);
    setTurns([]);
    const call = new VaaniCall({
      createSession: () => client.createCallSession(),
      openingText: buildOpeningText(interfaceLang),
      tools,
      onPhase: setPhase,
      onError: setError,
      onTranscript: (speaker, text) =>
        setTurns((prev) => {
          const last = prev[prev.length - 1];
          return last?.speaker === speaker
            ? [...prev.slice(0, -1), { speaker, text: last.text + text }]
            : [...prev, { speaker, text: text.trimStart() }];
        }),
    });
    callRef.current = call;
    void call.start();
  };

  const toggleMute = () => {
    callRef.current?.setMuted(!muted);
    setMuted(!muted);
  };

  const errorText: Record<CallErrorCode, string> = {
    mic_denied: s.callErrMic,
    mic_unavailable: s.callErrMicUnavailable,
    session_failed: s.callErrSession,
    connection_lost: s.callErrLost,
  };
  const status =
    phase === 'connecting'
      ? s.callConnecting
      : phase === 'live'
        ? muted
          ? s.callMuted
          : s.callLive
        : phase === 'ended'
          ? s.callEnded
          : s.callIntro;
  const clock = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={s.callTitle}
      className="fixed inset-0 z-40 ax-backdrop flex flex-col text-[#0f1f30]"
    >
      <AppHeader title={s.callTitle} backLabel={s.backLabel} onBack={onClose} />

      <div className="flex-1 min-h-0 overflow-y-auto w-full max-w-2xl mx-auto px-4 py-5 space-y-4">
        <section className="ax-glass rounded-[20px] border border-[#dce5ee] px-5 py-7 flex flex-col items-center gap-4 text-center">
          <div
            aria-hidden="true"
            className={[
              'ax-orb w-32 h-32 rounded-full flex items-center justify-center text-white',
              phase === 'live' && !muted ? 'ax-orb-live' : '',
              phase === 'connecting' ? 'ax-orb-ringing' : '',
            ].join(' ')}
          >
            {phase === 'live' ? <MicIcon className="w-11 h-11" /> : <PhoneIcon className="w-11 h-11" />}
          </div>
          <p role="status" className="text-[16px] font-semibold leading-[1.45]">
            {status}
          </p>
          {(phase === 'live' || phase === 'ended') && (
            <p className="tabular text-[15px] font-semibold text-[#1f6b56]">{clock}</p>
          )}
        </section>

        {error && (
          <NotificationBanner
            tone="danger"
            message={errorText[error]}
            {...(error === 'mic_denied'
              ? {
                  action: (
                    <Button variant="outline" onClick={() => void openAppSettingsForMic()}>
                      {s.voiceOpenSettingsBtn}
                    </Button>
                  ),
                }
              : {})}
          />
        )}

        {notices.map((notice, i) =>
          notice.kind === 'filed' ? (
            <NotificationBanner
              key={i}
              tone="success"
              title={`${s.callFiled}: ${notice.grievanceId}`}
              message={s.callFiledDesc}
              action={
                <Button variant="outline" onClick={() => onOpenTicket(notice.grievanceId)}>
                  {s.callOpenTicket}
                </Button>
              }
            />
          ) : (
            <NotificationBanner
              key={i}
              tone="warning"
              title={notice.kind === 'uncertain' ? s.callUncertain : `${s.callRecover}: ${notice.grievanceId}`}
              message={notice.kind === 'uncertain' ? s.callUncertainDesc : s.callRecoverDesc}
              action={
                <Button variant="outline" onClick={onOpenPending}>
                  {s.callOpenPending}
                </Button>
              }
            />
          )
        )}

        {turns.length > 0 && (
          <section className="ax-glass rounded-[16px] border border-[#dce5ee] p-4 space-y-2">
            <h2 className="text-[15px] font-bold">{s.callTranscript}</h2>
            <div ref={transcriptRef} className="max-h-56 overflow-y-auto space-y-2 text-[14.5px] leading-[1.5]">
              {turns.map((turn, i) => (
                <p key={i} className="wrap-anywhere">
                  <span className={`font-semibold ${turn.speaker === 'user' ? 'text-[#0f1f30]' : 'text-[#1f6b56]'}`}>
                    {turn.speaker === 'user' ? s.callYou : 'Vaani'}:
                  </span>{' '}
                  {turn.text}
                </p>
              ))}
            </div>
          </section>
        )}

        {!active && (
          <section className="ax-glass rounded-[16px] border border-[#dce5ee] p-4 space-y-2 text-[14px] leading-[1.5] text-[#33465a]">
            <p>{s.callFilesNote}</p>
            <p>{s.callPrivacy}</p>
          </section>
        )}
        {!connected && !active && <NotificationBanner tone="warning" message={s.callOffline} />}
      </div>

      <div className="ax-glass safe-bottom border-t border-[#dce5ee]">
        <div className="w-full max-w-2xl mx-auto px-4 py-3 flex gap-3">
          {active ? (
            <>
              <Button variant="outline" size="lg" className="flex-1" disabled={phase !== 'live'} aria-pressed={muted} onClick={toggleMute}>
                {muted ? s.callUnmute : s.callMute}
              </Button>
              <Button variant="danger" size="lg" className="flex-1" onClick={() => callRef.current?.end()}>
                {s.callEnd}
              </Button>
            </>
          ) : (
            <Button
              variant="primary"
              size="lg"
              fullWidth
              disabled={!connected}
              leftIcon={<PhoneIcon className="w-5 h-5" />}
              onClick={startCall}
            >
              {phase === 'ended' ? s.callAgain : s.callStart}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
