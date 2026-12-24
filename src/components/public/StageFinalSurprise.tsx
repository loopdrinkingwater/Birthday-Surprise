import React, { useState } from 'react';
import { ArrowRight, Heart, PlayCircle, RotateCcw } from 'lucide-react';
import { SiteSection, ThemeConfig } from '../../types/builder';

interface StageFinalSurpriseProps {
  section: SiteSection;
  theme: ThemeConfig;
  nickname: string;
  nextStageType?: SiteSection['sectionType'];
  onRevealKeepsake: () => void;
  onNextStage?: () => void;
  onReplay: () => void;
}

export const StageFinalSurprise: React.FC<StageFinalSurpriseProps> = ({
  section,
  theme,
  nickname,
  nextStageType,
  onRevealKeepsake,
  onNextStage,
  onReplay,
}) => {
  const [revealed, setRevealed] = useState(false);

  const handleReveal = () => {
    setRevealed(true);
    onRevealKeepsake();
  };

  const spotlightImg = section.config.spotlightImageUrl || '';
  const spotlightVid = section.config.spotlightVideoUrl || '';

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
      <div className="relative z-20 mx-auto flex max-w-3xl flex-col items-center text-center animate-fade-in-up">
        <div
          className="animate-glow-pulse mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-white/20 shadow-xl"
          style={{ backgroundColor: `${theme.primaryColor}33`, color: theme.primaryColor }}
        >
          <Heart className="h-8 w-8 fill-current" />
        </div>

        <h2
          className="mb-4 font-semibold leading-tight"
          style={{
            fontFamily: `"${theme.fontFamily}", serif`,
            fontSize: 'clamp(2.25rem, 5vw, 3.75rem)',
          }}
        >
          {section.title}
        </h2>

        <p className="mb-8 max-w-xl text-base leading-relaxed opacity-90 sm:text-lg">
          {section.subtitle}
        </p>

        {!revealed ? (
          <button
            type="button"
            onClick={handleReveal}
            className="inline-flex min-h-[48px] items-center gap-2 px-8 py-3.5 text-sm font-semibold text-white shadow-xl transition hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0"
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
            <Heart className="h-4 w-4" />
            <span>{section.buttonText || 'Open Final Keepsake'}</span>
          </button>
        ) : (
          <div className="animate-fade-in-up flex w-full flex-col items-center">
            {spotlightVid ? (
              <div
                className="mb-8 w-full max-w-xl overflow-hidden border border-white/15 shadow-2xl"
                style={{ borderRadius: theme.borderRadius }}
              >
                <video src={spotlightVid} controls playsInline className="w-full" />
              </div>
            ) : spotlightImg ? (
              <div
                className="mb-8 w-full max-w-md overflow-hidden border border-white/15 shadow-2xl"
                style={{ borderRadius: theme.borderRadius }}
              >
                <img
                  src={spotlightImg}
                  alt={`Birthday keepsake for ${nickname}`}
                  referrerPolicy="no-referrer"
                  className="block h-auto w-full"
                />
              </div>
            ) : null}

            <div
              className="w-full max-w-lg border border-white/20 bg-white/10 p-6 backdrop-blur-lg sm:p-8"
              style={{ borderRadius: theme.borderRadius }}
            >
              <h3
                className="mb-2 text-2xl font-semibold"
                style={{ fontFamily: `"${theme.fontFamily}", serif`, color: theme.accentColor }}
              >
                {section.config.hiddenTitle || 'One More Thing'}
              </h3>
              <p className="text-sm leading-relaxed opacity-95 sm:text-base">
                {section.config.hiddenMessage ||
                  `Happy Birthday, ${nickname}. May every year ahead bring you boundless joy.`}
              </p>
            </div>

            {nextStageType && onNextStage ? (
              <button
                type="button"
                onClick={onNextStage}
                className="mt-8 inline-flex min-h-[46px] items-center gap-2.5 border border-white/25 bg-white/10 px-7 py-3 text-sm font-semibold text-white shadow-lg backdrop-blur-md transition hover:scale-[1.02] hover:bg-white/20 active:scale-[0.98] whitespace-nowrap shrink-0"
                style={{
                  borderRadius:
                    theme.buttonStyle === 'pill'
                      ? '9999px'
                      : theme.buttonStyle === 'sharp'
                      ? '4px'
                      : theme.borderRadius,
                }}
              >
                {nextStageType === 'video_surprise' ? (
                  <>
                    <PlayCircle className="h-4 w-4" style={{ color: theme.accentColor }} />
                    <span>{section.config.videoButtonText || 'Watch Special Video'}</span>
                  </>
                ) : (
                  <>
                    <span>{section.config.nextStageButtonText || 'More Memories'}</span>
                    <ArrowRight className="h-4 w-4" style={{ color: theme.accentColor }} />
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={onReplay}
                className="mt-8 inline-flex min-h-[40px] items-center gap-2 text-xs font-medium opacity-70 transition hover:opacity-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Replay From Beginning</span>
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
