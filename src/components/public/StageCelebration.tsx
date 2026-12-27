import React, { useEffect, useState } from 'react';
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

const TOP_TIER_DRIPS = [
  { left: '6%', height: 18, width: 14 },
  { left: '19%', height: 28, width: 13 },
  { left: '34%', height: 15, width: 15 },
  { left: '49%', height: 30, width: 14 },
  { left: '66%', height: 20, width: 13 },
  { left: '81%', height: 25, width: 14 },
];

const BOTTOM_TIER_DRIPS = [
  { left: '5%', height: 22, width: 16 },
  { left: '17%', height: 34, width: 15 },
  { left: '30%', height: 18, width: 16 },
  { left: '44%', height: 36, width: 15 },
  { left: '59%', height: 24, width: 16 },
  { left: '73%', height: 32, width: 15 },
  { left: '86%', height: 20, width: 15 },
];

const SPRINKLES = [
  { left: '14%', top: '34%', color: '#fde68a', rot: '-22deg' },
  { left: '26%', top: '58%', color: '#fb7185', rot: '18deg' },
  { left: '41%', top: '40%', color: '#93c5fd', rot: '-35deg' },
  { left: '57%', top: '62%', color: '#f9a8d4', rot: '26deg' },
  { left: '71%', top: '36%', color: '#fde68a', rot: '-14deg' },
  { left: '84%', top: '54%', color: '#6ee7b7', rot: '32deg' },
];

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
  const [buildStep, setBuildStep] = useState<number>(() => (cakeAnimationEnabled ? 0 : 6));
  const [wishText, setWishText] = useState('');
  const [submittingWish, setSubmittingWish] = useState(false);
  const [wishError, setWishError] = useState('');
  const [wishSubmitted, setWishSubmitted] = useState(false);

  // Choreograph step-by-step cake assembly from stand -> tiers -> icing -> garnish -> candles -> flames
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!cakeAnimationEnabled || prefersReduced) {
      setBuildStep(6);
      return;
    }

    setBuildStep(0);
    const timers = [
      window.setTimeout(() => setBuildStep(1), 140), // Cake stand & plate
      window.setTimeout(() => setBuildStep(2), 620), // Bottom tier + icing drip
      window.setTimeout(() => setBuildStep(3), 1200), // Top tier + chocolate/cream drip
      window.setTimeout(() => setBuildStep(4), 1780), // Cream piping, berries & sprinkles
      window.setTimeout(() => setBuildStep(5), 2200), // Candles drop in
      window.setTimeout(() => setBuildStep(6), 2780), // Flames ignite
    ];

    return () => {
      timers.forEach((t) => clearTimeout(t));
    };
  }, [cakeAnimationEnabled]);

  const cakeReady = buildStep >= 6;

  const blowCandle = (index: number) => {
    if (!cakeReady || !candlesLit[index] || wishSubmitted) return;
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

  const hasAnyLitFlame = buildStep >= 6 && candlesLit.some(Boolean);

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

        <p className="mb-8 max-w-xl text-base opacity-90 sm:text-xl">{section.subtitle}</p>

        {/* Realistic Multi-Stage Animated Birthday Cake */}
        <div
          className="relative mb-8 flex min-h-[290px] w-full max-w-sm flex-col items-center justify-end sm:min-h-[310px]"
          aria-live="polite"
        >
          {/* Ambient warm candlelight glow across upper cake once ignited */}
          {hasAnyLitFlame && (
            <div
              className="pointer-events-none absolute top-4 h-36 w-64 rounded-full bg-amber-400/20 blur-3xl transition-opacity duration-700"
              aria-hidden="true"
            />
          )}

          {/* Step 5 & 6: Candles + Igniting Flames */}
          <div className="relative z-30 -mb-1 flex items-end justify-center gap-4 sm:gap-5">
            {candlesLit.map((lit, idx) => {
              const showCandle = buildStep >= 5;
              const showFlame = buildStep >= 6;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => blowCandle(idx)}
                  disabled={!cakeReady || !lit}
                  aria-label={lit ? `Blow out candle ${idx + 1}` : `Candle ${idx + 1} blown out`}
                  style={{
                    visibility: showCandle ? 'visible' : 'hidden',
                    animationDelay: showCandle ? `${idx * 85}ms` : undefined,
                  }}
                  className={`group flex flex-col items-center focus-visible:outline-2 focus-visible:outline-white ${
                    showCandle ? 'animate-candle-place' : ''
                  } ${cakeReady && lit ? 'cursor-pointer' : 'cursor-default'}`}
                >
                  {/* Flame / Smoke Wisp area */}
                  <div className="relative mb-0.5 flex h-9 w-6 items-end justify-center">
                    {showFlame && lit ? (
                      <div
                        className="animate-flame-ignite relative flex items-end justify-center"
                        style={{ animationDelay: `${idx * 70}ms` }}
                      >
                        <span
                          className="absolute -inset-2.5 rounded-full bg-amber-400/40 blur-md"
                          aria-hidden="true"
                        />
                        <span
                          className={`relative block h-6 w-3.5 bg-gradient-to-t from-orange-500 via-amber-300 to-yellow-100 shadow-[0_0_16px_rgba(251,191,36,0.95)] transition-transform group-hover:scale-115 ${
                            cakeAnimationEnabled ? 'animate-candle-flicker' : ''
                          }`}
                          style={{ borderRadius: '50% 50% 50% 50% / 68% 68% 32% 32%' }}
                        >
                          <span
                            className="absolute bottom-1 left-1/2 h-2.5 w-1.5 -translate-x-1/2 rounded-full bg-white/90"
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                    ) : !lit ? (
                      <div className="relative flex flex-col items-center">
                        <span
                          className="animate-smoke-wisp mb-0.5 h-3 w-2 rounded-full bg-white/45 blur-[1.5px]"
                          aria-hidden="true"
                        />
                        <span className="h-2.5 w-0.5 rounded-full bg-neutral-400/80" />
                      </div>
                    ) : (
                      <span className="h-2 w-0.5 rounded-full bg-amber-200/70" />
                    )}
                  </div>

                  {/* Striped Wax Candle Body + Holder */}
                  <div
                    className="relative h-11 w-3 overflow-hidden rounded-t-sm border border-white/25 shadow-md"
                    style={{
                      background: `repeating-linear-gradient(-35deg, #fff1f2 0px, #fff1f2 4px, ${theme.primaryColor} 4px, ${theme.primaryColor} 8px)`,
                    }}
                  >
                    <span className="absolute inset-y-0 left-0 w-1 bg-white/30" />
                  </div>
                  <div className="h-1.5 w-4 rounded-b-sm bg-amber-200/90 shadow-sm" />
                </button>
              );
            })}
          </div>

          {/* Step 3 & 4: Upper Cake Tier + Realistic Cream Frosting + Dripping Ganache + Berries */}
          <div
            className={`relative z-20 -mb-2 ${buildStep >= 3 ? 'animate-cake-tier' : 'opacity-0 pointer-events-none'}`}
          >
            {/* Cream Rosette Crown + Cherries/Pearls (Step 4) */}
            {buildStep >= 4 && (
              <div className="relative z-20 -mb-2 flex items-end justify-center gap-3 px-4">
                {[0, 1, 2, 3, 4].map((d) => (
                  <div
                    key={d}
                    className="animate-cake-garnish relative flex flex-col items-center"
                    style={{ animationDelay: `${d * 65}ms` }}
                  >
                    {d % 2 === 1 && (
                      <span
                        className="-mb-1.5 h-3 w-3 rounded-full border border-white/30 shadow-sm"
                        style={{
                          background:
                            'radial-gradient(circle at 30% 30%, #fda4af, #be123c 70%, #881337 100%)',
                        }}
                      />
                    )}
                    <span
                      className="h-3.5 w-4 rounded-full shadow-sm"
                      style={{
                        background:
                          'radial-gradient(circle at 35% 30%, #ffffff, #ffe4e6 75%, #fecdd3 100%)',
                      }}
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Upper Sponge + 3D Curved Cylindrical Shading */}
            <div
              className="relative h-18 w-48 overflow-hidden rounded-t-[20px] rounded-b-md border border-white/20 shadow-[0_12px_25px_rgba(0,0,0,0.45)] sm:w-56"
              style={{
                background:
                  'linear-gradient(90deg, #fbcfe8 0%, #fff1f2 24%, #fce7f3 55%, #f472b6 88%, #db2777 100%)',
              }}
            >
              {/* Sponge inner cream filling stripe */}
              <div className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 bg-white/75 shadow-inner" />

              {/* Glossy Drip Frosting Cap */}
              <div
                className="animate-cake-drip relative h-5 w-full rounded-t-[20px] shadow-sm"
                style={{
                  background: `linear-gradient(180deg, #fff8f8 0%, #ffe4e6 60%, ${theme.accentColor}33 100%)`,
                }}
              >
                {TOP_TIER_DRIPS.map((drip, i) => (
                  <span
                    key={i}
                    className="animate-cake-drip absolute top-3.5 rounded-b-full shadow-sm"
                    style={{
                      left: drip.left,
                      width: `${drip.width}px`,
                      height: `${drip.height}px`,
                      animationDelay: `${120 + i * 50}ms`,
                      background: 'linear-gradient(180deg, #ffe4e6 0%, #fecdd3 65%, #fda4af 100%)',
                    }}
                  />
                ))}
              </div>

              {/* Festive Sprinkles (Step 4) */}
              {buildStep >= 4 &&
                SPRINKLES.map((sp, i) => (
                  <span
                    key={i}
                    className="animate-cake-garnish absolute h-1 w-2.5 rounded-full shadow-sm"
                    style={{
                      left: sp.left,
                      top: sp.top,
                      backgroundColor: sp.color,
                      transform: `rotate(${sp.rot})`,
                      animationDelay: `${i * 45}ms`,
                    }}
                  />
                ))}

              {/* Subtle curved glass highlight */}
              <div className="pointer-events-none absolute inset-y-0 left-3 w-7 bg-gradient-to-r from-white/25 to-transparent" />
            </div>

            {/* Scalloped Buttercream Trim along Top Tier Bottom */}
            {buildStep >= 4 && (
              <div className="relative z-20 -mt-1.5 flex justify-center gap-0.5">
                {Array.from({ length: 11 }).map((_, idx) => (
                  <span
                    key={idx}
                    className="animate-cake-garnish h-2.5 w-4 rounded-full bg-rose-50 shadow-sm"
                    style={{ animationDelay: `${idx * 25}ms` }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Step 2: Bottom Sponge Tier + Rich Berry/Chocolate Ganache Drips */}
          <div
            className={`relative z-10 ${buildStep >= 2 ? 'animate-cake-tier' : 'opacity-0 pointer-events-none'}`}
          >
            <div
              className="relative h-22 w-64 overflow-hidden rounded-t-2xl rounded-b-xl border border-white/15 shadow-[0_18px_36px_rgba(0,0,0,0.55)] sm:w-76"
              style={{
                background: `linear-gradient(90deg, ${theme.secondaryColor} 0%, ${theme.primaryColor} 32%, #fb7185 55%, ${theme.primaryColor} 82%, #7f1d1d 100%)`,
              }}
            >
              {/* Middle Vanilla Cream Filling Layer */}
              <div className="absolute inset-x-0 top-[54%] h-2.5 -translate-y-1/2 bg-gradient-to-b from-rose-50 to-rose-200/90 shadow-inner" />

              {/* Rich Dark Chocolate / Berry Ganache Top + Drips */}
              <div
                className="animate-cake-drip relative h-5 w-full rounded-t-2xl"
                style={{
                  background: 'linear-gradient(180deg, #4c1d2e 0%, #3b0f1f 100%)',
                }}
              >
                {BOTTOM_TIER_DRIPS.map((drip, i) => (
                  <span
                    key={i}
                    className="animate-cake-drip absolute top-3.5 rounded-b-full shadow-md"
                    style={{
                      left: drip.left,
                      width: `${drip.width}px`,
                      height: `${drip.height}px`,
                      animationDelay: `${160 + i * 45}ms`,
                      background: 'linear-gradient(180deg, #3b0f1f 0%, #581c33 85%, #6b213d 100%)',
                    }}
                  />
                ))}
              </div>

              {/* Golden Sugar Pearls along Middle Cream Band (Step 4) */}
              {buildStep >= 4 && (
                <div className="absolute inset-x-4 top-[54%] flex -translate-y-1/2 justify-between">
                  {Array.from({ length: 12 }).map((_, idx) => (
                    <span
                      key={idx}
                      className="animate-cake-garnish h-1.5 w-1.5 rounded-full shadow"
                      style={{
                        backgroundColor: theme.accentColor,
                        animationDelay: `${idx * 25}ms`,
                      }}
                    />
                  ))}
                </div>
              )}

              {/* 3D Cylindrical Left Specular Highlight */}
              <div className="pointer-events-none absolute inset-y-0 left-5 w-10 bg-gradient-to-r from-white/18 to-transparent" />
            </div>

            {/* Scalloped Base Border */}
            {buildStep >= 4 && (
              <div className="relative z-20 -mt-1.5 flex justify-center gap-0.5">
                {Array.from({ length: 14 }).map((_, idx) => (
                  <span
                    key={idx}
                    className="animate-cake-garnish h-3 w-4 rounded-full bg-gradient-to-b from-white to-rose-100 shadow"
                    style={{ animationDelay: `${idx * 20}ms` }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Step 1: Porcelain & Champagne-Gold Pedestal Cake Stand */}
          <div
            className={`relative z-0 -mt-1 flex flex-col items-center ${
              buildStep >= 1 ? 'animate-cake-stand' : 'opacity-0 pointer-events-none'
            }`}
          >
            {/* Plate Surface + Gold Rim */}
            <div className="h-3.5 w-76 rounded-full border border-amber-200/55 bg-gradient-to-b from-white/95 via-rose-50/85 to-slate-300/80 shadow-[0_6px_18px_rgba(0,0,0,0.45)] sm:w-88" />
            {/* Pedestal Stem & Foot */}
            <div className="h-4 w-16 bg-gradient-to-r from-amber-200/60 via-white/85 to-amber-300/60 shadow-inner" />
            <div className="h-2.5 w-32 rounded-full border border-amber-200/40 bg-gradient-to-b from-white/80 to-slate-400/75 shadow-lg" />
          </div>
        </div>

        {/* Step 1: Candles still lit -> Tap candles prompt (appears right after cake finishes assembling) */}
        {cakeReady && !allCandlesOut && (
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

        {/* Step 2: All candles blown out -> Make a Wish input bar with subtle rotating neon border */}
        {allCandlesOut && !wishSubmitted && (
          <div className="animate-fade-in-up relative w-full max-w-lg">
            {/* Soft, restrained traveling neon glow behind the border */}
            <div
              className="pointer-events-none absolute -inset-[2px] flex items-center justify-center overflow-hidden opacity-35 blur-[6px]"
              style={{ borderRadius: theme.borderRadius }}
              aria-hidden="true"
            >
              <div
                className="h-[760px] w-[760px] shrink-0 animate-wish-border-spin"
                style={{
                  background: `conic-gradient(from 0deg, transparent 0deg, transparent 255deg, ${theme.primaryColor}88 295deg, ${theme.accentColor}cc 326deg, ${theme.primaryColor}88 350deg, transparent 360deg)`,
                }}
              />
            </div>

            {/* Crisp 1.5px rotating neon light track around all four edges */}
            <div
              className="relative overflow-hidden p-[1.5px] shadow-2xl"
              style={{ borderRadius: theme.borderRadius }}
            >
              <div
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
                aria-hidden="true"
              >
                <div
                  className="h-[760px] w-[760px] shrink-0 animate-wish-border-spin"
                  style={{
                    background: `conic-gradient(from 0deg, rgba(255,255,255,0.14) 0deg, rgba(255,255,255,0.14) 255deg, ${theme.primaryColor}99 295deg, ${theme.accentColor}d9 326deg, ${theme.primaryColor}99 350deg, rgba(255,255,255,0.14) 360deg)`,
                  }}
                />
              </div>

              <form
                onSubmit={(e) => void handleWishSubmit(e)}
                className="relative z-10 w-full bg-[#150a13]/90 p-5 text-left backdrop-blur-xl"
                style={{ borderRadius: `calc(${theme.borderRadius} - 1.5px)` }}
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
            </div>
          </div>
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
