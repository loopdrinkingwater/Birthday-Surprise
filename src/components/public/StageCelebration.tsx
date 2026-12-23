import React, { useState } from 'react';
import { ArrowRight, Flame, Sparkles, Wind } from 'lucide-react';
import { SiteSection, ThemeConfig } from '../../types/builder';

interface StageCelebrationProps {
  section: SiteSection;
  theme: ThemeConfig;
  personFullName: string;
  nickname: string;
  cakeAnimationEnabled: boolean;
  onBlowCandles: () => void;
  onNext: () => void;
}

export const StageCelebration: React.FC<StageCelebrationProps> = ({
  section,
  theme,
  personFullName,
  nickname,
  cakeAnimationEnabled,
  onBlowCandles,
  onNext,
}) => {
  const candleCount = Math.min(7, Math.max(1, section.config.candleCount || 5));
  const [candlesLit, setCandlesLit] = useState<boolean[]>(
    Array.from({ length: candleCount }, () => true)
  );
  const [wishGranted, setWishGranted] = useState(false);

  const toggleCandle = (index: number) => {
    const next = candlesLit.map((lit, i) => (i === index ? !lit : lit));
    setCandlesLit(next);
    const allOut = next.every((v) => !v);
    if (allOut && !wishGranted) {
      setWishGranted(true);
      onBlowCandles();
    }
  };

  const blowAll = () => {
    setCandlesLit(Array.from({ length: candleCount }, () => false));
    if (!wishGranted) {
      setWishGranted(true);
      onBlowCandles();
    }
  };

  const relightAll = () => {
    setCandlesLit(Array.from({ length: candleCount }, () => true));
    setWishGranted(false);
  };

  const anyLit = candlesLit.some(Boolean);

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
        <p
          className="mb-3 text-xs font-medium tracking-[0.22em] uppercase opacity-80"
          style={{ color: theme.accentColor }}
        >
          {personFullName || nickname}
        </p>

        <h2
          className="mb-3 font-semibold leading-tight"
          style={{
            fontFamily: `"${theme.fontFamily}", serif`,
            fontSize: 'clamp(2.25rem, 5vw, 4rem)',
          }}
        >
          {section.title}
        </h2>

        <p className="mb-10 max-w-xl text-base opacity-90 sm:text-xl">{section.subtitle}</p>

        {/* Custom Interactive Layered Birthday Cake */}
        <div className="relative mb-8 flex flex-col items-center">
          {/* Candles row */}
          <div className="relative z-10 flex items-end justify-center gap-4 sm:gap-6">
            {candlesLit.map((lit, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => toggleCandle(idx)}
                aria-label={lit ? `Blow out candle ${idx + 1}` : `Relight candle ${idx + 1}`}
                className="group flex flex-col items-center focus-visible:outline-2 focus-visible:outline-white"
              >
                <div className="relative mb-1 flex h-8 w-6 items-end justify-center">
                  {lit ? (
                    <>
                      <span
                        className="absolute -inset-2 rounded-full bg-amber-400/35 blur-md"
                        aria-hidden="true"
                      />
                      <span
                        className={`relative block h-6 w-3.5 rounded-full bg-gradient-to-t from-orange-500 via-amber-300 to-yellow-100 shadow-[0_0_14px_rgba(251,191,36,0.9)] ${
                          cakeAnimationEnabled ? 'animate-candle-flicker' : ''
                        }`}
                        style={{ borderRadius: '50% 50% 50% 50% / 65% 65% 35% 35%' }}
                      />
                    </>
                  ) : (
                    <span className="h-4 w-0.5 rounded-full bg-white/30" />
                  )}
                </div>
                <div
                  className="h-10 w-2.5 rounded-t-sm border border-white/20"
                  style={{
                    background: `linear-gradient(180deg, #fff1f2, ${theme.primaryColor})`,
                  }}
                />
              </button>
            ))}
          </div>

          {/* Cake Top Tier */}
          <div
            className="relative h-14 w-48 rounded-t-2xl border border-white/15 shadow-lg sm:w-56"
            style={{
              background: `linear-gradient(180deg, #fff1f2 0%, #fbcfe8 45%, #f472b6 100%)`,
            }}
          >
            <div className="absolute inset-x-0 top-0 h-4 rounded-t-2xl bg-white/80" />
          </div>

          {/* Cake Bottom Tier */}
          <div
            className="relative h-18 w-64 rounded-t-xl rounded-b-lg border border-white/15 shadow-2xl sm:w-72"
            style={{
              background: `linear-gradient(180deg, ${theme.secondaryColor}, ${theme.primaryColor})`,
            }}
          >
            <div className="absolute inset-x-0 top-0 h-3 bg-white/40" />
          </div>

          {/* Cake Plate */}
          <div className="h-3 w-76 rounded-full bg-white/25 shadow-md sm:w-84" />
        </div>

        {wishGranted ? (
          <div
            key="wish-granted-banner"
            className="animate-wish-reveal relative mb-6 inline-flex items-center gap-3 border px-5 py-3 shadow-lg backdrop-blur-md"
            style={{
              borderColor: `${theme.accentColor}66`,
              backgroundColor: `${theme.accentColor}16`,
              borderRadius: theme.borderRadius,
              boxShadow: `0 0 28px ${theme.accentColor}30`,
            }}
          >
            <span
              className="pointer-events-none absolute -inset-2 -z-10 rounded-xl opacity-45 blur-xl animate-glow-pulse"
              style={{ backgroundColor: theme.accentColor }}
              aria-hidden="true"
            />
            <Sparkles
              className="animate-star-twinkle h-4 w-4 shrink-0"
              style={{ color: theme.accentColor }}
            />
            <p
              className="animate-wish-shimmer text-base font-semibold tracking-wide sm:text-lg"
              style={{
                fontFamily: `"${theme.fontFamily}", serif`,
                backgroundImage: `linear-gradient(110deg, ${theme.textColor} 18%, ${theme.accentColor} 45%, ${theme.primaryColor} 55%, ${theme.textColor} 82%)`,
              }}
            >
              {section.config.wishGrantedText || 'Your wish has been sent to the stars.'}
            </p>
            <Sparkles
              className="animate-star-twinkle h-4 w-4 shrink-0"
              style={{ color: theme.accentColor, animationDelay: '0.9s' }}
            />
          </div>
        ) : (
          <div
            key="cake-prompt-banner"
            className="animate-fade-in-up mb-6 inline-flex items-center gap-2.5 border px-4 py-2.5 shadow-md backdrop-blur-md"
            style={{
              borderColor: `${theme.accentColor}4D`,
              backgroundColor: `${theme.primaryColor}1F`,
              borderRadius: theme.borderRadius,
              boxShadow: `0 0 20px ${theme.primaryColor}22`,
            }}
          >
            <Flame
              className="animate-candle-flicker h-4 w-4 shrink-0"
              style={{ color: theme.accentColor }}
            />
            <p
              className="text-sm font-medium tracking-wide sm:text-base"
              style={{ color: theme.textColor }}
            >
              {section.config.cakePrompt || 'Tap the candles to make a wish and blow them out.'}
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3">
          {anyLit ? (
            <button
              type="button"
              onClick={blowAll}
              className="inline-flex min-h-[44px] items-center gap-2 border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-medium text-white backdrop-blur-md transition hover:bg-white/20 whitespace-nowrap shrink-0"
              style={{
                borderRadius:
                  theme.buttonStyle === 'pill'
                    ? '9999px'
                    : theme.buttonStyle === 'sharp'
                    ? '4px'
                    : theme.borderRadius,
              }}
            >
              <Wind className="h-4 w-4" />
              <span>Blow Out Candles</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={relightAll}
              className="inline-flex min-h-[44px] items-center gap-2 border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-medium text-white backdrop-blur-md transition hover:bg-white/20 whitespace-nowrap shrink-0"
              style={{
                borderRadius:
                  theme.buttonStyle === 'pill'
                    ? '9999px'
                    : theme.buttonStyle === 'sharp'
                    ? '4px'
                    : theme.borderRadius,
              }}
            >
              <Flame className="h-4 w-4 text-amber-300" />
              <span>Relight Candles</span>
            </button>
          )}

          <button
            type="button"
            onClick={onNext}
            className="inline-flex min-h-[44px] items-center gap-2 px-7 py-2.5 text-sm font-semibold text-white shadow-xl transition hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0"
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
            <span>{section.buttonText || 'Read My Letter'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
