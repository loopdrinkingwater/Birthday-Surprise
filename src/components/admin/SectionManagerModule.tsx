import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  Plus,
  Trash2,
} from 'lucide-react';
import { parseFramedUrl } from '../../lib/imageFraming';
import {
  BackgroundType,
  BuilderState,
  MediaItem,
  SectionType,
  SiteSection,
} from '../../types/builder';
import { BackgroundFramingEditor } from './BackgroundFramingEditor';
import { MediaPickerField } from './MediaPickerField';

interface SectionManagerModuleProps {
  state: BuilderState;
  selectedPageId: string;
  onSelectPageId: (pageId: string) => void;
  onUpdateSections: (sections: SiteSection[]) => void;
  onAddMedia: (item: MediaItem) => void;
  onNotify: (msg: string, type: 'success' | 'error') => void;
}

const SECTION_TYPE_LABELS: Record<SectionType, string> = {
  welcome: 'Welcome Screen',
  password: 'Secret Password',
  gift_reveal: 'Gift Reveal',
  celebration: 'Birthday Celebration',
  love_letter: 'Love Letter',
  gallery: 'Memories Gallery',
  final_surprise: 'Final Surprise',
  video_surprise: 'Video Surprise Page',
  custom_text: 'Custom Text Block',
  media_showcase: 'Media Showcase',
  quote_banner: 'Quote Banner',
};

