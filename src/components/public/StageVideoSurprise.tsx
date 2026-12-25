import React from 'react';
import { ArrowRight, Film, RotateCcw } from 'lucide-react';
import { SiteSection, ThemeConfig } from '../../types/builder';

interface StageVideoSurpriseProps {
  section: SiteSection;
  theme: ThemeConfig;
  nickname: string;
  hasNextStage?: boolean;
  nextStageLabel?: string;
  onVideoPlay?: () => void;
  onNextStage?: () => void;
  onReplay: () => void;
}

export const StageVideoSurprise: React.FC<StageVideoSurpriseProps> = ({
  section,
  theme,
  nickname,
  hasNextStage,
  nextStageLabel,
  onVideoPlay,
  onNextStage,
  onReplay,
}) => {
  const videoUrl = section.config.videoUrl || '';
  const posterUrl = section.config.videoPosterUrl || '';

  return (
    <section
      className="relative flex min-h-screen w-full items-center justify-center px-5 py-20 sm:px-8"
      style={{
        backgroundColor:
          section.backgroundType === 'solid' && section.backgroundValue
            ? section.backgroundValue
            : undefined,
        color: theme.textColor,
      }}
    >
      <div className="relative z-20 mx-auto flex w-full max-w-3xl flex-col items-center text-center animate-fade-in-up">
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

        <div
          className="w-full max-w-2xl overflow-hidden border border-white/20 bg-black/45 shadow-2xl backdrop-blur-md"
          style={{ borderRadius: theme.borderRadius }}
        >
          {videoUrl ? (
            <video
              key={videoUrl}
              src={videoUrl}
              poster={posterUrl || undefined}
              controls
              playsInline
              onPlay={() => {
                if (section.config.autoPauseMusic !== false) {
                  onVideoPlay?.();
                }
              }}
              className="aspect-video w-full bg-black object-contain"
            />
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
