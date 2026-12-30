import { useCallback, useEffect, useRef, useState } from 'react';
import type { AxiomApiClient } from '../api/client';
import type { TicketMediaItem } from '../api/types';
import { Button } from '../components/ui';
import type { CitizenStrings } from '../i18n/citizen';
import { releaseAttachment, type MediaAttachment } from '../media/mediaService';
import type { MediaUploadEntry, MediaUploadFailure } from '../media/useMediaUploads';
import { MediaPicker, MediaThumb, formatMediaSize } from './MediaPicker';

export interface MediaUploadStatusProps {
  entries: MediaUploadEntry[];
  strings: CitizenStrings;
  connected: boolean;
  onRetry: (entry: MediaUploadEntry) => void;
}

/** Honest per-file progress for photos and videos being sent to one ticket. */
export function MediaUploadStatus({ entries, strings: s, connected, onRetry }: MediaUploadStatusProps) {
  if (entries.length === 0) return null;
  const failureText: Record<MediaUploadFailure, string> = {
    network: s.mediaFailNetwork,
    too_large: s.mediaErrTooLarge,
    rejected: s.mediaFailRejected,
    unauthorized: s.mediaFailUnauthorized,
    not_supported: s.mediaFailNotSupported,
    server: s.mediaFailServer,
  };
  return (
    <section
      aria-label={s.mediaTitle}
      aria-live="polite"
      className="rounded-[16px] bg-white border border-[#dce5ee] p-4 space-y-2"
    >
      <ul className="space-y-2">
        {entries.map((entry) => {
          const failed = entry.status === 'failed';
          const text =
            entry.status === 'done'
              ? s.mediaSent
              : entry.status === 'uploading'
                ? s.mediaUploading
                : failed
                  ? failureText[entry.failure ?? 'server']
                  : s.mediaWaiting;
          return (
            <li key={entry.item.id} className="flex items-center gap-3">
              <MediaThumb item={entry.item} />
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-semibold text-[#0f1f30]">
                  {entry.item.kind === 'photo' ? s.mediaPhotoLabel : s.mediaVideoLabel}
                </span>
                <span
                  className={`block text-[13px] leading-[1.4] ${failed ? 'text-[#b42318]' : 'text-[#526579]'}`}
                >
                  {text}
                </span>
              </span>
              {failed && (
                <Button variant="outline" disabled={!connected} onClick={() => onRetry(entry)}>
                  {s.mediaRetryBtn}
                </Button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export interface TicketMediaPanelProps {
  client: AxiomApiClient;
  grievanceId: string;
  uploads: MediaUploadEntry[];
  connected: boolean;
  strings: CitizenStrings;
  onSend: (items: MediaAttachment[]) => void;
  onRetry: (entry: MediaUploadEntry) => void;
}

/** Ticket detail: photos and videos already on the ticket, plus adding more after submission. */
export function TicketMediaPanel({
  client,
  grievanceId,
  uploads,
  connected,
  strings: s,
  onSend,
  onRetry,
}: TicketMediaPanelProps) {
  const [saved, setSaved] = useState<TicketMediaItem[]>([]);
  const [staged, setStaged] = useState<MediaAttachment[]>([]);
  const stagedRef = useRef(staged);
  stagedRef.current = staged;
  useEffect(() => () => stagedRef.current.forEach(releaseAttachment), []);
  const doneCount = uploads.filter((u) => u.status === 'done').length;

  const load = useCallback(async () => {
    try {
      const res = await client.listTicketMedia(grievanceId);
      return res.data.items;
    } catch {
      return null; // Optional information; sending still reports its own errors.
    }
  }, [client, grievanceId]);

  useEffect(() => {
    if (!connected) return;
    let active = true;
    void load().then((items) => {
      if (active && items) setSaved(items);
    });
    return () => {
      active = false;
    };
  }, [connected, load, doneCount]);

  const pendingUploads = uploads.filter(
    (u) => !saved.some((m) => m.original_filename === u.item.fileName)
  );

  return (
    <div className="space-y-3">
      {saved.length > 0 && (
        <section className="rounded-[16px] bg-white border border-[#dce5ee] p-4 space-y-2">
          <h2 className="text-[15px] font-bold text-[#0f1f30]">{s.mediaSavedTitle}</h2>
          <ul className="space-y-1.5">
            {saved.map((m) => (
              <li key={m.video_id} className="flex justify-between gap-3 text-[14px]">
                <span className="font-semibold text-[#0f1f30]">
                  {m.mime_type.startsWith('image/') ? s.mediaPhotoLabel : s.mediaVideoLabel}
                </span>
                <span className="tabular text-[#526579]">{formatMediaSize(m.size_bytes)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <MediaUploadStatus entries={pendingUploads} strings={s} connected={connected} onRetry={onRetry} />

      <MediaPicker
        items={staged}
        strings={s}
        onAdd={(item) => setStaged((prev) => [...prev, item])}
        onRemove={(item) => setStaged((prev) => prev.filter((x) => x.id !== item.id))}
      />
      {staged.length > 0 && (
        <Button
          variant="primary"
          fullWidth
          disabled={!connected}
          onClick={() => {
            onSend(staged);
            setStaged([]);
          }}
        >
          {s.mediaSendBtn}
        </Button>
      )}
    </div>
  );
}
