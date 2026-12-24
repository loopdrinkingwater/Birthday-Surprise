import React, { useState } from 'react';
import { ArrowRight, Flame, Send, Sparkles } from 'lucide-react';
import { SiteSection, ThemeConfig } from '../../types/builder';

interface StageCelebrationProps {
  section: SiteSection;
  theme: ThemeConfig;
  personFullName: string;
  nickname: string;
  cakeAnimationEnabled: boolean;
  onBlowCandles: () => void;
  onSubmitWish: (wishText: string) => Promise<{ error: string | null }>;
  onNext: () => void;
}

export const StageCelebration: React.FC<StageCelebrationProps> = ({
  section,
  theme,
  personFullName,
  nickname,
  cakeAnimationEnabled,
  onBlowCandles,
  onSubmitWish,
  onNext,
}) => {
  const candleCount = Math.min(7, Math.max(1, section.config.candleCount || 5));
  const [candlesLit, setCandlesLit] = useState<boolean[]>(
    Array.from({ length: candleCount }, () => true)
  );
  const [wishText, setWishText] = useState('');
  const [submittingWish, setSubmittingWish] = useState(false);
  const [wishError, setWishError] = useState('');
  const [wishSubmitted, setWishSubmitted] = useState(false);

  const blowCandle = (index: number) => {
    if (!candlesLit[index] || wishSubmitted) return;
    setCandlesLit((prev) => prev.map((lit, i) => (i === index ? false : lit)));
  };

  const allCandlesOut = candlesLit.every((lit) => !lit);

  const handleWishSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = wishText.trim();
    if (!clean || submittingWish || wishSubmitted) return;
    setWishError('');
    setSubmittingWish(true);
    const res = await onSubmitWish(clean);
    setSubmittingWish(false);
    if (res.error) {
      setWishError(res.error);
      return;
    }
    setWishSubmitted(true);
    onBlowCandles();
  };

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
                onClick={() => blowCandle(idx)}
                disabled={!lit}
                aria-label={lit ? `Blow out candle ${idx + 1}` : `Candle ${idx + 1} blown out`}
                className={`group flex flex-col items-center focus-visible:outline-2 focus-visible:outline-white ${
                  lit ? 'cursor-pointer' : 'cursor-default'
                }`}
              >
                <div className="relative mb-1 flex h-8 w-6 items-end justify-center">
                  {lit ? (
                    <>
                      <span
                        className="absolute -inset-2 rounded-full bg-amber-400/35 blur-md"
                        aria-hidden="true"
                      />
                      <span
                        className={`relative block h-6 w-3.5 rounded-full bg-gradient-to-t from-orange-500 via-amber-300 to-yellow-100 shadow-[0_0_14px_rgba(251,191,36,0.9)] transition-transform group-hover:scale-110 ${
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

        {/* Step 1: Candles still lit -> Tap candles prompt */}
        {!allCandlesOut && (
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

        {/* Step 2: All candles blown out -> Make a Wish input bar */}
        {allCandlesOut && !wishSubmitted && (
          <form
            onSubmit={(e) => void handleWishSubmit(e)}
            className="animate-fade-in-up w-full max-w-lg border border-white/20 bg-black/45 p-5 text-left shadow-2xl backdrop-blur-md"
            style={{ borderRadius: theme.borderRadius }}
          >
            <div className="mb-3 flex items-center gap-2">
              <Sparkles
                className="animate-star-twinkle h-4 w-4 shrink-0"
                style={{ color: theme.accentColor }}
              />
              <label
                htmlFor="birthday-wish-input"
                className="text-sm font-semibold tracking-wide text-white"
              >
                Make a Wish
              </label>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
              <input
                id="birthday-wish-input"
                type="text"
                value={wishText}
                onChange={(e) => setWishText(e.target.value)}
                placeholder="Write your birthday wish here..."
                maxLength={2000}
                autoFocus
                className="min-h-[46px] flex-1 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-white/55 focus:border-white/50 focus:outline-none"
              />
              <button
                type="submit"
                disabled={submittingWish || wishText.trim().length === 0}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:scale-[1.02] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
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
                <Send className="h-4 w-4" />
                <span>{submittingWish ? 'Sending...' : 'Send Wish'}</span>
              </button>
            </div>

            {wishError && (
              <p className="mt-2.5 text-xs text-rose-300">{wishError}</p>
            )}
          </form>
        )}

        {/* Step 3: Wish submitted -> Celestial stars animation + Read My Letter button */}
        {wishSubmitted && (
          <div className="flex flex-col items-center">
            <div
              key="wish-granted-banner"
              className="animate-wish-reveal relative mb-7 inline-flex items-center gap-3 border px-5 py-3 shadow-lg backdrop-blur-md"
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

            <button
              type="button"
              onClick={onNext}
              className="animate-fade-in-up inline-flex min-h-[48px] items-center gap-2 px-8 py-3 text-sm font-semibold text-white shadow-xl transition hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0"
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
        )}
      </div>
    </section>
  );
};
