import React, { useRef, useState } from 'react';
import { Music, Play, RotateCcw, Scissors, Square, Trash2, Upload } from 'lucide-react';
import { audioEngine } from '../../lib/audioEngine';
import { storageService } from '../../services/storageService';
import { BuilderState, MediaItem, MusicSettings, SiteSection } from '../../types/builder';
import { AudioTrimModal } from './AudioTrimModal';
import { MediaPickerField } from './MediaPickerField';

interface MusicManagerModuleProps {
  state: BuilderState;
  onUpdateMusic: (patch: Partial<MusicSettings>) => void;
  onUpdateSections: (sections: SiteSection[]) => void;
  onAddMedia: (item: MediaItem) => void;
  onNotify: (msg: string, type: 'success' | 'error') => void;
}

type SecondaryMusicConfigKey =
  | 'proposalAcceptedMusicUrl'
  | 'finalOpenedMusicUrl'
  | 'confessionAcceptedMusicUrl';

type TrimTarget =
  | { kind: 'default' }
  | { kind: 'section'; key: string; label: string }
  | {
      kind: 'secondary_stage_music';
      configKey: SecondaryMusicConfigKey;
      sectionId: string;
      label: string;
    };

export const MusicManagerModule: React.FC<MusicManagerModuleProps> = ({
  state,
  onUpdateMusic,
  onUpdateSections,
  onAddMedia,
  onNotify,
}) => {
  const m = state.music;
  const audioFiles = state.mediaLibrary.filter((item) => item.mediaType === 'audio');
  const sortedSections = [...state.sections].sort((a, b) => a.sortOrder - b.sortOrder);

  const [previewKey, setPreviewKey] = useState<string | null>(null);
  const [trimSession, setTrimSession] = useState<{
    source: File | { url: string; fileName: string };
    target: TrimTarget;
    label: string;
  } | null>(null);

  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const pendingTargetRef = useRef<TrimTarget>({ kind: 'default' });

  const openFilePickerForTarget = (target: TrimTarget) => {
    pendingTargetRef.current = target;
    audioInputRef.current?.click();
  };

  const handleFilePicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (audioInputRef.current) audioInputRef.current.value = '';
    if (!file) return;

    const target = pendingTargetRef.current;
    const label =
      target.kind === 'default' ? 'Default Background Music' : target.label;

    setTrimSession({
      source: file,
      target,
      label,
    });
  };

  const handleConfirmTrimUpload = async (fileToUpload: File, titleLabel: string) => {
    if (!trimSession) return;

    const res = await storageService.uploadMedia({
      file: fileToUpload,
      bucket: 'birthday-audio',
      category: 'music',
      caption: titleLabel,
    });

    if (res.error || !res.item) {
      onNotify(res.error || 'Audio upload failed.', 'error');
      return;
    }

    onAddMedia(res.item);

    if (trimSession.target.kind === 'default') {
      onUpdateMusic({
        trackTitle: res.item.caption || res.item.originalName,
        trackUrl: res.item.publicUrl,
        storagePath: res.item.storagePath,
      });
      onNotify(`Uploaded & set "${res.item.caption}" as Default Track.`, 'success');
    } else if (trimSession.target.kind === 'secondary_stage_music') {
      const targetSecId = trimSession.target.sectionId;
      const configKey = trimSession.target.configKey;
      onUpdateSections(
        state.sections.map((s) =>
          s.id === targetSecId
            ? { ...s, config: { ...s.config, [configKey]: res.item!.publicUrl } }
            : s
        )
      );
      onNotify(`Uploaded & set "${res.item.caption}" for ${trimSession.target.label}.`, 'success');
    } else {
      const targetKey = trimSession.target.key;
      onUpdateMusic({
        sectionTracks: {
          ...state.music.sectionTracks,
          [targetKey]: res.item.publicUrl,
        },
      });
      onNotify(`Uploaded & set "${res.item.caption}" for ${trimSession.target.label}.`, 'success');
    }

    setTrimSession(null);
  };

  const toggleTestPlay = async (key: string, trackUrl: string) => {
    if (previewKey === key) {
      audioEngine.stop();
      setPreviewKey(null);
      return;
    }
    const ok = await audioEngine.start(trackUrl, m.volume);
    setPreviewKey(ok ? key : null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Music &amp; Sound Manager</h1>
        <p className="mt-1 text-sm text-slate-500">
          Set default background music, trim songs to the exact part you love, and assign different songs to each stage/page.
        </p>
      </div>

      {/* Hidden Shared Audio File Input */}
      <input
        ref={audioInputRef}
        type="file"
        accept="audio/*"
        onChange={handleFilePicked}
        className="hidden"
      />

      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-lg border border-slate-200 p-3.5 sm:col-span-2">
            <div>
              <p className="text-sm font-medium text-slate-900">Enable Background Music</p>
              <p className="text-xs text-slate-500">
                Starts automatically when the visitor clicks &ldquo;Begin The Surprise&rdquo;. Includes built-in Romantic Instrumental synthesizer when no custom MP3 is set.
              </p>
            </div>
            <input
              type="checkbox"
              checked={m.isEnabled}
              onChange={(e) => onUpdateMusic({ isEnabled: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-rose-600"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">Default Track Title</label>
            <input
              type="text"
              value={m.trackTitle}
              onChange={(e) => onUpdateMusic({ trackTitle: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Select Uploaded Default Track
            </label>
            <select
              value={m.trackUrl}
              onChange={(e) => {
                const selected = audioFiles.find((a) => a.publicUrl === e.target.value);
                onUpdateMusic({
                  trackUrl: e.target.value,
                  trackTitle: selected ? selected.caption || selected.originalName : 'Romantic Instrumental',
                  storagePath: selected?.storagePath || '',
                });
              }}
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900"
            >
              <option value="">Built-in Romantic Instrumental Synth</option>
              {audioFiles.map((a) => (
                <option key={a.id} value={a.publicUrl}>
                  {a.caption || a.originalName}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:col-span-2">
            <button
              type="button"
              onClick={() => openFilePickerForTarget({ kind: 'default' })}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              <Scissors className="h-4 w-4" />
              <span>Upload &amp; Trim Song from Device</span>
            </button>

            {m.trackUrl && (
              <button
                type="button"
                onClick={() =>
                  setTrimSession({
                    source: { url: m.trackUrl, fileName: m.trackTitle || 'track' },
                    target: { kind: 'default' },
                    label: 'Default Background Music',
                  })
                }
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Scissors className="h-3.5 w-3.5 text-rose-600" />
                <span>Trim Current</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => void toggleTestPlay('default', m.trackUrl)}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-800 hover:bg-slate-50"
            >
              {previewKey === 'default' ? (
                <Square className="h-3.5 w-3.5 text-rose-600" />
              ) : (
                <Play className="h-3.5 w-3.5 text-rose-600" />
              )}
              <span>{previewKey === 'default' ? 'Stop Preview' : 'Test Playback'}</span>
            </button>

            {m.trackUrl && (
              <button
                type="button"
                onClick={() =>
                  onUpdateMusic({
                    trackUrl: '',
                    storagePath: '',
                    trackTitle: 'Romantic Instrumental',
                  })
                }
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-rose-200 px-3 text-xs font-medium text-rose-700 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Remove Custom Track</span>
              </button>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Default Volume ({Math.round(m.volume * 100)}%)
            </label>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={m.volume}
              onChange={(e) => {
                const v = Number(e.target.value);
                onUpdateMusic({ volume: v });
                audioEngine.setVolume(v);
              }}
              className="w-full accent-rose-600"
            />
          </div>

          <div className="space-y-3 pt-1">
            <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={m.soundEffectsEnabled}
                onChange={(e) => onUpdateMusic({ soundEffectsEnabled: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-rose-600"
              />
              <span>Enable celebration chime sound effects</span>
            </label>
          </div>

          <div className="sm:col-span-2 border-t border-slate-100 pt-4">
            <MediaPickerField
              label="Custom Celebration Sound Effect (Optional)"
              value={m.celebrationSfxUrl}
              accept="audio"
              bucket="birthday-audio"
              category="music"
              mediaLibrary={state.mediaLibrary}
              placeholder="Leave blank for built-in celebratory chime or upload MP3/WAV..."
              onChange={(url) => onUpdateMusic({ celebrationSfxUrl: url })}
              onAddMedia={onAddMedia}
              onNotify={onNotify}
            />
          </div>
        </div>
      </div>

      {/* Per-Stage / Per-Page Music Overrides with Upload & Trim */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Music className="h-4 w-4 text-rose-600" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Music Per Page / Stage (Custom Song &amp; Trimmer)
              </h2>
              <p className="text-xs text-slate-500">
                Set a different song for each stage—or click &ldquo;Upload &amp; Trim&rdquo; to cut the exact part of a song and assign it directly.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {sortedSections.map((sec, idx) => {
            const isProposal = sec.config?.stageVariant === 'proposal';
            const isConfession = sec.config?.stageVariant === 'confession';
            const isFinalSurprise = sec.sectionType === 'final_surprise';
            const hasSecondaryTrack = isProposal || isConfession || isFinalSurprise;

            const secondaryConfigKey: SecondaryMusicConfigKey = isProposal
              ? 'proposalAcceptedMusicUrl'
              : isConfession
              ? 'confessionAcceptedMusicUrl'
              : 'finalOpenedMusicUrl';

            const beforeTag = isProposal
              ? '(Before Clicking "Yes")'
              : isConfession
              ? '(Before "Ok, Mene Nilam")'
              : isFinalSurprise
              ? '(Before "Open Final Keepsake")'
              : '';

            const afterHeading = isProposal
              ? '↳ After Clicking "Yes" (Celebration Song)'
              : isConfession
              ? '↳ After Clicking "Ok, Mene Nilam ❤️" (Accepted Song)'
              : '↳ After Clicking "Open Final Keepsake" (Reveal Song)';

            const afterShortLabel = isProposal
              ? 'After Yes'
              : isConfession
              ? 'After Ok, Mene Nilam'
              : 'After Open Final Keepsake';

            const assignedUrl = m.sectionTracks[sec.id] || '';
            const isMuted = assignedUrl === '__mute__';
            const isCustom = Boolean(assignedUrl && !isMuted);

            const secondaryUrl = (hasSecondaryTrack ? sec.config?.[secondaryConfigKey] : '') || '';
            const isSecondaryMuted = secondaryUrl === '__mute__';
            const isSecondaryCustom = Boolean(secondaryUrl && !isSecondaryMuted);
            const secondaryPreviewKey = `${sec.id}:secondary`;

            return (
              <div key={sec.id} className="space-y-2">
                <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 lg:flex-row lg:items-center">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-100 text-[10px] font-bold text-rose-700">
                        {idx + 1}
                      </span>
                      <span className="truncate text-xs font-semibold text-slate-900">
                        {sec.title || sec.sectionType}
                        {beforeTag && (
                          <span className="ml-1.5 font-normal text-slate-500">
                            {beforeTag}
                          </span>
                        )}
                      </span>
                    </div>
                    <p className="mt-0.5 pl-7 text-[11px] text-slate-500">
                      {isMuted
                        ? 'Muted on this stage'
                        : isCustom
                        ? `Custom song: ${
                            audioFiles.find((a) => a.publicUrl === assignedUrl)?.caption ||
                            'Custom audio track'
                          }`
                        : 'Uses Default Background Track'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={`Music override for ${sec.title}`}
                      value={assignedUrl}
                      onChange={(e) =>
                        onUpdateMusic({
                          sectionTracks: { ...m.sectionTracks, [sec.id]: e.target.value },
                        })
                      }
                      className="min-w-[180px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700"
                    >
                      <option value="">Use Default Track</option>
                      <option value="__mute__">Mute Music on This Stage</option>
                      {audioFiles.map((a) => (
                        <option key={a.id} value={a.publicUrl}>
                          {a.caption || a.originalName}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() =>
                        openFilePickerForTarget({
                          kind: 'section',
                          key: sec.id,
                          label: beforeTag
                            ? `${sec.title || sec.sectionType} — ${beforeTag}`
                            : sec.title || sec.sectionType,
                        })
                      }
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white transition hover:bg-slate-800 whitespace-nowrap shrink-0"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>Upload &amp; Trim</span>
                    </button>

                    {isCustom && (
                      <>
                        <button
                          type="button"
                          onClick={() => void toggleTestPlay(sec.id, assignedUrl)}
                          title="Preview stage song"
                          className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          {previewKey === sec.id ? (
                            <Square className="h-3.5 w-3.5 text-rose-600" />
                          ) : (
                            <Play className="h-3.5 w-3.5 text-rose-600" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setTrimSession({
                              source: {
                                url: assignedUrl,
                                fileName:
                                  audioFiles.find((a) => a.publicUrl === assignedUrl)?.caption ||
                                  sec.title ||
                                  'stage_song',
                              },
                              target: {
                                kind: 'section',
                                key: sec.id,
                                label: beforeTag
                                  ? `${sec.title || sec.sectionType} — ${beforeTag}`
                                  : sec.title || sec.sectionType,
                              },
                              label: beforeTag
                                ? `${sec.title || sec.sectionType} — ${beforeTag}`
                                : sec.title || sec.sectionType,
                            })
                          }
                          title="Re-trim this song"
                          className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Scissors className="h-3.5 w-3.5 text-rose-600" />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onUpdateMusic({
                              sectionTracks: { ...m.sectionTracks, [sec.id]: '' },
                            })
                          }
                          title="Reset to default track"
                          className="inline-flex h-9 items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {hasSecondaryTrack && (
                  <div className="ml-4 flex flex-col justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50/50 p-3.5 sm:ml-7 lg:flex-row lg:items-center">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900">{afterHeading}</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {isSecondaryMuted
                          ? `Muted ${afterShortLabel}`
                          : isSecondaryCustom
                          ? `Second song: ${
                              audioFiles.find((a) => a.publicUrl === secondaryUrl)?.caption ||
                              'Custom audio track'
                            }`
                          : 'Keeps the same stage song playing'}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label={`${afterShortLabel} song for ${sec.title}`}
                        value={secondaryUrl}
                        onChange={(e) =>
                          onUpdateSections(
                            state.sections.map((s) =>
                              s.id === sec.id
                                ? {
                                    ...s,
                                    config: {
                                      ...s.config,
                                      [secondaryConfigKey]: e.target.value,
                                    },
                                  }
                                : s
                            )
                          )
                        }
                        className="min-w-[180px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700"
                      >
                        <option value="">Keep Same Song (No Change)</option>
                        <option value="__mute__">Mute Music ({afterShortLabel})</option>
                        {audioFiles.map((a) => (
                          <option key={a.id} value={a.publicUrl}>
                            {a.caption || a.originalName}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() =>
                          openFilePickerForTarget({
                            kind: 'secondary_stage_music',
                            configKey: secondaryConfigKey,
                            sectionId: sec.id,
                            label: `${sec.title || sec.sectionType} — ${afterShortLabel}`,
                          })
                        }
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white transition hover:bg-rose-700 whitespace-nowrap shrink-0"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>Upload &amp; Trim</span>
                      </button>

                      {isSecondaryCustom && (
                        <>
                          <button
                            type="button"
                            onClick={() => void toggleTestPlay(secondaryPreviewKey, secondaryUrl)}
                            title={`Preview ${afterShortLabel} song`}
                            className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            {previewKey === secondaryPreviewKey ? (
                              <Square className="h-3.5 w-3.5 text-rose-600" />
                            ) : (
                              <Play className="h-3.5 w-3.5 text-rose-600" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setTrimSession({
                                source: {
                                  url: secondaryUrl,
                                  fileName:
                                    audioFiles.find((a) => a.publicUrl === secondaryUrl)
                                      ?.caption || `${sec.title || 'stage'}_after`,
                                },
                                target: {
                                  kind: 'secondary_stage_music',
                                  configKey: secondaryConfigKey,
                                  sectionId: sec.id,
                                  label: `${sec.title || sec.sectionType} — ${afterShortLabel}`,
                                },
                                label: `${sec.title || sec.sectionType} — ${afterShortLabel}`,
                              })
                            }
                            title={`Re-trim ${afterShortLabel} song`}
                            className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            <Scissors className="h-3.5 w-3.5 text-rose-600" />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              onUpdateSections(
                                state.sections.map((s) =>
                                  s.id === sec.id
                                    ? {
                                        ...s,
                                        config: { ...s.config, [secondaryConfigKey]: '' },
                                      }
                                    : s
                                )
                              )
                            }
                            title="Reset to Keep Same Song"
                            className="inline-flex h-9 items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Multi-page default overrides if user created extra custom pages */}
        {state.pages.length > 1 && (
          <div className="mt-6 border-t border-slate-200 pt-5">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Custom Page Fallbacks
            </h3>
            <div className="space-y-2.5">
              {state.pages.map((p) => {
                const pageKey = `page:${p.id}`;
                const assignedUrl = m.sectionTracks[pageKey] || '';
                return (
                  <div
                    key={p.id}
                    className="flex flex-col justify-between gap-2 rounded-lg border border-slate-200 p-3 sm:flex-row sm:items-center"
                  >
                    <span className="text-xs font-medium text-slate-800">
                      Page: {p.title}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label={`Music for page ${p.title}`}
                        value={assignedUrl}
                        onChange={(e) =>
                          onUpdateMusic({
                            sectionTracks: { ...m.sectionTracks, [pageKey]: e.target.value },
                          })
                        }
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700"
                      >
                        <option value="">Use Default Track</option>
                        <option value="__mute__">Mute Music on This Page</option>
                        {audioFiles.map((a) => (
                          <option key={a.id} value={a.publicUrl}>
                            {a.caption || a.originalName}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          openFilePickerForTarget({
                            kind: 'section',
                            key: pageKey,
                            label: `Page: ${p.title}`,
                          })
                        }
                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        <Scissors className="h-3 w-3" />
                        <span>Upload &amp; Trim</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {trimSession && (
        <AudioTrimModal
          source={trimSession.source}
          targetLabel={trimSession.label}
          onConfirmUpload={handleConfirmTrimUpload}
          onClose={() => setTrimSession(null)}
        />
      )}
    </div>
  );
};
