import React, { useState } from 'react';
import { ArrowRight, Gift } from 'lucide-react';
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
  const [opened, setOpened] = useState(false);

  const handleOpen = () => {
    if (opened) return;
    setOpened(true);
    onOpened();
  };

  const giftImg = section.config.giftImageUrl || '';
  const revealedHeading = section.config.revealedHeading || `For You, ${nickname}`;
  const revealedText =
    section.config.revealedText ||
    'Every moment with you deserves to be celebrated with light, warmth, and wonder.';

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
        {!opened ? (
          <div className="animate-fade-in-up flex flex-col items-center">
            <p
              className="mb-3 text-xs font-medium tracking-[0.2em] uppercase opacity-80"
              style={{ color: theme.accentColor }}
            >
              A Keepsake Awaits
            </p>
            <h2
              className="mb-3 text-3xl font-semibold sm:text-5xl"
              style={{ fontFamily: `"${theme.fontFamily}", serif` }}
            >
              {section.title}
            </h2>
            <p className="mb-10 max-w-md text-sm opacity-85 sm:text-base">{section.subtitle}</p>

            <button
              type="button"
              onClick={handleOpen}
              aria-label="Open birthday gift box"
              className="group relative flex flex-col items-center focus-visible:outline-2 focus-visible:outline-white"
            >
              <div
                className="animate-glow-pulse absolute -inset-6 rounded-full opacity-40 blur-2xl transition duration-500 group-hover:opacity-70"
                style={{ backgroundColor: theme.primaryColor }}
              />
              <div
                className="animate-gift-wiggle relative h-52 w-52 overflow-hidden border border-white/20 shadow-2xl transition duration-300 group-hover:scale-105 sm:h-64 sm:w-64"
                style={{ borderRadius: theme.borderRadius }}
              >
                {giftImg ? (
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
                )}
              </div>
              <span
                className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-2.5 text-sm font-medium text-white backdrop-blur-md transition group-hover:bg-white/20"
              >
                <Gift className="h-4 w-4" />
                <span>Tap To Open Gift</span>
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