export const SectionManagerModule: React.FC<SectionManagerModuleProps> = ({
  state,
  selectedPageId,
  onSelectPageId,
  onUpdateSections,
  onAddMedia,
  onNotify,
}) => {
  const pageSections = state.sections
    .filter((s) => s.pageId === selectedPageId)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const [editingId, setEditingId] = useState<string | null>(
    pageSections[0]?.id || null
  );
  const [newSectionType, setNewSectionType] = useState<SectionType>('custom_text');
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const editingSection =
    pageSections.find((s) => s.id === editingId) || pageSections[0] || null;

  const replacePageSections = (nextPageSections: SiteSection[]) => {
    const normalized = nextPageSections.map((sec, idx) => ({ ...sec, sortOrder: idx }));
    const others = state.sections.filter((s) => s.pageId !== selectedPageId);
    onUpdateSections([...others, ...normalized]);
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= pageSections.length) return;
    const copy = [...pageSections];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    replacePageSections(copy);
  };

  const handleDropOn = (targetId: string) => {
    if (!draggedId || draggedId === targetId) return;
    const fromIdx = pageSections.findIndex((s) => s.id === draggedId);
    const toIdx = pageSections.findIndex((s) => s.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const copy = [...pageSections];
    const [item] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, item);
    replacePageSections(copy);
    setDraggedId(null);
  };

  const handleAddSection = () => {
    const id = crypto.randomUUID();
    const created: SiteSection = {
      id,
      pageId: selectedPageId,
      sectionType: newSectionType,
      title: SECTION_TYPE_LABELS[newSectionType],
      subtitle: 'Customize this section subtitle from the panel.',
      sortOrder: pageSections.length,
      isEnabled: true,
      isVisible: true,
      layout: 'centered',
      heightMode: 'screen',
      backgroundType: 'gradient',
      backgroundValue: '',
      backgroundImageUrl: '',
      backgroundVideoUrl: '',
      buttonText: 'Continue',
      buttonUrl: '',
      animationPreset: 'fade-up',
      styleConfig: { textAlign: 'center' },
      config: {},
    };
    replacePageSections([...pageSections, created]);
    setEditingId(id);
  };

  const handleDuplicate = (sec: SiteSection) => {
    const id = crypto.randomUUID();
    const dup: SiteSection = {
      ...sec,
      id,
      title: `${sec.title} (Copy)`,
      config: { ...sec.config },
      styleConfig: { ...sec.styleConfig },
    };
    replacePageSections([...pageSections, dup]);
    setEditingId(id);
  };

  const handleDelete = (id: string) => {
    const remaining = pageSections.filter((s) => s.id !== id);
    replacePageSections(remaining);
    if (editingId === id) {
      setEditingId(remaining[0]?.id || null);
    }
  };

  const updateEditing = (patch: Partial<SiteSection>) => {
    if (!editingSection) return;
    replacePageSections(
      pageSections.map((s) => (s.id === editingSection.id ? { ...s, ...patch } : s))
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Section Manager</h1>
          <p className="mt-1 text-sm text-slate-500">
            Reorder stages, toggle visibility, duplicate blocks, and upload background images or videos directly.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-slate-600" htmlFor="sec-page-select">
            Page:
          </label>
          <select
            id="sec-page-select"
            value={selectedPageId}
            onChange={(e) => onSelectPageId(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
          >
            {state.pages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Add Section Bar */}
      <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
        <select
          aria-label="Choose section type to add"
          value={newSectionType}
          onChange={(e) => setNewSectionType(e.target.value as SectionType)}
          className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900"
        >
          {Object.entries(SECTION_TYPE_LABELS).map(([type, label]) => (
            <option key={type} value={type}>
              {label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={handleAddSection}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white transition hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Add Section</span>
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Section List (Drag + Mobile Move Up/Down) */}
        <div className="space-y-2.5 lg:col-span-5">
          {pageSections.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              No sections on this page yet. Add one above.
            </div>
          ) : (
            pageSections.map((sec, idx) => {
              const selected = editingSection?.id === sec.id;
              return (
                <div
                  key={sec.id}
                  draggable
                  onDragStart={() => setDraggedId(sec.id)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleDropOn(sec.id)}
                  className={`rounded-xl border bg-white p-3.5 transition ${
                    selected ? 'border-rose-500 ring-1 ring-rose-500/20' : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(sec.id)}
                      className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
                    >
                      <GripVertical className="mt-0.5 hidden h-4 w-4 shrink-0 cursor-grab text-slate-400 sm:block" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {sec.title || SECTION_TYPE_LABELS[sec.sectionType]}
                        </p>
                        <p className="text-xs text-slate-500">
                          {sec.config?.stageVariant === 'proposal'
                            ? 'Proposal Question'
                            : sec.config?.stageVariant === 'confession'
                            ? 'Honest Confession'
                            : SECTION_TYPE_LABELS[sec.sectionType]}{' '}
                          · {sec.isEnabled && sec.isVisible ? 'Visible' : 'Hidden'}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMove(idx, -1)}
                        aria-label="Move section up"
                        className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === pageSections.length - 1}
                        onClick={() => handleMove(idx, 1)}
                        aria-label="Move section down"
                        className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        replacePageSections(
                          pageSections.map((s) =>
                            s.id === sec.id ? { ...s, isVisible: !s.isVisible } : s
                          )
                        )
                      }
                      className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      {sec.isVisible ? (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          <span>Shown</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3.5 w-3.5 text-slate-400" />
                          <span>Hidden</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDuplicate(sec)}
                      className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>Duplicate</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(sec.id)}
                      className="inline-flex h-8 items-center gap-1 rounded-md border border-rose-200 px-2.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Selected Section Inspector */}
        <div className="lg:col-span-7">
          {editingSection ? (
            <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs font-medium text-rose-600">
                    {SECTION_TYPE_LABELS[editingSection.sectionType]}
                  </p>
                  <h2 className="text-base font-semibold text-slate-900">
                    Section Properties
                  </h2>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={editingSection.isEnabled}
                    onChange={(e) => updateEditing({ isEnabled: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 text-rose-600"
                  />
                  <span>Section Enabled</span>
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Section Heading
                  </label>
                  <input
                    type="text"
                    value={editingSection.title}
                    onChange={(e) => updateEditing({ title: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Subtitle / Lead Text
                  </label>
                  <textarea
                    rows={2}
                    value={editingSection.subtitle}
                    onChange={(e) => updateEditing({ subtitle: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Button Text
                  </label>
                  <input
                    type="text"
                    value={editingSection.buttonText}
                    onChange={(e) => updateEditing({ buttonText: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Layout Style
                  </label>
                  <select
                    value={editingSection.layout}
                    onChange={(e) =>
                      updateEditing({ layout: e.target.value as SiteSection['layout'] })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                  >
                    <option value="centered">Centered</option>
                    <option value="split">Split</option>
                    <option value="masonry">Masonry Grid</option>
                    <option value="banner">Editorial Banner</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Height Mode
                  </label>
                  <select
                    value={editingSection.heightMode}
                    onChange={(e) =>
                      updateEditing({
                        heightMode: e.target.value as SiteSection['heightMode'],
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                  >
                    <option value="screen">Full Screen</option>
                    <option value="auto">Auto Content Height</option>
                    <option value="compact">Compact</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Background Type
                  </label>
                  <select
                    value={editingSection.backgroundType}
                    onChange={(e) =>
                      updateEditing({
                        backgroundType: e.target.value as BackgroundType,
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                  >
                    <option value="gradient">Theme Gradient</option>
                    <option value="solid">Solid Color</option>
                    <option value="image">Background Image</option>
                    <option value="video">Background Video</option>
                  </select>
                </div>

                {editingSection.backgroundType === 'solid' && (
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">
                      Background Color
                    </label>
                    <input
                      type="color"
                      value={editingSection.backgroundValue || '#160b14'}
                      onChange={(e) => updateEditing({ backgroundValue: e.target.value })}
                      className="h-10 w-20 cursor-pointer rounded border border-slate-200"
                    />
                  </div>
                )}

                {editingSection.backgroundType === 'image' && (
                  <div className="sm:col-span-2 space-y-3">
                    <MediaPickerField
                      label="Section Background Image"
                      value={editingSection.backgroundImageUrl}
                      accept="image"
                      bucket="birthday-images"
                      category="hero"
                      mediaLibrary={state.mediaLibrary}
                      onChange={(url) =>
                        updateEditing({
                          backgroundImageUrl: url,
                          styleConfig: {
                            ...editingSection.styleConfig,
                            bgPosX: 50,
                            bgPosY: 50,
                            bgZoom: 1,
                            bgMobilePosX: undefined,
                            bgMobilePosY: undefined,
                            bgMobileZoom: undefined,
                          },
                        })
                      }
                      onAddMedia={onAddMedia}
                      onNotify={onNotify}
                    />
                    {editingSection.backgroundImageUrl && (
                      <BackgroundFramingEditor
                        imageUrl={parseFramedUrl(editingSection.backgroundImageUrl).cleanUrl}
                        posX={editingSection.styleConfig.bgPosX ?? 50}
                        posY={editingSection.styleConfig.bgPosY ?? 50}
                        zoom={editingSection.styleConfig.bgZoom ?? 1}
                        mobilePosX={editingSection.styleConfig.bgMobilePosX}
                        mobilePosY={editingSection.styleConfig.bgMobilePosY}
                        mobileZoom={editingSection.styleConfig.bgMobileZoom}
                        overlayOpacity={editingSection.styleConfig.overlayOpacity ?? 0.55}
                        previewTitle={editingSection.title}
                        onChange={(next) =>
                          updateEditing({
                            styleConfig: {
                              ...editingSection.styleConfig,
                              bgPosX: next.posX,
                              bgPosY: next.posY,
                              bgZoom: next.zoom,
                              bgMobilePosX: next.mobilePosX,
                              bgMobilePosY: next.mobilePosY,
                              bgMobileZoom: next.mobileZoom,
                            },
                          })
                        }
                        onOverlayChange={(opacity) =>
                          updateEditing({
                            styleConfig: {
                              ...editingSection.styleConfig,
                              overlayOpacity: opacity,
                            },
                          })
                        }
                      />
                    )}
                  </div>
                )}

                {editingSection.backgroundType === 'video' && (
                  <div className="sm:col-span-2">
                    <MediaPickerField
                      label="Section Background Video"
                      value={editingSection.backgroundVideoUrl}
                      accept="video"
                      bucket="birthday-videos"
                      category="hero"
                      mediaLibrary={state.mediaLibrary}
                      onChange={(url) => updateEditing({ backgroundVideoUrl: url })}
                      onAddMedia={onAddMedia}
                      onNotify={onNotify}
                    />
                  </div>
                )}

                {editingSection.sectionType === 'gift_reveal' && (
                  <div className="sm:col-span-2">
                    <MediaPickerField
                      label="Gift Box Image"
                      value={editingSection.config.giftImageUrl || ''}
                      accept="image"
                      bucket="birthday-images"
                      category="celebration"
                      mediaLibrary={state.mediaLibrary}
                      onChange={(url) =>
                        updateEditing({
                          config: { ...editingSection.config, giftImageUrl: url },
                        })
                      }
                      onAddMedia={onAddMedia}
                      onNotify={onNotify}
                    />
                  </div>
                )}

                {editingSection.sectionType === 'final_surprise' && (
                  <>
                    <div className="sm:col-span-2">
                      <MediaPickerField
                        label="Spotlight Image"
                        value={editingSection.config.spotlightImageUrl || ''}
                        accept="image"
                        bucket="birthday-images"
                        category="celebration"
                        mediaLibrary={state.mediaLibrary}
                        onChange={(url) =>
                          updateEditing({
                            config: { ...editingSection.config, spotlightImageUrl: url },
                          })
                        }
                        onAddMedia={onAddMedia}
                        onNotify={onNotify}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <MediaPickerField
                        label="Spotlight Video (Optional)"
                        value={editingSection.config.spotlightVideoUrl || ''}
                        accept="video"
                        bucket="birthday-videos"
                        category="celebration"
                        mediaLibrary={state.mediaLibrary}
                        onChange={(url) =>
                          updateEditing({
                            config: { ...editingSection.config, spotlightVideoUrl: url },
                          })
                        }
                        onAddMedia={onAddMedia}
                        onNotify={onNotify}
                      />
                    </div>
                  </>
                )}

                {editingSection.sectionType === 'video_surprise' && (
                  <>
                    <div className="sm:col-span-2">
                      <MediaPickerField
                        label="Surprise Page Video (Upload from Device or Pick)"
                        value={editingSection.config.videoUrl || ''}
                        accept="video"
                        bucket="birthday-videos"
                        category="celebration"
                        mediaLibrary={state.mediaLibrary}
                        onChange={(url) =>
                          updateEditing({
                            config: { ...editingSection.config, videoUrl: url },
                          })
                        }
                        onAddMedia={onAddMedia}
                        onNotify={onNotify}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <MediaPickerField
                        label="Video Poster Thumbnail (Optional)"
                        value={editingSection.config.videoPosterUrl || ''}
                        accept="image"
                        bucket="birthday-images"
                        category="celebration"
                        mediaLibrary={state.mediaLibrary}
                        onChange={(url) =>
                          updateEditing({
                            config: { ...editingSection.config, videoPosterUrl: url },
                          })
                        }
                        onAddMedia={onAddMedia}
                        onNotify={onNotify}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                        <input
                          type="checkbox"
                          checked={editingSection.config.autoPauseMusic !== false}
                          onChange={(e) =>
                            updateEditing({
                              config: {
                                ...editingSection.config,
                                autoPauseMusic: e.target.checked,
                              },
                            })
                          }
                          className="h-4 w-4 rounded border-slate-300 text-rose-600"
                        />
                        <span>Pause background music automatically when video plays</span>
                      </label>
                    </div>
                  </>
                )}

                {((editingSection.sectionType === 'custom_text' &&
                  editingSection.config?.stageVariant !== 'proposal' &&
                  editingSection.config?.stageVariant !== 'confession') ||
                  editingSection.sectionType === 'media_showcase') && (
                  <>
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-xs font-medium text-slate-700">
                        Body Text
                      </label>
                      <textarea
                        rows={4}
                        value={editingSection.config.bodyContent || ''}
                        onChange={(e) =>
                          updateEditing({
                            config: { ...editingSection.config, bodyContent: e.target.value },
                          })
                        }
                        className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <MediaPickerField
                        label="Section Photo or Video"
                        value={editingSection.config.mediaUrl || ''}
                        accept="media"
                        category="celebration"
                        mediaLibrary={state.mediaLibrary}
                        onChange={(url, uploaded) => {
                          const inferredKind =
                            uploaded?.mediaType === 'video' ||
                            /\.(mp4|webm|mov)(\?|$)/i.test(url) ||
                            url.startsWith('data:video/')
                              ? 'video'
                              : 'image';
                          updateEditing({
                            config: {
                              ...editingSection.config,
                              mediaUrl: url,
                              mediaKind: inferredKind,
                            },
                          });
                        }}
                        onAddMedia={onAddMedia}
                        onNotify={onNotify}
                      />
                    </div>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Select a section on the left to edit its configuration.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
