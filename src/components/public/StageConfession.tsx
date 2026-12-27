import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Heart, RotateCcw, Sparkles } from 'lucide-react';
import { SiteSection, ThemeConfig } from '../../types/builder';

interface StageConfessionProps {
  section: SiteSection;
  theme: ThemeConfig;
  nickname: string;
  hasNextStage?: boolean;
  onAcceptConfession: () => void;
  onNextStage?: () => void;
  onReplay: () => void;
}

const TEASE_MESSAGES = [
  'Na manle hobe? Amar mon to tomar kachei!',
  'Ei ovvas chara ami sudhu tomakei chai, Pakhi...',
  'Please, eto rag koro na! Amar bhalobasa kintu sotti.',
  'Ei button-tao jane tumi amake mene nibe!',
];

const CELEBRATION_HEARTS = [
  { left: '12%', delay: '0s', size: 20 },
  { left: '25%', delay: '0.3s', size: 16 },
  { left: '39%', delay: '0.15s', size: 24 },
  { left: '53%', delay: '0.45s', size: 18 },
  { left: '68%', delay: '0.2s', size: 22 },
  { left: '82%', delay: '0.4s', size: 16 },
];

function getSafeViewportBounds(btnW: number, btnH: number) {
  const vw = document.documentElement.clientWidth || window.innerWidth;
  const vh = document.documentElement.clientHeight || window.innerHeight;
  const padX = 20;
  const minY = 80;
  const padBottom = 32;
  const minX = padX;
  const maxX = Math.max(minX, vw - btnW - padX);
  const maxY = Math.max(minY, vh - btnH - padBottom);
  return { minX, maxX, minY, maxY };
}

