import React, { useEffect, useRef, useState } from 'react';
import { Check, Music, Play, Scissors, Square, Upload, X } from 'lucide-react';
import {
  DecodedAudioData,
  decodeAudioSource,
  estimateTrimmedWavBytes,
  formatAudioTime,
  trimAudioBufferToWavFile,
} from '../../lib/audioTrimmer';
import { isSupabaseConfigured } from '../../lib/supabase';

interface AudioTrimModalProps {
  source: File | { url: string; fileName: string };
  targetLabel: string;
  onConfirmUpload: (fileToUpload: File, titleLabel: string) => Promise<void>;
  onClose: () => void;
}

export const AudioTrimModal: React.FC<AudioTrimModalProps> = ({
  source,
  targetLabel,
  onConfirmUpload,
  onClose,
}) => {
  const [decoded, setDecoded] = useState<DecodedAudioData | null>(null);
  const [decodeError, setDecodeError] = useState('');
  const [decoding, setDecoding] = useState(true);

  const [startSec, setStartSec] = useState(0);
  const [endSec, setEndSec] = useState(30);
  const [trackTitle, setTrackTitle] = useState('');

  const [isPreviewing, setIsPreviewing] = useState(false);
  const [playheadSec, setPlayheadSec] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const previewCtxRef = useRef<AudioContext | null>(null);
  const previewSrcRef = useRef<AudioBufferSourceNode | null>(null);
  const rafRef = useRef<number>(0);
  const waveformRef = useRef<HTMLDivElement | null>(null);

  const maxUploadBytes = isSupabaseConfigured ? 18 * 1024 * 1024 : 2.7 * 1024 * 1024;

  const stopPreview = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (previewSrcRef.current) {
      try {
        previewSrcRef.current.stop();
        previewSrcRef.current.disconnect();
      } catch {
        // already stopped
      }
      previewSrcRef.current = null;
    }
    if (previewCtxRef.current) {
      void previewCtxRef.current.close().catch(() => {});
      previewCtxRef.current = null;
    }
    setIsPreviewing(false);
    setPlayheadSec(null);
  };

  useEffect(() => {
    let cancelled = false;
    setDecoding(true);
    setDecodeError('');

    decodeAudioSource(source)
      .then((res) => {
        if (cancelled) return;
        setDecoded(res);
        const dur = res.buffer.duration;
        setStartSec(0);
        // Pre-select up to 45s or full track if shorter
        setEndSec(Number(Math.min(dur, 45).toFixed(1)));
        setTrackTitle(res.fileName.replace(/\.[^.]+$/, ''));
      })
      .catch((err) => {
        if (!cancelled) {
          setDecodeError(
            err instanceof Error ? err.message : 'Unable to decode this audio file.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setDecoding(false);
      });

    return () => {
      cancelled = true;
      stopPreview();
    };
  }, [source]);

  const startPreview = () => {
    if (!decoded) return;
    stopPreview();

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const srcNode = ctx.createBufferSource();
    srcNode.buffer = decoded.buffer;
    srcNode.connect(ctx.destination);

    const clipDur = Math.max(0.5, endSec - startSec);
    const startedAt = ctx.currentTime;

    srcNode.onended = () => {
      stopPreview();
    };

    srcNode.start(0, startSec, clipDur);
    previewCtxRef.current = ctx;
    previewSrcRef.current = srcNode;
    setIsPreviewing(true);

    const tick = () => {
      if (!previewCtxRef.current) return;
      const elapsed = previewCtxRef.current.currentTime - startedAt;
      const pos = Math.min(endSec, startSec + elapsed);
      setPlayheadSec(pos);
      if (elapsed < clipDur) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const handleWaveformClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!decoded || !waveformRef.current) return;
    const rect = waveformRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const clickedTime = Number((ratio * decoded.buffer.duration).toFixed(1));

    const distStart = Math.abs(clickedTime - startSec);
    const distEnd = Math.abs(clickedTime - endSec);

    stopPreview();
    if (distStart <= distEnd) {
      setStartSec(Math.min(clickedTime, Math.max(0, endSec - 1)));
    } else {
      setEndSec(Math.max(clickedTime, Math.min(decoded.buffer.duration, startSec + 1)));
    }
  };

  const handleTrimAndUpload = async () => {
    if (!decoded || submitting) return;
    stopPreview();
    setSubmitting(true);
    try {
      const totalDur = decoded.buffer.duration;
      const isWholeFile =
        source instanceof File &&
        startSec <= 0.1 &&
        endSec >= totalDur - 0.1 &&
        source.size <= maxUploadBytes;

      const fileToUpload = isWholeFile
        ? source
        : await trimAudioBufferToWavFile({
            buffer: decoded.buffer,
            startSec,
            endSec,
            originalName: decoded.fileName,
            maxBytes: maxUploadBytes,
          });

      await onConfirmUpload(fileToUpload, trackTitle.trim() || decoded.fileName);
    } finally {
      setSubmitting(false);
    }
  };

  const totalDuration = decoded?.buffer.duration || 0;
  const selectedDuration = Math.max(0, endSec - startSec);
  const estBytes = decoded
    ? estimateTrimmedWavBytes(
        selectedDuration,
        decoded.buffer.numberOfChannels,
        decoded.buffer.sampleRate,
        maxUploadBytes
      )
    : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Trim & upload audio"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Scissors className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Trim &amp; Select Song Part
              </h2>
              <p className="text-xs text-slate-500">
                Target: <span className="font-medium text-slate-700">{targetLabel}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              stopPreview();
              onClose();
            }}
            aria-label="Close trimmer"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {decoding ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-rose-600 border-t-transparent" />
            <p className="mt-3 text-xs font-medium text-slate-600">
              Loading audio waveform...
            </p>
          </div>
        ) : decodeError || !decoded ? (
          <div className="space-y-4 py-6 text-center">
            <p className="text-sm text-rose-600">{decodeError || 'Failed to load audio.'}</p>
            {source instanceof File && (
              <button
                type="button"
                disabled={submitting}
                onClick={() => {
                  setSubmitting(true);
                  void onConfirmUpload(source, source.name.replace(/\.[^.]+$/, '')).finally(() =>
                    setSubmitting(false)
                  );
                }}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Upload className="h-4 w-4" />
                <span>Upload Original File Directly</span>
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Song Title */}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Track Title
              </label>
              <div className="flex items-center gap-2">
                <Music className="h-4 w-4 shrink-0 text-slate-400" />
                <input
                  type="text"
                  value={trackTitle}
                  onChange={(e) => setTrackTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-rose-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Interactive Waveform */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-[11px] text-slate-500">
                <span>Click on the waveform or drag sliders below to choose your part</span>
                <span className="tabular-nums font-medium text-slate-700">
                  Total: {formatAudioTime(totalDuration, false)}
                </span>
              </div>

              <div
                ref={waveformRef}
                onClick={handleWaveformClick}
                className="relative flex h-24 cursor-pointer items-center gap-[2px] overflow-hidden rounded-xl border border-slate-200 bg-slate-950 px-2 py-2 select-none"
              >
                {/* Selected window highlight */}
                <div
                  className="pointer-events-none absolute inset-y-0 bg-rose-500/20 border-x-2 border-rose-400"
                  style={{
                    left: `${(startSec / Math.max(0.1, totalDuration)) * 100}%`,
                    width: `${(selectedDuration / Math.max(0.1, totalDuration)) * 100}%`,
                  }}
                />

                {/* Playhead line */}
                {playheadSec !== null && (
                  <div
                    className="pointer-events-none absolute inset-y-0 z-20 w-0.5 bg-amber-300 shadow"
                    style={{
                      left: `${(playheadSec / Math.max(0.1, totalDuration)) * 100}%`,
                    }}
                  />
                )}

                {decoded.peaks.map((peak, idx) => {
                  const barTime = (idx / decoded.peaks.length) * totalDuration;
                  const inSelection = barTime >= startSec && barTime <= endSec;
                  return (
                    <div
                      key={idx}
                      className={`relative z-10 flex-1 rounded-full transition-colors ${
                        inSelection ? 'bg-rose-400' : 'bg-slate-600/60'
                      }`}
                      style={{ height: `${Math.round(peak * 86)}%` }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Start / End Range Sliders */}
            <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:grid-cols-2">
              <div>
                <div className="mb-1 flex items-center justify-between text-xs font-medium text-slate-700">
                  <span>Start Time</span>
                  <span className="tabular-nums font-semibold text-rose-600">
                    {formatAudioTime(startSec)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={Math.max(0, endSec - 1)}
                  step={0.5}
                  value={startSec}
                  onChange={(e) => {
                    stopPreview();
                    setStartSec(Number(e.target.value));
                  }}
                  className="w-full accent-rose-600"
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between text-xs font-medium text-slate-700">
                  <span>End Time</span>
                  <span className="tabular-nums font-semibold text-rose-600">
                    {formatAudioTime(endSec)}
                  </span>
                </div>
                <input
                  type="range"
                  min={Math.min(totalDuration, startSec + 1)}
                  max={totalDuration}
                  step={0.5}
                  value={endSec}
                  onChange={(e) => {
                    stopPreview();
                    setEndSec(Number(e.target.value));
                  }}
                  className="w-full accent-rose-600"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2.5 text-[11px] text-slate-600 sm:col-span-2">
                <span>
                  Selected Clip:{' '}
                  <strong className="tabular-nums text-slate-900">
                    {formatAudioTime(selectedDuration)}
                  </strong>{' '}
                  (~{(estBytes / (1024 * 1024)).toFixed(1)} MB)
                </span>

                <button
                  type="button"
                  onClick={() => {
                    stopPreview();
                    setStartSec(0);
                    setEndSec(Number(totalDuration.toFixed(1)));
                  }}
                  className="font-medium text-rose-600 hover:text-rose-700"
                >
                  Select Full Song
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => (isPreviewing ? stopPreview() : startPreview())}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                {isPreviewing ? (
                  <>
                    <Square className="h-3.5 w-3.5 text-rose-600" />
                    <span>Stop Preview</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 text-rose-600" />
                    <span>Play Selected Part</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    stopPreview();
                    onClose();
                  }}
                  className="inline-flex h-10 items-center rounded-lg border border-slate-200 px-3.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={submitting || selectedDuration < 0.5}
                  onClick={() => void handleTrimAndUpload()}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-rose-600 px-4 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
                >
                  <Check className="h-4 w-4" />
                  <span>{submitting ? 'Trimming & Uploading...' : 'Trim & Upload Song'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
