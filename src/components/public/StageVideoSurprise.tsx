import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Expand, Film, Maximize2, Minimize2, Play, RotateCcw, Shrink, X } from 'lucide-react';
import { SiteSection, ThemeConfig } from '../../types/builder';

interface StageVideoSurpriseProps {
  section: SiteSection;
  theme: ThemeConfig;
  nickname: string;
  hasNextStage?: boolean;
  nextStageLabel?: string;
  onVideoPlay?: () => void;
  onFullscreenChange?: (isFullscreen: boolean) => void;
  onNextStage?: () => void;
  onReplay: () => void;
}

type FullscreenContainer = HTMLDivElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

type FullscreenVideo = HTMLVideoElement & {
  webkitEnterFullscreen?: () => void;
};

export const StageVideoSurprise: React.FC<StageVideoSurpriseProps> = ({
  section,
  theme,
  nickname,
  hasNextStage,
  nextStageLabel,
  onVideoPlay,
  onFullscreenChange,
  onNextStage,
  onReplay,
}) => {
  const videoUrl = section.config.videoUrl || '';
  const posterUrl = section.config.videoPosterUrl || '';

  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const nativeFullscreenActiveRef = useRef(false);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [fitMode, setFitMode] = useState<'contain' | 'cover'>('contain');

  const exitFullscreenMode = useCallback(() => {
    setIsFullscreen(false);
    nativeFullscreenActiveRef.current = false;
    try {
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => undefined);
      }
    } catch {
      // ignore if not permitted
    }
  }, []);

  const enterFullscreenMode = useCallback(() => {
    setIsFullscreen(true);
    const container = containerRef.current as FullscreenContainer | null;
    const video = videoRef.current as FullscreenVideo | null;

    try {
      if (container && !document.fullscreenElement) {
        if (container.requestFullscreen) {
          void container
            .requestFullscreen()
            .then(() => {
              nativeFullscreenActiveRef.current = true;
            })
            .catch(() => {
              // Fallback to full-viewport CSS cinema mode seamlessly
            });
        } else if (container.webkitRequestFullscreen) {
          void container.webkitRequestFullscreen();
          nativeFullscreenActiveRef.current = true;
        } else if (video?.webkitEnterFullscreen) {
          video.webkitEnterFullscreen();
        }
      }
    } catch {
      // Fallback full-viewport CSS cinema mode stays active
    }
  }, []);

  useEffect(() => {
    const handleNativeFullscreenChange = () => {
      if (document.fullscreenElement) {
        nativeFullscreenActiveRef.current = true;
      } else if (nativeFullscreenActiveRef.current) {
        nativeFullscreenActiveRef.current = false;
        setIsFullscreen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        exitFullscreenMode();
      }
    };

    const videoEl = videoRef.current;
    const handleWebkitEnd = () => {
      setIsFullscreen(false);
    };

    document.addEventListener('fullscreenchange', handleNativeFullscreenChange);
    window.addEventListener('keydown', handleKeyDown);
    videoEl?.addEventListener('webkitendfullscreen', handleWebkitEnd);

    return () => {
      document.removeEventListener('fullscreenchange', handleNativeFullscreenChange);
      window.removeEventListener('keydown', handleKeyDown);
      videoEl?.removeEventListener('webkitendfullscreen', handleWebkitEnd);
    };
  }, [isFullscreen, exitFullscreenMode]);

  useEffect(() => {
    onFullscreenChange?.(isFullscreen);
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
      onFullscreenChange?.(false);
    };
  }, [isFullscreen, onFullscreenChange]);

  const handlePlayFullscreenClick = () => {
    if (!videoRef.current) return;
    enterFullscreenMode();
    void videoRef.current.play().catch(() => undefined);
  };

  return (
    <section
      className="relative flex min-h-screen w-full items-center justify-center px-4 py-20 sm:px-8"
      style={{
        backgroundColor:
          section.backgroundType === 'solid' && section.backgroundValue
            ? section.backgroundValue
            : undefined,
        color: theme.textColor,
      }}
    >
      <div className="relative z-20 mx-auto flex w-full max-w-4xl flex-col items-center text-center">
        <div className="flex flex-col items-center animate-fade-in-up">
          <div
            className="animate-glow-pulse mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-white/20 shadow-xl"
            style={{ backgroundColor: `${theme.primaryColor}33`, color: theme.accentColor }}
          >
            <Film className="h-8 w-8" />
          </div>

          <h2
            className="mb-3 font-semibold leading-tight"
            style={{
              fontFamily: `"${theme.fontFamily}", serif`,
              fontSize: 'clamp(2.15rem, 5vw, 3.5rem)',
            }}
          >
            {section.title || `A Special Video For ${nickname}`}
          </h2>

          {section.subtitle && (
            <p className="mb-8 max-w-xl text-base leading-relaxed opacity-90 sm:text-lg">
              {section.subtitle}
            </p>
          )}
        </div>

        {/* Video Container: transitions smoothly into full-viewport cinema mode without remounting */}
        <div
          ref={containerRef}
          className={
            isFullscreen
              ? 'fixed inset-0 z-[100] flex h-[100dvh] w-screen items-center justify-center bg-black p-0'
              : 'relative w-full max-w-3xl overflow-hidden border border-white/20 bg-black/60 shadow-2xl backdrop-blur-md'
          }
          style={!isFullscreen ? { borderRadius: theme.borderRadius } : undefined}
        >
          {videoUrl ? (
            <>
              <video
                ref={videoRef}
                key={videoUrl}
                src={videoUrl}
                poster={posterUrl || undefined}
                controls
                playsInline
                onPlay={() => {
                  setIsPlaying(true);
                  if (section.config.autoPauseMusic !== false) {
                    onVideoPlay?.();
                  }
                  if (!isFullscreen) {
                    enterFullscreenMode();
                  }
                }}
                onPause={() => {
                  setIsPlaying(false);
                }}
                onEnded={() => {
                  setIsPlaying(false);
                  exitFullscreenMode();
                }}
                className={
                  isFullscreen
                    ? `h-full w-full max-h-[100dvh] max-w-full bg-black ${
                        fitMode === 'cover' ? 'object-cover' : 'object-contain'
                      }`
                    : 'max-h-[62dvh] min-h-[220px] w-full bg-black object-contain'
                }
              />

              {/* Centered Play in Fullscreen CTA when paused inline */}
              {!isPlaying && !isFullscreen && (
                <button
                  type="button"
                  onClick={handlePlayFullscreenClick}
                  aria-label="Play video in full screen"
                  className="group absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-black/35 transition hover:bg-black/45"
                >
                  <span
                    className="flex h-16 w-16 items-center justify-center rounded-full border border-white/35 text-white shadow-2xl backdrop-blur-md transition group-hover:scale-110"
                    style={{ backgroundColor: `${theme.primaryColor}cc` }}
                  >
                    <Play className="ml-1 h-7 w-7 fill-current" />
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/60 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-md">
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>Tap to Watch Full Screen</span>
                  </span>
                </button>
              )}

              {/* Fullscreen Top-Right Controls: Fit/Fill Screen + Exit */}
              {isFullscreen && (
                <div className="fixed right-4 top-4 z-[110] flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setFitMode((prev) => (prev === 'contain' ? 'cover' : 'contain'))
                    }
                    title={fitMode === 'contain' ? 'Fill Screen' : 'Fit Full Video'}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/25 bg-black/65 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md transition hover:bg-black/85"
                  >
                    {fitMode === 'contain' ? (
                      <>
                        <Expand className="h-3.5 w-3.5" />
                        <span>Fill</span>
                      </>
                    ) : (
                      <>
                        <Shrink className="h-3.5 w-3.5" />
                        <span>Fit</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={exitFullscreenMode}
                    aria-label="Exit full screen"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/25 bg-black/65 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md transition hover:bg-black/85"
                  >
                    <Minimize2 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Exit</span>
                    <X className="h-3.5 w-3.5 sm:hidden" />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 px-6 py-10 text-center">
              <Film className="h-10 w-10 opacity-45" style={{ color: theme.accentColor }} />
              <p className="text-sm font-medium opacity-85">
                No surprise video has been added yet.
              </p>
              <p className="max-w-sm text-xs opacity-60">
                Upload a video directly from your device in Admin Studio → Content Management → Video Surprise Page.
              </p>
            </div>
          )}
        </div>

        {hasNextStage && onNextStage ? (
          <button
            type="button"
            onClick={onNextStage}
            className="mt-9 inline-flex min-h-[48px] items-center gap-2 px-8 py-3.5 text-sm font-semibold text-white shadow-xl transition hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0"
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
            <span>{nextStageLabel || 'One Last Question'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onReplay}
            className="mt-9 inline-flex min-h-[44px] items-center gap-2 border border-white/20 bg-white/10 px-6 py-2.5 text-sm font-medium text-white backdrop-blur-md transition hover:bg-white/20"
            style={{
              borderRadius:
                theme.buttonStyle === 'pill'
                  ? '9999px'
                  : theme.buttonStyle === 'sharp'
                  ? '4px'
                  : theme.borderRadius,
            }}
          >
            <RotateCcw className="h-4 w-4" />
            <span>{section.buttonText || 'Replay From Beginning'}</span>
          </button>
        )}
      </div>
    </section>
  );
};

