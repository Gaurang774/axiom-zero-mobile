import { MicIcon, PauseIcon, PlayIcon, TrashIcon } from './icons';
import { Button } from './Button';

export type VoiceRecorderState = 'idle' | 'recording' | 'recorded';

export interface VoiceRecorderProps {
  state: VoiceRecorderState;
  durationSeconds: number;
  isPlaying?: boolean;
  /** Label shown when live native recording is not yet wired (e.g., M2 preview). */
  previewNotice?: string;
  onStartRecord?: () => void;
  onStopRecord?: () => void;
  onTogglePlayback?: () => void;
  onReRecord?: () => void;
  onDelete?: () => void;
}

function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

/**
 * Pure presentational voice recorder control (supports idle, recording, playback,
 * delete, and re-record states). Native microphone capture is wired in M3.
 */
export function VoiceRecorder({
  state,
  durationSeconds,
  isPlaying = false,
  previewNotice,
  onStartRecord,
  onStopRecord,
  onTogglePlayback,
  onReRecord,
  onDelete,
}: VoiceRecorderProps) {
  return (
    <div className="rounded-[16px] bg-white border border-[#dce5ee] p-4 space-y-3">
      {state === 'idle' && (
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <p className="text-[15px] font-bold text-[#0f1f30] leading-[1.4]">
              Speak your complaint
            </p>
            <p className="text-[13px] text-[#526579] leading-[1.45]">
              Marathi, Hindi, English, or mixed language.
            </p>
          </div>
          <Button
            variant="primary"
            leftIcon={<MicIcon className="w-5 h-5" />}
            onClick={onStartRecord}
          >
            Record
          </Button>
        </div>
      )}

      {state === 'recording' && (
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-3 h-3 rounded-full bg-[#b42318] shrink-0 animate-pulse"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-[15px] font-bold text-[#b42318] leading-[1.4]" aria-live="polite">
                Recording...
              </p>
              <p className="tabular text-[13px] font-mono text-[#0f1f30]">
                {formatDuration(durationSeconds)}
              </p>
            </div>
          </div>
          <Button variant="danger" onClick={onStopRecord}>
            Stop
          </Button>
        </div>
      )}

      {state === 'recorded' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3 rounded-[12px] bg-[#f4f7fa] border border-[#dce5ee] px-3 py-2">
            <button
              type="button"
              onClick={onTogglePlayback}
              aria-label={isPlaying ? 'Pause recording' : 'Play recording'}
              className="ax-focus min-w-[44px] min-h-[44px] rounded-full bg-[#1f6b56] text-white flex items-center justify-center cursor-pointer shrink-0"
            >
              {isPlaying ? <PauseIcon className="w-4 h-4" /> : <PlayIcon className="w-4 h-4" />}
            </button>
            <div className="flex-1 min-w-0">
              <p className="text-[14px] font-semibold text-[#0f1f30]">Voice note ready</p>
              <p className="tabular text-[12.5px] font-mono text-[#526579]">
                {formatDuration(durationSeconds)}
              </p>
            </div>
            {onDelete && (
              <button
                type="button"
                onClick={onDelete}
                aria-label="Delete recording"
                className="ax-focus min-w-[44px] min-h-[44px] rounded-[10px] text-[#b42318] hover:bg-[#fde8e8] flex items-center justify-center cursor-pointer shrink-0"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
            )}
          </div>
          {onReRecord && (
            <Button
              variant="outline"
              fullWidth
              leftIcon={<MicIcon className="w-4 h-4" />}
              onClick={onReRecord}
            >
              Record again
            </Button>
          )}
        </div>
      )}

      {previewNotice && (
        <p className="text-[12px] text-[#526579] leading-[1.45]">{previewNotice}</p>
      )}
    </div>
  );
}
