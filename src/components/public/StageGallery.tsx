import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Film, Image as ImageIcon, X } from 'lucide-react';
import { MediaItem, SiteSection, ThemeConfig } from '../../types/builder';

interface StageGalleryProps {
  section: SiteSection;
  theme: ThemeConfig;
  mediaItems: MediaItem[];
  onNext: () => void;
}

function compareMediaOrder(a: MediaItem, b: MediaItem): number {
  const sortDiff = (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
  if (sortDiff !== 0) return sortDiff;
  const timeA = Date.parse(a.createdAt || '') || 0;
  const timeB = Date.parse(b.createdAt || '') || 0;
  return timeA - timeB;
}

export const StageGallery: React.FC<StageGalleryProps> = ({
  section,
  theme,
  mediaItems,
  onNext,
}) => {
  const targetCategory = section.config.galleryCategory || 'memories';

  const galleryItems = mediaItems
    .filter(
      (m) =>
        (m.mediaType === 'image' || m.mediaType === 'video') &&
        m.category === targetCategory
    )
    .sort(compareMediaOrder);

  const fallbackItems =
    galleryItems.length > 0
      ? galleryItems
      : targetCategory === 'memories'
      ? mediaItems
          .filter(
            (m) =>
              (m.mediaType === 'image' || m.mediaType === 'video') &&
              m.category !== 'memories_2'
          )
          .sort(compareMediaOrder)
      : [];

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});
  const [viewportCols, setViewportCols] = useState<number>(() => {
    if (typeof window === 'undefined') return 3;
    if (window.innerWidth < 640) return 1;
    if (window.innerWidth < 1024) return 2;
    return 3;
  });

  const maxDesktopCols = section.config.columns || 3;

  useEffect(() => {
    const updateCols = () => {
      if (window.innerWidth < 640) {
        setViewportCols(1);
      } else if (window.innerWidth < 1024) {
        setViewportCols(Math.min(2, maxDesktopCols));
      } else {
        setViewportCols(maxDesktopCols);
      }
    };
    updateCols();
    window.addEventListener('resize', updateCols);
    return () => window.removeEventListener('resize', updateCols);
  }, [maxDesktopCols]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % fallbackItems.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + fallbackItems.length) % fallbackItems.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, fallbackItems.length]);

  const activeColCount = Math.max(1, Math.min(viewportCols, fallbackItems.length || 1));

  const distributedColumns = Array.from(
    { length: activeColCount },
    () => [] as { item: MediaItem; idx: number }[]
  );
  fallbackItems.forEach((item, idx) => {
    distributedColumns[idx % activeColCount].push({ item, idx });
  });

  const gridWrapperClass =
    activeColCount === 1
      ? 'mx-auto max-w-xl grid grid-cols-1 gap-6 items-start'
      : activeColCount === 2
      ? 'mx-auto max-w-5xl grid grid-cols-2 gap-6 items-start'
      : activeColCount === 4
      ? 'grid grid-cols-4 gap-6 items-start'
      : 'grid grid-cols-3 gap-6 items-start';

  const activeItem = lightboxIndex !== null ? fallbackItems[lightboxIndex] : null;

  return (
    <section
      className="relative min-h-screen w-full px-5 py-20 sm:px-8"
      style={{
        backgroundColor:
          section.backgroundType === 'solid' && section.backgroundValue
            ? section.backgroundValue
            : undefined,
        color: theme.textColor,
      }}
    >
      <div className="relative z-20 mx-auto max-w-6xl">
        <div className="mb-12 flex flex-col items-center text-center animate-fade-in-up">
          <p
            className="mb-3 text-xs font-medium tracking-[0.2em] uppercase opacity-80"
            style={{ color: theme.accentColor }}
          >
            Captured Moments
          </p>
          <h2
            className="mb-3 text-3xl font-semibold sm:text-5xl"
            style={{ fontFamily: `"${theme.fontFamily}", serif` }}
          >
            {section.title}
          </h2>
          <p className="max-w-xl text-sm opacity-85 sm:text-base">{section.subtitle}</p>
        </div>

        {fallbackItems.length === 0 ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-white/15 bg-white/5 p-10 text-center">
            <ImageIcon className="mx-auto mb-3 h-8 w-8 opacity-60" />
            <p className="text-sm font-medium">No memories uploaded yet.</p>
            <p className="mt-1 text-xs opacity-70">
              Upload photos and videos in the Admin Media Library to populate this gallery.
            </p>
          </div>
        ) : (
          <div className={gridWrapperClass}>
            {distributedColumns.map((col, colIdx) => (
              <div key={colIdx} className="flex flex-col gap-6">
                {col.map(({ item, idx }) => (
                  <article
                    key={item.id}
                    className="group overflow-hidden border border-white/15 bg-black/30 backdrop-blur-sm transition duration-300 hover:-translate-y-1"
                    style={{ borderRadius: theme.borderRadius }}
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      aria-label={`View ${item.caption || item.originalName}`}
                      className="relative block w-full overflow-hidden bg-black/40 text-left focus-visible:outline-2 focus-visible:outline-white"
                    >
                      {item.mediaType === 'video' ? (
                        <div className="relative w-full">
                          <video
                            src={item.publicUrl}
                            preload="metadata"
                            muted
                            playsInline
                            className="block h-auto w-full transition duration-500 group-hover:scale-[1.03]"
                          />
                          <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white">
                            <Film className="h-4 w-4" />
                          </span>
                        </div>
                      ) : brokenIds[item.id] ? (
                        <div className="flex aspect-[4/3] w-full flex-col items-center justify-center bg-gradient-to-br from-white/5 to-white/10 p-4 text-center">
                          <ImageIcon className="mb-2 h-7 w-7 opacity-50" />
                          <span className="text-xs opacity-75">{item.caption || item.originalName}</span>
                        </div>
                      ) : (
                        <img
                          src={item.publicUrl}
                          alt={item.caption || item.originalName}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() => setBrokenIds((prev) => ({ ...prev, [item.id]: true }))}
                          className="block h-auto w-full transition duration-500 group-hover:scale-[1.03]"
                        />
                      )}
                    </button>

                    <div className="p-4 sm:p-5">
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <h3 className="truncate text-base font-semibold">
                          {item.caption || item.originalName}
                        </h3>
                      </div>
                      {item.memoryDate && (
                        <p className="mb-2 text-xs opacity-65">{item.memoryDate}</p>
                      )}
                      {item.description && (
                        <p className="line-clamp-3 text-sm leading-relaxed opacity-85">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            ))}
          </div>
        )}

        <div className="mt-12 flex justify-center">
          <button
            type="button"
            onClick={onNext}
            className="inline-flex min-h-[48px] items-center gap-2 px-8 py-3 text-sm font-semibold text-white shadow-xl transition hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0"
            style={{
              backgroundColor: theme.primaryColor,
              borderRadius:
                theme.buttonStyle === 'pill'
                  ? '9999px'
                  : theme.buttonStyle === 'sharp'
                  ? '4px'
                  : theme.borderRadius,
            }}
          >
            <span>{section.buttonText || 'One Final Surprise'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.caption || 'Memory preview'}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-md"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-neutral-950"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-white">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  {activeItem.caption || activeItem.originalName}
                </p>
                {activeItem.memoryDate && (
                  <p className="text-xs text-white/60">{activeItem.memoryDate}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close lightbox"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative flex max-h-[65vh] items-center justify-center bg-black">
              {activeItem.mediaType === 'video' ? (
                <video
                  src={activeItem.publicUrl}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[65vh] w-auto max-w-full"
                />
              ) : (
                <img
                  src={activeItem.publicUrl}
                  alt={activeItem.caption || activeItem.originalName}
                  referrerPolicy="no-referrer"
                  className="max-h-[65vh] w-auto max-w-full object-contain"
                />
              )}

              {fallbackItems.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous memory"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + fallbackItems.length) % fallbackItems.length
                      )
                    }
                    className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/65 text-white transition hover:bg-black/90"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next memory"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % fallbackItems.length)
                    }
                    className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/65 text-white transition hover:bg-black/90"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {activeItem.description && (
              <div className="border-t border-white/10 px-5 py-4 text-sm text-white/85">
                {activeItem.description}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
