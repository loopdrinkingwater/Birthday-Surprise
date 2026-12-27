import React, { useRef, useState } from 'react';
import { Music, Play, RotateCcw, Scissors, Square, Upload } from 'lucide-react';
import { audioEngine } from '../../lib/audioEngine';
import { parseFramedUrl } from '../../lib/imageFraming';
import { storageService } from '../../services/storageService';
import { BuilderState, MediaItem, MusicSettings, SiteSection } from '../../types/builder';
import { AudioTrimModal } from './AudioTrimModal';
import { BackgroundFramingEditor } from './BackgroundFramingEditor';
import { MediaPickerField } from './MediaPickerField';

interface ContentManagerModuleProps {
  state: BuilderState;
  onUpdateSections: (sections: SiteSection[]) => void;
  onUpdateMusic: (patch: Partial<MusicSettings>) => void;
  onUpdateMediaItem: (item: MediaItem) => void;
  onAddMedia: (item: MediaItem) => void;
  onNotify: (msg: string, type: 'success' | 'error') => void;
}

export const ContentManagerModule: React.FC<ContentManagerModuleProps> = ({
  state,
  onUpdateSections,
  onUpdateMusic,
  onUpdateMediaItem,
  onAddMedia,
  onNotify,
}) => {
  const sortedSections = [...state.sections].sort((a, b) => a.sortOrder - b.sortOrder);
  const audioFiles = state.mediaLibrary.filter((item) => item.mediaType === 'audio');

  const [selectedSectionId, setSelectedSectionId] = useState<string>(
    sortedSections[0]?.id || ''
  );
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [previewAudioId, setPreviewAudioId] = useState<string | null>(null);
  const [trimSession, setTrimSession] = useState<{
    source: File | { url: string; fileName: string };
    target:
      | 'primary'
      | 'proposalAcceptedMusicUrl'
      | 'finalOpenedMusicUrl'
      | 'confessionAcceptedMusicUrl';
    targetLabel: string;
    sectionId: string;
    sectionTitle: string;
  } | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const stageAudioInputRef = useRef<HTMLInputElement | null>(null);
  const pendingAudioTargetRef = useRef<{
    target:
      | 'primary'
      | 'proposalAcceptedMusicUrl'
      | 'finalOpenedMusicUrl'
      | 'confessionAcceptedMusicUrl';
    targetLabel: string;
  }>({ target: 'primary', targetLabel: '' });

  const section =
    sortedSections.find((s) => s.id === selectedSectionId) || sortedSections[0];

  const targetGalleryCategory: MediaItem['category'] =
    section?.config.galleryCategory === 'memories_2' ? 'memories_2' : 'memories';

  const updateSection = (patch: Partial<SiteSection>) => {
    if (!section) return;
    onUpdateSections(
      state.sections.map((s) => (s.id === section.id ? { ...s, ...patch } : s))
    );
  };

  const updateConfig = (patch: Partial<SiteSection['config']>) => {
    if (!section) return;
    updateSection({ config: { ...section.config, ...patch } });
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingGallery(true);

    let count = 0;
    for (const file of files) {
      const bucket = file.type.startsWith('video/') ? 'birthday-videos' : 'birthday-images';
      const res = await storageService.uploadMedia({
        file,
        bucket,
        category: targetGalleryCategory,
      });
      if (res.error || !res.item) {
        onNotify(res.error || 'Upload failed.', 'error');
      } else {
        onAddMedia(res.item);
        count += 1;
      }
    }

    if (count > 0) {
      onNotify(
        `Added ${count} item(s) to ${section?.title || 'Memories Gallery'}.`,
        'success'
      );
    }
    setUploadingGallery(false);
    if (galleryInputRef.current) galleryInputRef.current.value = '';
  };

  const galleryItems = state.mediaLibrary
    .filter(
      (m) =>
        (m.mediaType === 'image' || m.mediaType === 'video') &&
        m.category === targetGalleryCategory
    )
    .sort(
      (a, b) =>
        a.sortOrder - b.sortOrder ||
        (Date.parse(a.createdAt || '') || 0) - (Date.parse(b.createdAt || '') || 0)
    );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Content Management</h1>
        <p className="mt-1 text-sm text-slate-500">
          Edit headings, subtitles, button labels, your personal love letter, spotlight media, and gallery captions across every stage.
        </p>
      </div>

      {/* Stage Selector Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {sortedSections.map((sec) => {
          const isInactive = !sec.isEnabled || !sec.isVisible;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => setSelectedSectionId(sec.id)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition whitespace-nowrap shrink-0 ${
                section?.id === sec.id
                  ? 'border-rose-500 bg-rose-50 text-rose-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span>{sec.title || sec.sectionType}</span>
              {isInactive && (
                <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                  Inactive
                </span>
              )}
            </button>
          );
        })}
      </div>

      {section && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          {section.sectionType === 'gallery' && targetGalleryCategory === 'memories_2' && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  Second Memories Gallery Status
                </p>
                <p className="text-[11px] text-slate-500">
                  Shown after Final Surprise and right before Watch Special Video. Upload a separate set of photos/videos below.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const nextActive = !(section.isEnabled && section.isVisible);
                  updateSection({ isEnabled: nextActive, isVisible: nextActive });
                }}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                  section.isEnabled && section.isVisible
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                }`}
              >
                {section.isEnabled && section.isVisible ? 'Active (Click to Turn Off)' : 'Inactive (Click to Turn On)'}
              </button>
            </div>
          )}
          {section.config?.stageVariant === 'proposal' && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  Proposal Question Page Status
                </p>
                <p className="text-[11px] text-slate-500">
                  Shown after Watch Special Video. Clicking &ldquo;No&rdquo; runs away; clicking &ldquo;Yes&rdquo; triggers the celebration animation.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const nextActive = !(section.isEnabled && section.isVisible);
                  updateSection({ isEnabled: nextActive, isVisible: nextActive });
                }}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                  section.isEnabled && section.isVisible
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                }`}
              >
                {section.isEnabled && section.isVisible ? 'Active (Click to Turn Off)' : 'Inactive (Click to Turn On)'}
              </button>
            </div>
          )}
          {section.config?.stageVariant === 'confession' && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  Honest Confession Page Status
                </p>
                <p className="text-[11px] text-slate-500">
                  Final emotional page shown after &ldquo;Will You Marry Me?&rdquo; with the &ldquo;Tobuo Tomakei Chai ❤️&rdquo; button.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const nextActive = !(section.isEnabled && section.isVisible);
                  updateSection({ isEnabled: nextActive, isVisible: nextActive });
                }}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                  section.isEnabled && section.isVisible
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                }`}
              >
                {section.isEnabled && section.isVisible ? 'Active (Click to Turn Off)' : 'Inactive (Click to Turn On)'}
              </button>
            </div>
          )}
          {section.sectionType === 'video_surprise' && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  Video Surprise Page Status
                </p>
                <p className="text-[11px] text-slate-500">
                  When Active, this special video page plays before the final stage.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const nextActive = !(section.isEnabled && section.isVisible);
                  updateSection({ isEnabled: nextActive, isVisible: nextActive });
                }}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                  section.isEnabled && section.isVisible
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                }`}
              >
                {section.isEnabled && section.isVisible ? 'Active (Click to Turn Off)' : 'Inactive (Click to Turn On)'}
              </button>
            </div>
          )}
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Main Heading
              </label>
              <input
                type="text"
                value={section.title}
                onChange={(e) => updateSection({ title: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Subheading / Message
              </label>
              <textarea
                rows={2}
                value={section.subtitle}
                onChange={(e) => updateSection({ subtitle: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Primary Button Label
              </label>
              <input
                type="text"
                value={section.buttonText}
                onChange={(e) => updateSection({ buttonText: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
              />
            </div>

            {section.sectionType === 'welcome' && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Top Kicker Label
                  </label>
                  <input
                    type="text"
                    value={section.config.kicker || ''}
                    onChange={(e) => updateConfig({ kicker: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
                <div className="sm:col-span-2 rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-4">
                  <MediaPickerField
                    label="Welcome Screen Background Image (Upload from Device or Pick)"
                    value={section.backgroundImageUrl}
                    accept="image"
                    bucket="birthday-images"
                    category="hero"
                    mediaLibrary={state.mediaLibrary}
                    onChange={(url) =>
                      updateSection({
                        backgroundImageUrl: url,
                        backgroundType: url ? 'image' : 'gradient',
                        styleConfig: {
                          ...section.styleConfig,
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
                  {section.backgroundImageUrl && (
                    <BackgroundFramingEditor
                      imageUrl={parseFramedUrl(section.backgroundImageUrl).cleanUrl}
                      posX={section.styleConfig.bgPosX ?? 50}
                      posY={section.styleConfig.bgPosY ?? 50}
                      zoom={section.styleConfig.bgZoom ?? 1}
                      mobilePosX={section.styleConfig.bgMobilePosX}
                      mobilePosY={section.styleConfig.bgMobilePosY}
                      mobileZoom={section.styleConfig.bgMobileZoom}
                      overlayOpacity={section.styleConfig.overlayOpacity ?? 0.88}
                      previewTitle={section.title}
                      onChange={(next) =>
                        updateSection({
                          styleConfig: {
                            ...section.styleConfig,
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
                        updateSection({
                          styleConfig: {
                            ...section.styleConfig,
                            overlayOpacity: opacity,
                          },
                        })
                      }
                    />
                  )}
                </div>
              </>
            )}

            {section.sectionType === 'password' && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Hint Text
                  </label>
                  <input
                    type="text"
                    value={section.config.hintText || ''}
                    onChange={(e) => updateConfig({ hintText: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Incorrect Password Message
                  </label>
                  <input
                    type="text"
                    value={section.config.errorMessage || ''}
                    onChange={(e) => updateConfig({ errorMessage: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
              </>
            )}

            {section.sectionType === 'gift_reveal' && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Open Gift Button Label
                  </label>
                  <input
                    type="text"
                    value={section.config.openGiftButtonText ?? 'Tap To Open Gift'}
                    onChange={(e) => updateConfig({ openGiftButtonText: e.target.value })}
                    placeholder="Tap To Open Gift"
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Revealed Heading
                  </label>
                  <input
                    type="text"
                    value={section.config.revealedHeading || ''}
                    onChange={(e) => updateConfig({ revealedHeading: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Revealed Surprise Message
                  </label>
                  <textarea
                    rows={3}
                    value={section.config.revealedText || ''}
                    onChange={(e) => updateConfig({ revealedText: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
                <div className="sm:col-span-2">
                  <MediaPickerField
                    label="Gift Box Image"
                    value={section.config.giftImageUrl || ''}
                    accept="image"
                    bucket="birthday-images"
                    category="celebration"
                    mediaLibrary={state.mediaLibrary}
                    onChange={(url) => updateConfig({ giftImageUrl: url })}
                    onAddMedia={onAddMedia}
                    onNotify={onNotify}
                  />
                </div>
              </>
            )}

            {section.sectionType === 'celebration' && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Number of Cake Candles (1–7)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={7}
                    value={section.config.candleCount ?? 5}
                    onChange={(e) =>
                      updateConfig({
                        candleCount: Math.min(7, Math.max(1, Number(e.target.value) || 5)),
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm tabular-nums text-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Candle Prompt Text
                  </label>
                  <input
                    type="text"
                    value={section.config.cakePrompt || ''}
                    onChange={(e) => updateConfig({ cakePrompt: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Wish Granted Message
                  </label>
                  <input
                    type="text"
                    value={section.config.wishGrantedText || ''}
                    onChange={(e) => updateConfig({ wishGrantedText: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
              </>
            )}

            {section.sectionType === 'love_letter' && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Letter Salutation
                  </label>
                  <input
                    type="text"
                    value={section.config.letterHeading || ''}
                    onChange={(e) => updateConfig({ letterHeading: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>

                <div className="sm:col-span-2">
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="block text-xs font-medium text-slate-700">
                      Personal Love Letter Message
                    </label>
                    <span className="text-[11px] text-slate-400">
                      Left blank by default for you to write personally
                    </span>
                  </div>
                  <textarea
                    rows={8}
                    value={section.config.letterBody || ''}
                    onChange={(e) => updateConfig({ letterBody: e.target.value })}
                    placeholder="Write your heartfelt personal message here..."
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-3 text-sm leading-relaxed text-slate-900 focus:border-rose-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Letter Closing Signature
                  </label>
                  <input
                    type="text"
                    value={section.config.letterClosing || ''}
                    onChange={(e) => updateConfig({ letterClosing: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>

                <div className="flex items-center gap-2.5 pt-6">
                  <input
                    id="letter-typing"
                    type="checkbox"
                    checked={Boolean(section.config.typingAnimation)}
                    onChange={(e) => updateConfig({ typingAnimation: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 text-rose-600"
                  />
                  <label htmlFor="letter-typing" className="text-xs font-medium text-slate-700">
                    Enable smooth typing reveal animation
                  </label>
                </div>
              </>
            )}

            {section.sectionType === 'final_surprise' && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Hidden Keepsake Title
                  </label>
                  <input
                    type="text"
                    value={section.config.hiddenTitle || ''}
                    onChange={(e) => updateConfig({ hiddenTitle: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Hidden Keepsake Message
                  </label>
                  <textarea
                    rows={3}
                    value={section.config.hiddenMessage || ''}
                    onChange={(e) => updateConfig({ hiddenMessage: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
                <div className="sm:col-span-2">
                  <MediaPickerField
                    label="Spotlight Image (Final Surprise Photo)"
                    value={section.config.spotlightImageUrl || ''}
                    accept="image"
                    bucket="birthday-images"
                    category="celebration"
                    mediaLibrary={state.mediaLibrary}
                    onChange={(url) => updateConfig({ spotlightImageUrl: url })}
                    onAddMedia={onAddMedia}
                    onNotify={onNotify}
                  />
                </div>
                <div className="sm:col-span-2">
                  <MediaPickerField
                    label="Spotlight Video (Overrides Spotlight Image when set)"
                    value={section.config.spotlightVideoUrl || ''}
                    accept="video"
                    bucket="birthday-videos"
                    category="celebration"
                    mediaLibrary={state.mediaLibrary}
                    onChange={(url) => updateConfig({ spotlightVideoUrl: url })}
                    onAddMedia={onAddMedia}
                    onNotify={onNotify}
                  />
                </div>
                {(() => {
                  const gallery2Sec = state.sections.find(
                    (s) =>
                      s.sectionType === 'gallery' &&
                      s.config.galleryCategory === 'memories_2' &&
                      s.pageId === section.pageId
                  );
                  const isGallery2Active = Boolean(
                    gallery2Sec && gallery2Sec.isEnabled && gallery2Sec.isVisible
                  );
                  const videoSec = state.sections.find(
                    (s) => s.sectionType === 'video_surprise' && s.pageId === section.pageId
                  );
                  const isVideoActive = Boolean(videoSec && videoSec.isEnabled && videoSec.isVisible);

                  const toggleGallery2Page = () => {
                    if (gallery2Sec) {
                      const nextActive = !isGallery2Active;
                      onUpdateSections(
                        state.sections.map((s) =>
                          s.id === gallery2Sec.id
                            ? { ...s, isEnabled: nextActive, isVisible: nextActive }
                            : s
                        )
                      );
                    }
                  };

                  const toggleVideoPage = () => {
                    if (videoSec) {
                      const nextActive = !isVideoActive;
                      onUpdateSections(
                        state.sections.map((s) =>
                          s.id === videoSec.id
                            ? { ...s, isEnabled: nextActive, isVisible: nextActive }
                            : s
                        )
                      );
                    } else {
                      const newVideoSec: SiteSection = {
                        id: crypto.randomUUID(),
                        pageId: section.pageId,
                        sectionType: 'video_surprise',
                        title: 'A Special Video For You',
                        subtitle: 'Press play to watch one last memory made with love.',
                        sortOrder: state.sections.length,
                        isEnabled: true,
                        isVisible: true,
                        layout: 'centered',
                        heightMode: 'screen',
                        backgroundType: 'gradient',
                        backgroundValue: '',
                        backgroundImageUrl: '',
                        backgroundVideoUrl: '',
                        buttonText: 'Replay From Beginning',
                        buttonUrl: '',
                        animationPreset: 'fade-up',
                        styleConfig: { textAlign: 'center' },
                        config: { videoUrl: '', videoPosterUrl: '', autoPauseMusic: true },
                      };
                      onUpdateSections([...state.sections, newVideoSec]);
                    }
                  };

                  return (
                    <div className="sm:col-span-2 space-y-3">
                      {gallery2Sec && (
                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <p className="text-xs font-semibold text-slate-900">
                                Next Stage: Second Memories Gallery
                              </p>
                              <p className="text-[11px] text-slate-500">
                                Show the extra photo gallery right after Final Surprise and before Watch Special Video.
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={toggleGallery2Page}
                              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                                isGallery2Active
                                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                  : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                              }`}
                            >
                              {isGallery2Active ? 'Active (Turn Off)' : 'Inactive (Turn On)'}
                            </button>
                          </div>
                          {isGallery2Active && (
                            <div className="mt-3">
                              <label className="mb-1 block text-xs font-medium text-slate-700">
                                Button Label to Open Next Gallery
                              </label>
                              <input
                                type="text"
                                value={section.config.nextStageButtonText ?? 'More Memories'}
                                onChange={(e) => updateConfig({ nextStageButtonText: e.target.value })}
                                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900"
                              />
                            </div>
                          )}
                        </div>
                      )}

                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="text-xs font-semibold text-slate-900">
                              Final Stage: Video Surprise Page
                            </p>
                            <p className="text-[11px] text-slate-500">
                              Ends the surprise with your special video page.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={toggleVideoPage}
                            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                              isVideoActive
                                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                            }`}
                          >
                            {isVideoActive ? 'Active (Turn Off)' : 'Inactive (Turn On)'}
                          </button>
                        </div>
                        {isVideoActive && !isGallery2Active && (
                          <div className="mt-3">
                            <label className="mb-1 block text-xs font-medium text-slate-700">
                              Button Label to Open Video Page
                            </label>
                            <input
                              type="text"
                              value={section.config.videoButtonText ?? 'Watch Special Video'}
                              onChange={(e) => updateConfig({ videoButtonText: e.target.value })}
                              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </>
            )}

            {section.sectionType === 'video_surprise' && (
              <>
                <div className="sm:col-span-2">
                  <MediaPickerField
                    label="Surprise Video File (Upload from Device or Choose)"
                    value={section.config.videoUrl || ''}
                    accept="video"
                    bucket="birthday-videos"
                    category="celebration"
                    mediaLibrary={state.mediaLibrary}
                    onChange={(url) => updateConfig({ videoUrl: url })}
                    onAddMedia={onAddMedia}
                    onNotify={onNotify}
                  />
                </div>
                <div className="sm:col-span-2">
                  <MediaPickerField
                    label="Video Poster Thumbnail (Optional)"
                    value={section.config.videoPosterUrl || ''}
                    accept="image"
                    bucket="birthday-images"
                    category="celebration"
                    mediaLibrary={state.mediaLibrary}
                    onChange={(url) => updateConfig({ videoPosterUrl: url })}
                    onAddMedia={onAddMedia}
                    onNotify={onNotify}
                  />
                </div>
                <div className="sm:col-span-2 flex items-center gap-2.5">
                  <input
                    id="video-auto-pause"
                    type="checkbox"
                    checked={section.config.autoPauseMusic !== false}
                    onChange={(e) => updateConfig({ autoPauseMusic: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 text-rose-600"
                  />
                  <label htmlFor="video-auto-pause" className="text-xs font-medium text-slate-700">
                    Automatically pause background music when the video starts playing
                  </label>
                </div>
                {(() => {
                  const proposalSec = state.sections.find(
                    (s) => s.config?.stageVariant === 'proposal' && s.pageId === section.pageId
                  );
                  const isProposalActive = Boolean(
                    proposalSec && proposalSec.isEnabled && proposalSec.isVisible
                  );
                  if (!isProposalActive) return null;
                  return (
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-xs font-medium text-slate-700">
                        Next Stage Button Label (Opens Proposal Page)
                      </label>
                      <input
                        type="text"
                        value={section.config.nextStageButtonText ?? 'One Last Question'}
                        onChange={(e) => updateConfig({ nextStageButtonText: e.target.value })}
                        placeholder="One Last Question"
                        className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
                      />
                    </div>
                  );
                })()}
              </>
            )}

            {section.config?.stageVariant === 'proposal' && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Yes Button Label
                  </label>
                  <input
                    type="text"
                    value={section.config.proposalYesText ?? 'Yes, Forever!'}
                    onChange={(e) => updateConfig({ proposalYesText: e.target.value })}
                    placeholder="Yes, Forever!"
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    No Button Label (Runs Away)
                  </label>
                  <input
                    type="text"
                    value={section.config.proposalNoText ?? 'No'}
                    onChange={(e) => updateConfig({ proposalNoText: e.target.value })}
                    placeholder="No"
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Celebration Heading (After Clicking Yes)
                  </label>
                  <input
                    type="text"
                    value={section.config.proposalAcceptedTitle ?? 'Forever Starts Now!'}
                    onChange={(e) => updateConfig({ proposalAcceptedTitle: e.target.value })}
                    placeholder="Forever Starts Now!"
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Celebration Message (After Clicking Yes)
                  </label>
                  <textarea
                    rows={3}
                    value={section.config.proposalAcceptedMessage ?? ''}
                    onChange={(e) => updateConfig({ proposalAcceptedMessage: e.target.value })}
                    placeholder="Write what appears right after she clicks Yes..."
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
              </>
            )}

            {section.config?.stageVariant === 'confession' && (
              <>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Emotional Confession Message
                  </label>
                  <textarea
                    rows={5}
                    value={section.config.bodyContent ?? ''}
                    onChange={(e) => updateConfig({ bodyContent: e.target.value })}
                    placeholder="Write your honest, emotional message..."
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Accept Button Label
                  </label>
                  <input
                    type="text"
                    value={section.config.confessionAcceptText ?? 'Ok, Mene Nilam ❤️'}
                    onChange={(e) => updateConfig({ confessionAcceptText: e.target.value })}
                    placeholder="Ok, Mene Nilam ❤️"
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Runaway &ldquo;No&rdquo; Button Label
                  </label>
                  <input
                    type="text"
                    value={section.config.confessionNoText ?? 'Na Manbo Na'}
                    onChange={(e) => updateConfig({ confessionNoText: e.target.value })}
                    placeholder="Na Manbo Na"
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Response Heading (After Clicking Accept)
                  </label>
                  <input
                    type="text"
                    value={section.config.confessionAcceptedTitle ?? 'You Are My Whole World'}
                    onChange={(e) => updateConfig({ confessionAcceptedTitle: e.target.value })}
                    placeholder="You Are My Whole World"
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Response Message (After Clicking Accept)
                  </label>
                  <textarea
                    rows={3}
                    value={section.config.confessionAcceptedMessage ?? ''}
                    onChange={(e) => updateConfig({ confessionAcceptedMessage: e.target.value })}
                    placeholder="Message shown after she clicks Ok, Mene Nilam ❤️..."
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
              </>
            )}

            {section.sectionType !== 'welcome' && (
              <div className="sm:col-span-2 rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-slate-900">
                      Stage Background Image / Style
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Upload a custom background image or video for this stage, or use your active Theme gradient.
                    </p>
                  </div>
                  <select
                    aria-label="Stage background type"
                    value={section.backgroundType}
                    onChange={(e) =>
                      updateSection({
                        backgroundType: e.target.value as SiteSection['backgroundType'],
                      })
                    }
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800"
                  >
                    <option value="gradient">Theme Gradient / Backdrop</option>
                    <option value="image">Custom Background Image</option>
                    <option value="video">Custom Background Video</option>
                    <option value="solid">Solid Color</option>
                  </select>
                </div>

                {section.backgroundType === 'solid' && (
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={section.backgroundValue || '#160b14'}
                      onChange={(e) => updateSection({ backgroundValue: e.target.value })}
                      className="h-9 w-16 cursor-pointer rounded border border-slate-200 bg-white"
                    />
                    <span className="font-mono text-xs text-slate-600">
                      {section.backgroundValue || '#160b14'}
                    </span>
                  </div>
                )}

                {section.backgroundType === 'image' && (
                  <div className="space-y-3">
                    <MediaPickerField
                      label="Stage Background Image"
                      value={section.backgroundImageUrl}
                      accept="image"
                      bucket="birthday-images"
                      category="hero"
                      mediaLibrary={state.mediaLibrary}
                      onChange={(url) =>
                        updateSection({
                          backgroundImageUrl: url,
                          backgroundType: url ? 'image' : 'gradient',
                          styleConfig: {
                            ...section.styleConfig,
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
                    {section.backgroundImageUrl && (
                      <BackgroundFramingEditor
                        imageUrl={parseFramedUrl(section.backgroundImageUrl).cleanUrl}
                        posX={section.styleConfig.bgPosX ?? 50}
                        posY={section.styleConfig.bgPosY ?? 50}
                        zoom={section.styleConfig.bgZoom ?? 1}
                        mobilePosX={section.styleConfig.bgMobilePosX}
                        mobilePosY={section.styleConfig.bgMobilePosY}
                        mobileZoom={section.styleConfig.bgMobileZoom}
                        overlayOpacity={section.styleConfig.overlayOpacity ?? 0.55}
                        previewTitle={section.title}
                        onChange={(next) =>
                          updateSection({
                            styleConfig: {
                              ...section.styleConfig,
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
                          updateSection({
                            styleConfig: {
                              ...section.styleConfig,
                              overlayOpacity: opacity,
                            },
                          })
                        }
                      />
                    )}
                  </div>
                )}

                {section.backgroundType === 'video' && (
                  <MediaPickerField
                    label="Stage Background Video"
                    value={section.backgroundVideoUrl}
                    accept="video"
                    bucket="birthday-videos"
                    category="hero"
                    mediaLibrary={state.mediaLibrary}
                    onChange={(url) =>
                      updateSection({
                        backgroundVideoUrl: url,
                        backgroundType: url ? 'video' : 'gradient',
                      })
                    }
                    onAddMedia={onAddMedia}
                    onNotify={onNotify}
                  />
                )}
              </div>
            )}

            {/* Per-Stage Background Music Override & Trimmer */}
            {(() => {
              const isProposalStage = section.config?.stageVariant === 'proposal';
              const isConfessionStage = section.config?.stageVariant === 'confession';
              const isFinalStage = section.sectionType === 'final_surprise';
              const hasSecondaryMusic = isProposalStage || isConfessionStage || isFinalStage;

              const secondaryKey:
                | 'proposalAcceptedMusicUrl'
                | 'finalOpenedMusicUrl'
                | 'confessionAcceptedMusicUrl' = isProposalStage
                ? 'proposalAcceptedMusicUrl'
                : isConfessionStage
                ? 'confessionAcceptedMusicUrl'
                : 'finalOpenedMusicUrl';

              const primaryHeading = isProposalStage
                ? 'Song Before Clicking "Yes" (Proposal Question Song)'
                : isConfessionStage
                ? 'Song Before Clicking "Ok, Mene Nilam ❤️"'
                : isFinalStage
                ? 'Song Before Clicking "Open Final Keepsake"'
                : 'Stage Background Music (Optional Custom Song & Trimmer)';

              const primaryDesc = isProposalStage
                ? 'Plays when she opens the Will You Marry Me? screen while waiting for her answer.'
                : isConfessionStage
                ? 'Plays when she opens One Last Honest Truth while reading your message.'
                : isFinalStage
                ? 'Plays when she lands on this keepsake screen before clicking "Open Final Keepsake".'
                : 'Play a specific trimmed song just on this stage, or leave as Default Track.';

              const secondaryHeading = isProposalStage
                ? 'Song After Clicking "Yes" (Celebration Song)'
                : isConfessionStage
                ? 'Song After Clicking "Ok, Mene Nilam ❤️" (Accepted Song)'
                : 'Song After Clicking "Open Final Keepsake" (Reveal Song)';

              const secondaryDesc = isProposalStage
                ? 'Switches automatically the instant she clicks "Yes" and starts celebrating!'
                : isConfessionStage
                ? 'Switches automatically the instant she clicks "Ok, Mene Nilam ❤️"!'
                : 'Switches automatically the instant she clicks "Open Final Keepsake" to reveal your surprise!';

              const secondaryShortLabel = isProposalStage
                ? 'After Clicking Yes'
                : isConfessionStage
                ? 'After Ok, Mene Nilam'
                : 'After Open Final Keepsake';

              const assignedUrl = state.music.sectionTracks[section.id] || '';
              const isMuted = assignedUrl === '__mute__';
              const isCustom = Boolean(assignedUrl && !isMuted);

              const secondaryUrl = (hasSecondaryMusic ? section.config?.[secondaryKey] : '') || '';
              const isSecondaryMuted = secondaryUrl === '__mute__';
              const isSecondaryCustom = Boolean(secondaryUrl && !isSecondaryMuted);

              return (
                <>
                  <input
                    ref={stageAudioInputRef}
                    type="file"
                    accept="audio/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (stageAudioInputRef.current) stageAudioInputRef.current.value = '';
                      if (file) {
                        setTrimSession({
                          source: file,
                          target: pendingAudioTargetRef.current.target,
                          targetLabel: pendingAudioTargetRef.current.targetLabel,
                          sectionId: section.id,
                          sectionTitle: section.title || section.sectionType,
                        });
                      }
                    }}
                    className="hidden"
                  />

                  <div className="sm:col-span-2 rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Music className="h-4 w-4 text-rose-600" />
                        <div>
                          <p className="text-xs font-semibold text-slate-900">{primaryHeading}</p>
                          <p className="text-[11px] text-slate-500">{primaryDesc}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label={`Background song for ${section.title}`}
                        value={assignedUrl}
                        onChange={(e) =>
                          onUpdateMusic({
                            sectionTracks: {
                              ...state.music.sectionTracks,
                              [section.id]: e.target.value,
                            },
                          })
                        }
                        className="min-w-[200px] flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800"
                      >
                        <option value="">Use Default Background Track</option>
                        <option value="__mute__">Mute Music on This Stage</option>
                        {audioFiles.map((a) => (
                          <option key={a.id} value={a.publicUrl}>
                            {a.caption || a.originalName}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => {
                          pendingAudioTargetRef.current = {
                            target: 'primary',
                            targetLabel: section.title || section.sectionType,
                          };
                          stageAudioInputRef.current?.click();
                        }}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 text-xs font-semibold text-white transition hover:bg-slate-800 whitespace-nowrap shrink-0"
                      >
                        <Scissors className="h-3.5 w-3.5" />
                        <span>Upload &amp; Trim Song</span>
                      </button>

                      {isCustom && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              if (previewAudioId === section.id) {
                                audioEngine.stop();
                                setPreviewAudioId(null);
                              } else {
                                void audioEngine.start(assignedUrl, state.music.volume).then((ok) => {
                                  setPreviewAudioId(ok ? section.id : null);
                                });
                              }
                            }}
                            title="Preview stage song"
                            className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 hover:bg-slate-50"
                          >
                            {previewAudioId === section.id ? (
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
                                    section.title ||
                                    'stage_song',
                                },
                                target: 'primary',
                                targetLabel: section.title || section.sectionType,
                                sectionId: section.id,
                                sectionTitle: section.title || section.sectionType,
                              })
                            }
                            title="Re-trim this song"
                            className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 hover:bg-slate-50"
                          >
                            <Scissors className="h-3.5 w-3.5 text-rose-600" />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              onUpdateMusic({
                                sectionTracks: {
                                  ...state.music.sectionTracks,
                                  [section.id]: '',
                                },
                              })
                            }
                            title="Reset to default track"
                            className="inline-flex h-9 items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 text-xs text-rose-700 hover:bg-rose-50"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {hasSecondaryMusic && (
                    <div className="sm:col-span-2 rounded-lg border border-rose-200 bg-rose-50/50 p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Music className="h-4 w-4 text-rose-600" />
                          <div>
                            <p className="text-xs font-semibold text-slate-900">
                              {secondaryHeading}
                            </p>
                            <p className="text-[11px] text-slate-500">{secondaryDesc}</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label={`${secondaryShortLabel} song for ${section.title}`}
                          value={secondaryUrl}
                          onChange={(e) => updateConfig({ [secondaryKey]: e.target.value })}
                          className="min-w-[200px] flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800"
                        >
                          <option value="">Keep Same Song (No Change)</option>
                          <option value="__mute__">Mute Music ({secondaryShortLabel})</option>
                          {audioFiles.map((a) => (
                            <option key={a.id} value={a.publicUrl}>
                              {a.caption || a.originalName}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => {
                            pendingAudioTargetRef.current = {
                              target: secondaryKey,
                              targetLabel: `${section.title || section.sectionType} — ${secondaryShortLabel}`,
                            };
                            stageAudioInputRef.current?.click();
                          }}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 text-xs font-semibold text-white transition hover:bg-rose-700 whitespace-nowrap shrink-0"
                        >
                          <Scissors className="h-3.5 w-3.5" />
                          <span>Upload &amp; Trim Song</span>
                        </button>

                        {isSecondaryCustom && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                const previewKey = `${section.id}:secondary`;
                                if (previewAudioId === previewKey) {
                                  audioEngine.stop();
                                  setPreviewAudioId(null);
                                } else {
                                  void audioEngine
                                    .start(secondaryUrl, state.music.volume)
                                    .then((ok) => {
                                      setPreviewAudioId(ok ? previewKey : null);
                                    });
                                }
                              }}
                              title={`Preview ${secondaryShortLabel} song`}
                              className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 hover:bg-slate-50"
                            >
                              {previewAudioId === `${section.id}:secondary` ? (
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
                                        ?.caption || `${section.title || 'stage'}_after`,
                                  },
                                  target: secondaryKey,
                                  targetLabel: `${section.title || section.sectionType} — ${secondaryShortLabel}`,
                                  sectionId: section.id,
                                  sectionTitle: section.title || section.sectionType,
                                })
                              }
                              title={`Re-trim ${secondaryShortLabel} song`}
                              className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 hover:bg-slate-50"
                            >
                              <Scissors className="h-3.5 w-3.5 text-rose-600" />
                            </button>

                            <button
                              type="button"
                              onClick={() => updateConfig({ [secondaryKey]: '' })}
                              title="Reset to Keep Same Song"
                              className="inline-flex h-9 items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 text-xs text-rose-700 hover:bg-rose-50"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* Gallery Captions & Quick Upload Editor */}
      {section?.sectionType === 'gallery' && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                {section.title || 'Memories Gallery'} — Photos &amp; Videos
              </h2>
              <p className="text-xs text-slate-500">
                Upload photos or videos specifically for this gallery page, or edit captions and dates below.
              </p>
            </div>
            <div>
              <input
                ref={galleryInputRef}
                type="file"
                multiple
                accept="image/*,video/*"
                onChange={(e) => void handleGalleryUpload(e)}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploadingGallery}
                onClick={() => galleryInputRef.current?.click()}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-rose-600 px-4 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <Upload className="h-4 w-4" />
                <span>{uploadingGallery ? 'Uploading...' : 'Upload Photos / Videos'}</span>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {galleryItems.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-xs text-slate-500">
                No photos or videos uploaded for this gallery yet. Click &ldquo;Upload Photos / Videos&rdquo; above to add memories here.
              </div>
            ) : (
              galleryItems.map((item) => (
              <div
                key={item.id}
                className="grid gap-3 rounded-lg border border-slate-200 p-3.5 sm:grid-cols-12"
              >
                <div className="sm:col-span-3">
                  <div className="aspect-[4/3] overflow-hidden rounded-md bg-slate-100">
                    {item.mediaType === 'video' ? (
                      <video src={item.publicUrl} className="h-full w-full object-cover" />
                    ) : (
                      <img
                        src={item.publicUrl}
                        alt={item.caption}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                </div>
                <div className="grid gap-2.5 sm:col-span-9 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Caption"
                    value={item.caption}
                    onChange={(e) => onUpdateMediaItem({ ...item, caption: e.target.value })}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900"
                  />
                  <input
                    type="text"
                    placeholder="Memory date (e.g. August 2025)"
                    value={item.memoryDate}
                    onChange={(e) => onUpdateMediaItem({ ...item, memoryDate: e.target.value })}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900"
                  />
                  <textarea
                    rows={2}
                    placeholder="Description..."
                    value={item.description}
                    onChange={(e) => onUpdateMediaItem({ ...item, description: e.target.value })}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 sm:col-span-2"
                  />
                </div>
              </div>
              ))
            )}
          </div>
        </div>
      )}

      {trimSession && (
        <AudioTrimModal
          source={trimSession.source}
          targetLabel={trimSession.targetLabel || trimSession.sectionTitle}
          onConfirmUpload={async (fileToUpload, titleLabel) => {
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
            if (trimSession.target !== 'primary') {
              const configKey = trimSession.target;
              onUpdateSections(
                state.sections.map((s) =>
                  s.id === trimSession.sectionId
                    ? {
                        ...s,
                        config: { ...s.config, [configKey]: res.item!.publicUrl },
                      }
                    : s
                )
              );
              onNotify(
                `Uploaded & set "${res.item.caption}" for ${trimSession.targetLabel}.`,
                'success'
              );
            } else {
              onUpdateMusic({
                sectionTracks: {
                  ...state.music.sectionTracks,
                  [trimSession.sectionId]: res.item.publicUrl,
                },
              });
              onNotify(
                `Uploaded & set "${res.item.caption}" for ${trimSession.sectionTitle}.`,
                'success'
              );
            }
            setTrimSession(null);
          }}
          onClose={() => setTrimSession(null)}
        />
      )}
    </div>
  );
};