export const StageConfession: React.FC<StageConfessionProps> = ({
  section,
  theme,
  nickname,
  hasNextStage,
  onAcceptConfession,
  onNextStage,
  onReplay,
}) => {
  const [accepted, setAccepted] = useState(false);
  const [dodgeCount, setDodgeCount] = useState(0);
  const [noPos, setNoPos] = useState<{ x: number; y: number } | null>(null);

  const acceptBtnRef = useRef<HTMLButtonElement | null>(null);
  const noBtnRef = useRef<HTMLButtonElement | null>(null);

  const dodgeNoButton = useCallback(
    (e?: React.SyntheticEvent) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      if (accepted || typeof window === 'undefined') return;

      const btnRect = noBtnRef.current?.getBoundingClientRect();
      const btnW = Math.max(btnRect?.width || 130, 120);
      const btnH = Math.max(btnRect?.height || 48, 46);
      const { minX, maxX, minY, maxY } = getSafeViewportBounds(btnW, btnH);

      const acceptRect = acceptBtnRef.current?.getBoundingClientRect();

      let chosenX = minX + Math.random() * Math.max(1, maxX - minX);
      let chosenY = minY + Math.random() * Math.max(1, maxY - minY);

      for (let attempt = 0; attempt < 30; attempt++) {
        const candidateX = minX + Math.random() * Math.max(1, maxX - minX);
        const candidateY = minY + Math.random() * Math.max(1, maxY - minY);

        const overlapsAccept = acceptRect
          ? candidateX < acceptRect.right + 28 &&
            candidateX + btnW > acceptRect.left - 28 &&
            candidateY < acceptRect.bottom + 28 &&
            candidateY + btnH > acceptRect.top - 28
          : false;

        const tooCloseToPrev = noPos
          ? Math.hypot(candidateX - noPos.x, candidateY - noPos.y) < 90
          : false;

        chosenX = candidateX;
        chosenY = candidateY;

        if (!overlapsAccept && !tooCloseToPrev) {
          break;
        }
      }

      const clampedX = Math.round(Math.min(maxX, Math.max(minX, chosenX)));
      const clampedY = Math.round(Math.min(maxY, Math.max(minY, chosenY)));

      setNoPos({ x: clampedX, y: clampedY });
      setDodgeCount((c) => c + 1);
    },
    [accepted, noPos]
  );

  // Keep the runaway button clamped inside the viewport on resize/rotation
  useEffect(() => {
    if (!noPos || accepted) return;
    const handleResize = () => {
      const btnRect = noBtnRef.current?.getBoundingClientRect();
      const btnW = Math.max(btnRect?.width || 130, 120);
      const btnH = Math.max(btnRect?.height || 48, 46);
      const { minX, maxX, minY, maxY } = getSafeViewportBounds(btnW, btnH);
      setNoPos((prev) =>
        prev
          ? {
              x: Math.round(Math.min(maxX, Math.max(minX, prev.x))),
              y: Math.round(Math.min(maxY, Math.max(minY, prev.y))),
            }
          : null
      );
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [noPos, accepted]);

  const acceptScale = Math.min(1 + dodgeCount * 0.04, 1.24);
  const buttonBorderRadius =
    theme.buttonStyle === 'pill'
      ? '9999px'
      : theme.buttonStyle === 'sharp'
      ? '4px'
      : theme.borderRadius;

  const defaultBody = `${nickname}, I am not a perfect man. I have one stubborn bad habit — smoking cigarettes — that I haven't been able to leave behind, and honestly, it may never completely go away. I know you deserve the very best, yet I never want to hide a single flaw or secret from you. With all my imperfections, my whole heart belongs only to you.`;

  const bodyText = (section.config.bodyContent || '').trim() || defaultBody;

  const handleAccept = () => {
    if (accepted) return;
    setAccepted(true);
    setNoPos(null);
    onAcceptConfession();
  };

  const noButtonProps = {
    ref: noBtnRef,
    type: 'button' as const,
    tabIndex: -1,
    'aria-disabled': true,
    onMouseEnter: dodgeNoButton,
    onMouseOver: dodgeNoButton,
    onPointerEnter: dodgeNoButton,
    onPointerDown: dodgeNoButton,
    onTouchStart: dodgeNoButton,
    onFocus: dodgeNoButton,
    onClick: dodgeNoButton,
  };

  return (
    <section
      className="relative flex min-h-screen w-full items-center justify-center overflow-hidden px-5 py-20 sm:px-8"
      style={{
        backgroundColor:
          section.backgroundType === 'solid' && section.backgroundValue
            ? section.backgroundValue
            : undefined,
        color: theme.textColor,
      }}
    >
      {accepted && (
        <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden" aria-hidden="true">
          {CELEBRATION_HEARTS.map((h, i) => (
            <Heart
              key={i}
              className="animate-proposal-heart absolute bottom-12 fill-current"
              style={{
                left: h.left,
                width: `${h.size}px`,
                height: `${h.size}px`,
                color: i % 2 === 0 ? theme.primaryColor : theme.accentColor,
                animationDelay: h.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Keep outer wrapper free of CSS transform so fixed positioning stays relative to viewport */}
      <div className="relative z-20 mx-auto flex w-full max-w-2xl flex-col items-center text-center">
        <div
          className="animate-glow-pulse mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-white/25 shadow-2xl"
          style={{ backgroundColor: `${theme.primaryColor}33`, color: theme.accentColor }}
        >
          {accepted ? (
            <Heart className="h-8 w-8 fill-current" style={{ color: theme.primaryColor }} />
          ) : (
            <Sparkles className="h-7 w-7" />
          )}
        </div>

        <h2
          className="animate-fade-in-up mb-3 font-semibold leading-tight"
          style={{
            fontFamily: `"${theme.fontFamily}", serif`,
            fontSize: 'clamp(2.1rem, 5vw, 3.6rem)',
          }}
        >
          {section.title || 'One Last Honest Truth'}
        </h2>

        {section.subtitle && (
          <p className="animate-fade-in-up mb-8 max-w-xl text-sm italic leading-relaxed opacity-85 sm:text-base">
            {section.subtitle}
          </p>
        )}

        {!accepted ? (
          <div className="flex w-full flex-col items-center">
            <div
              className="animate-fade-in-up w-full max-w-xl border border-white/20 bg-black/50 p-6 text-left shadow-2xl backdrop-blur-xl sm:p-8"
              style={{ borderRadius: theme.borderRadius }}
            >
              <p className="whitespace-pre-line text-sm leading-relaxed text-white/95 sm:text-base">
                {bodyText}
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 sm:gap-5">
              <button
                ref={acceptBtnRef}
                type="button"
                onClick={handleAccept}
                className="inline-flex min-h-[52px] items-center justify-center gap-2.5 px-8 py-3.5 text-sm font-semibold text-white shadow-2xl transition-transform duration-200 hover:brightness-110 active:scale-95 sm:text-base whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: theme.primaryColor,
                  borderRadius: buttonBorderRadius,
                  transform: `scale(${acceptScale})`,
                }}
              >
                <Heart className="h-4 w-4 fill-current" />
                <span>{section.config.confessionAcceptText || 'Ok, Mene Nilam ❤️'}</span>
              </button>

              {!noPos && (
                <button
                  {...noButtonProps}
                  className="inline-flex min-h-[48px] select-none items-center justify-center border border-white/25 bg-white/10 px-7 py-3 text-sm font-medium text-white/90 shadow-lg backdrop-blur-md transition-all duration-200 ease-out whitespace-nowrap shrink-0"
                  style={{ borderRadius: buttonBorderRadius }}
                >
                  {section.config.confessionNoText || 'Na Manbo Na'}
                </button>
              )}
            </div>

            {dodgeCount > 0 && (
              <div
                key={dodgeCount}
                className="animate-tease-pop mt-7 inline-flex items-center gap-2 rounded-full border bg-black/50 px-4 py-1.5 text-xs font-semibold italic tracking-wide backdrop-blur-md sm:text-sm"
                style={{
                  color: theme.accentColor,
                  borderColor: `${theme.accentColor}55`,
                }}
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0 animate-star-twinkle" />
                <span>{TEASE_MESSAGES[(dodgeCount - 1) % TEASE_MESSAGES.length]}</span>
              </div>
            )}
          </div>
        ) : (
          <div className="animate-proposal-pop mt-2 flex w-full flex-col items-center">
            <div
              className="w-full max-w-lg border border-white/25 bg-black/50 p-7 shadow-2xl backdrop-blur-xl sm:p-9"
              style={{ borderRadius: theme.borderRadius }}
            >
              <div className="mb-3 flex items-center justify-center gap-2">
                <Sparkles className="h-5 w-5 animate-star-twinkle" style={{ color: theme.accentColor }} />
                <Heart className="h-6 w-6 fill-current" style={{ color: theme.primaryColor }} />
                <Sparkles className="h-5 w-5 animate-star-twinkle" style={{ color: theme.accentColor }} />
              </div>

              <h3
                className="mb-3 text-2xl font-semibold sm:text-3xl"
                style={{ fontFamily: `"${theme.fontFamily}", serif`, color: theme.accentColor }}
              >
                {section.config.confessionAcceptedTitle || 'You Are My Whole World'}
              </h3>

              <p className="text-sm leading-relaxed opacity-95 sm:text-base">
                {section.config.confessionAcceptedMessage ||
                  `Hearing that from you means everything to me, ${nickname}. Imperfect as I am, every beat of this heart belongs only to you, forever.`}
              </p>
            </div>

            {hasNextStage && onNextStage ? (
              <button
                type="button"
                onClick={onNextStage}
                className="mt-8 inline-flex min-h-[46px] items-center gap-2 border border-white/25 bg-white/15 px-7 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/25 whitespace-nowrap shrink-0"
                style={{ borderRadius: buttonBorderRadius }}
              >
                <span>{section.buttonText || 'Continue'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onReplay}
                className="mt-8 inline-flex min-h-[44px] items-center gap-2 border border-white/20 bg-white/10 px-6 py-2.5 text-sm font-medium text-white backdrop-blur-md transition hover:bg-white/20 whitespace-nowrap shrink-0"
                style={{ borderRadius: buttonBorderRadius }}
              >
                <RotateCcw className="h-4 w-4" />
                <span>{section.buttonText || 'Replay From Beginning'}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Rendered directly under <section> (no transformed ancestor) so fixed position stays strictly inside viewport */}
      {!accepted && noPos && (
        <button
          {...noButtonProps}
          className="fixed z-50 inline-flex min-h-[48px] select-none items-center justify-center border border-white/25 bg-white/15 px-7 py-3 text-sm font-medium text-white shadow-xl backdrop-blur-md transition-[left,top] duration-200 ease-out whitespace-nowrap shrink-0"
          style={{
            borderRadius: buttonBorderRadius,
            left: `${noPos.x}px`,
            top: `${noPos.y}px`,
          }}
        >
          {section.config.confessionNoText || 'Na Manbo Na'}
        </button>
      )}
    </section>
  );
};
