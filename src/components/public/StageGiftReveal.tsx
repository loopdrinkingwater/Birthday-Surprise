import React, { useEffect, useState } from 'react';
import { ArrowRight, Gift, Sparkles } from 'lucide-react';
import { SiteSection, ThemeConfig } from '../../types/builder';

interface StageGiftRevealProps {
  section: SiteSection;
  theme: ThemeConfig;
  nickname: string;
  onOpened: () => void;
  onNext: () => void;
}

export const StageGiftReveal: React.FC<StageGiftRevealProps> = ({
  section,
  theme,
  nickname,
  onOpened,
  onNext,
}) => {
  const [stage, setStage] = useState<'closed' | 'unfolding' | 'revealed'>('closed');

  useEffect(() => {
    if (stage !== 'unfolding') return;
    const timer = window.setTimeout(() => {
      setStage('revealed');
    }, 850);
    return () => window.clearTimeout(timer);
  }, [stage]);

  const handleOpen = () => {
    if (stage !== 'closed') return;
    setStage('unfolding');
    onOpened();
  };

  const giftImg = section.config.giftImageUrl || '';
  const openGiftButtonText = section.config.openGiftButtonText || 'Tap To Open Gift';
  const revealedHeading = section.config.revealedHeading || `For You, ${nickname}`;
  const revealedText =
    section.config.revealedText ||
    'Every moment with you deserves to be celebrated with light, warmth, and wonder.';

  const renderGiftSurface = () =>
    giftImg ? (
      <img
        src={giftImg}
        alt="Velvet birthday gift box"
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover"
      />
    ) : (
      <div
        className="flex h-full w-full items-center justify-center"
        style={{
          background: `radial-gradient(circle at top, ${theme.primaryColor}, ${theme.secondaryColor})`,
        }}
      >
        <Gift className="h-20 w-20 text-white" />
      </div>
    );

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
      <div className="relative z-20 mx-auto flex max-w-2xl flex-col items-center text-center">
        {stage !== 'revealed' ? (
          <div className="animate-fade-in-up flex flex-col items-center">
            <p
              className={`mb-3 text-xs font-medium tracking-[0.2em] uppercase transition-opacity duration-500 ${
                stage === 'unfolding' ? 'opacity-0' : 'opacity-80'
              }`}
              style={{ color: theme.accentColor }}
            >
              A Keepsake Awaits
            </p>
            <h2
              className={`mb-3 text-3xl font-semibold transition-all duration-500 sm:text-5xl ${
                stage === 'unfolding' ? 'scale-95 opacity-0' : 'opacity-100'
              }`}
              style={{ fontFamily: `"${theme.fontFamily}", serif` }}
            >
              {section.title}
            </h2>
            <p
              className={`mb-10 max-w-md text-sm transition-opacity duration-500 sm:text-base ${
                stage === 'unfolding' ? 'opacity-0' : 'opacity-85'
              }`}
            >
              {section.subtitle}
            </p>

            <button
              type="button"
              onClick={handleOpen}
              disabled={stage !== 'closed'}
              aria-label="Open birthday gift box"
              className="group relative flex flex-col items-center focus-visible:outline-2 focus-visible:outline-white"
            >
              <div
                className={`animate-glow-pulse absolute -inset-6 rounded-full blur-2xl transition duration-500 ${
                  stage === 'unfolding'
                    ? 'scale-125 opacity-85'
                    : 'opacity-40 group-hover:opacity-70'
                }`}
                style={{ backgroundColor: theme.primaryColor }}
              />

              {/* Gift Container with Center Split-Fold Halves */}
              <div
                className={`relative h-64 w-64 sm:h-80 sm:w-80 ${
                  stage === 'closed'
                    ? 'animate-gift-wiggle transition duration-300 group-hover:scale-105'
                    : ''
                }`}
                style={{ perspective: '1100px' }}
              >
                {/* Inner Glowing Surprise Core revealed as halves fold apart */}
                <div
                  className={`absolute inset-0 flex flex-col items-center justify-center border border-white/25 bg-black/55 p-4 backdrop-blur-md transition-opacity duration-300 ${
                    stage === 'unfolding' ? 'animate-gift-inner-reveal opacity-100' : 'opacity-0'
                  }`}
                  style={{ borderRadius: theme.borderRadius }}
                >
                  <div
                    className="mb-3 flex h-14 w-14 items-center justify-center rounded-full shadow-lg"
                    style={{ backgroundColor: theme.primaryColor }}
                  >
                    <Sparkles className="h-7 w-7 text-white" />
                  </div>
                  <p
                    className="text-lg font-semibold text-white"
                    style={{ fontFamily: `"${theme.fontFamily}", serif` }}
                  >
                    {revealedHeading}
                  </p>
                </div>

                {/* Left Half Door (folds left from center) */}
                <div
                  className={`absolute inset-y-0 left-0 w-1/2 overflow-hidden border-y border-l border-white/20 shadow-2xl ${
                    stage === 'unfolding' ? 'animate-gift-fold-left' : ''
                  }`}
                  style={{
                    borderTopLeftRadius: theme.borderRadius,
                    borderBottomLeftRadius: theme.borderRadius,
                  }}
                >
                  <div className="absolute inset-y-0 left-0 w-[200%]">
                    {renderGiftSurface()}
                  </div>
                  <div className="pointer-events-none absolute inset-y-0 right-0 w-px bg-white/30" />
                </div>

                {/* Right Half Door (folds right from center) */}
                <div
                  className={`absolute inset-y-0 right-0 w-1/2 overflow-hidden border-y border-r border-white/20 shadow-2xl ${
                    stage === 'unfolding' ? 'animate-gift-fold-right' : ''
                  }`}
                  style={{
                    borderTopRightRadius: theme.borderRadius,
                    borderBottomRightRadius: theme.borderRadius,
                  }}
                >
                  <div className="absolute inset-y-0 right-0 w-[200%]">
                    {renderGiftSurface()}
                  </div>
                  <div className="pointer-events-none absolute inset-y-0 left-0 w-px bg-white/30" />
                </div>
              </div>

              <span
                className={`mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-2.5 text-sm font-medium text-white backdrop-blur-md transition duration-300 group-hover:bg-white/20 ${
                  stage === 'unfolding' ? 'scale-90 opacity-0' : 'opacity-100'
                }`}
              >
                <Gift className="h-4 w-4" />
                <span>{openGiftButtonText}</span>
              </span>
            </button>
          </div>
        ) : (
          <div className="animate-fade-in-up flex flex-col items-center">
            <div
              className="mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-white/20 shadow-lg"
              style={{ backgroundColor: theme.primaryColor }}
            >
              <Gift className="h-8 w-8 text-white" />
            </div>

            <h2
              className="mb-4 text-3xl font-semibold sm:text-5xl"
              style={{ fontFamily: `"${theme.fontFamily}", serif` }}
            >
              {revealedHeading}
            </h2>

            <p className="mb-10 max-w-lg text-base leading-relaxed opacity-90 sm:text-lg">
              {revealedText}
            </p>

            <button
              type="button"
              onClick={onNext}
              className="inline-flex min-h-[48px] items-center gap-2 px-8 py-3.5 text-sm font-semibold text-white shadow-xl transition hover:scale-[1.02] active:scale-[0.98] sm:text-base whitespace-nowrap shrink-0"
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
              <span>{section.buttonText || 'Continue To Celebration'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
