import React, { useEffect, useState } from 'react';
import { ArrowRight, Feather, Mail, MailOpen } from 'lucide-react';
import { SiteSection, ThemeConfig } from '../../types/builder';

interface StageLoveLetterProps {
  section: SiteSection;
  theme: ThemeConfig;
  nickname: string;
  onNext: () => void;
}

export const StageLoveLetter: React.FC<StageLoveLetterProps> = ({
  section,
  theme,
  nickname,
  onNext,
}) => {
  const [opened, setOpened] = useState(false);
  const bodyText = (section.config.letterBody || '').trim();
  const useTyping = Boolean(section.config.typingAnimation && bodyText.length > 0);
  const [visibleChars, setVisibleChars] = useState(0);

  useEffect(() => {
    if (!opened || !useTyping) {
      setVisibleChars(bodyText.length);
      return;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setVisibleChars(bodyText.length);
      return;
    }

    setVisibleChars(0);
    const timer = window.setInterval(() => {
      setVisibleChars((prev) => {
        if (prev >= bodyText.length) {
          clearInterval(timer);
          return prev;
        }
        return prev + 2;
      });
    }, 24);

    return () => clearInterval(timer);
  }, [opened, useTyping, bodyText]);

  const heading = section.config.letterHeading || `Dear ${nickname},`;
  const closing = section.config.letterClosing || 'With all my love,';
  const displayedBody = useTyping ? bodyText.slice(0, visibleChars) : bodyText;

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
      <div className="relative z-20 mx-auto flex w-full max-w-2xl flex-col items-center">
        {!opened ? (
          <div className="animate-fade-in-up flex flex-col items-center text-center">
            <p
              className="mb-3 text-xs font-medium tracking-[0.2em] uppercase opacity-80"
              style={{ color: theme.accentColor }}
            >
              Personal Note
            </p>
            <h2
              className="mb-3 text-3xl font-semibold sm:text-5xl"
              style={{ fontFamily: `"${theme.fontFamily}", serif` }}
            >
              {section.title}
            </h2>
            <p className="mb-10 max-w-md text-sm opacity-85 sm:text-base">{section.subtitle}</p>

            {/* Sealed Envelope Card */}
            <button
              type="button"
              onClick={() => setOpened(true)}
              aria-label="Open love letter envelope"
              className="group relative flex h-56 w-full max-w-sm flex-col items-center justify-center overflow-hidden border border-amber-200/30 bg-[#f7efe4] p-6 text-[#3b2723] shadow-2xl transition duration-300 hover:-translate-y-1 hover:shadow-rose-950/40 sm:h-64"
              style={{ borderRadius: theme.borderRadius }}
            >
              {/* Envelope flap lines */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-28 border-b border-amber-900/15 bg-[#efe3d3]"
                style={{ clipPath: 'polygon(0 0, 50% 100%, 100% 0)' }}
              />
              <div
                className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full shadow-md transition duration-300 group-hover:scale-110"
                style={{ backgroundColor: theme.primaryColor, color: '#ffffff' }}
              >
                <Mail className="h-6 w-6" />
              </div>
              <span className="relative z-10 mt-5 text-sm font-medium tracking-wide text-[#4a302b]">
                Tap To Break Wax Seal
              </span>
            </button>
          </div>
        ) : (
          <div className="animate-fade-in-up w-full">
            <div
              className="relative border border-amber-900/15 bg-[#fbf6ee] p-7 text-[#2c1e1a] shadow-2xl sm:p-11"
              style={{ borderRadius: theme.borderRadius }}
            >
              <div className="mb-6 flex items-center justify-between border-b border-amber-900/10 pb-4">
                <span className="inline-flex items-center gap-2 text-xs font-medium tracking-wider uppercase text-amber-900/60">
                  <MailOpen className="h-4 w-4" />
                  <span>Personal Letter</span>
                </span>
                <Feather className="h-4 w-4 text-rose-700/60" />
              </div>

              <h3
                className="mb-5 text-2xl font-semibold sm:text-3xl"
                style={{ fontFamily: `"${theme.fontFamily}", serif` }}
              >
                {heading}
              </h3>

              {bodyText.length > 0 ? (
                <div className="min-h-[160px] whitespace-pre-wrap text-base leading-[1.85] text-[#3a2823] sm:text-[17px]">
                  {displayedBody}
                  {useTyping && visibleChars < bodyText.length && (
                    <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-rose-700 align-middle" />
                  )}
                </div>
              ) : (
                <div className="flex min-h-[180px] flex-col items-center justify-center rounded-xl border border-dashed border-amber-900/20 bg-amber-950/[0.03] px-6 py-10 text-center">
                  <Feather className="mb-3 h-6 w-6 text-amber-900/40" />
                  <p className="text-sm font-medium text-amber-950/75">
                    This stationery page is intentionally blank.
                  </p>
                  <p className="mt-1 max-w-sm text-xs text-amber-950/55">
                    Write your personal message anytime inside the Admin Dashboard under Content Management.
                  </p>
                </div>
              )}

              <p
                className="mt-8 text-lg font-medium italic text-[#4a302b]"
                style={{ fontFamily: `"${theme.fontFamily}", serif` }}
              >
                {closing}
              </p>
            </div>

            <div className="mt-8 flex justify-center">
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
                <span>{section.buttonText || 'Explore Our Memories'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
