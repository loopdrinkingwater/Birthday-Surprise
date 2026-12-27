import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Heart, RotateCcw, Sparkles } from 'lucide-react';
import { SiteSection, ThemeConfig } from '../../types/builder';

interface StageProposalProps {
  section: SiteSection;
  theme: ThemeConfig;
  nickname: string;
  hasNextStage?: boolean;
  onAcceptProposal: () => void;
  onNextStage?: () => void;
  onReplay: () => void;
}

const TEASE_MESSAGES = [
  'Nice try! That button is a little shy.',
  'Nope! Only the right answer works here.',
  'Missed again! You know the real answer.',
  'That No button refuses to be clicked!',
];

const CELEBRATION_HEARTS = [
  { left: '10%', delay: '0s', size: 22 },
  { left: '22%', delay: '0.35s', size: 16 },
  { left: '35%', delay: '0.15s', size: 26 },
  { left: '48%', delay: '0.55s', size: 18 },
  { left: '62%', delay: '0.25s', size: 24 },
  { left: '75%', delay: '0.45s', size: 16 },
  { left: '88%', delay: '0.1s', size: 22 },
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

export const StageProposal: React.FC<StageProposalProps> = ({
  section,
  theme,
  nickname,
  hasNextStage,
  onAcceptProposal,
  onNextStage,
  onReplay,
}) => {
  const [accepted, setAccepted] = useState(false);
  const [dodgeCount, setDodgeCount] = useState(0);
  const [noPos, setNoPos] = useState<{ x: number; y: number } | null>(null);

  const yesBtnRef = useRef<HTMLButtonElement | null>(null);
  const noBtnRef = useRef<HTMLButtonElement | null>(null);

  const dodgeNoButton = useCallback(
    (e?: React.SyntheticEvent) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      if (accepted || typeof window === 'undefined') return;

      const btnRect = noBtnRef.current?.getBoundingClientRect();
      const btnW = Math.max(btnRect?.width || 110, 100);
      const btnH = Math.max(btnRect?.height || 48, 46);
      const { minX, maxX, minY, maxY } = getSafeViewportBounds(btnW, btnH);

      const yesRect = yesBtnRef.current?.getBoundingClientRect();

      let chosenX = minX + Math.random() * Math.max(1, maxX - minX);
      let chosenY = minY + Math.random() * Math.max(1, maxY - minY);

      for (let attempt = 0; attempt < 30; attempt++) {
        const candidateX = minX + Math.random() * Math.max(1, maxX - minX);
        const candidateY = minY + Math.random() * Math.max(1, maxY - minY);

        const overlapsYes = yesRect
          ? candidateX < yesRect.right + 28 &&
            candidateX + btnW > yesRect.left - 28 &&
            candidateY < yesRect.bottom + 28 &&
            candidateY + btnH > yesRect.top - 28
          : false;

        const tooCloseToPrev = noPos
          ? Math.hypot(candidateX - noPos.x, candidateY - noPos.y) < 90
          : false;

        chosenX = candidateX;
        chosenY = candidateY;

        if (!overlapsYes && !tooCloseToPrev) {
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

  // Keep the runaway No button clamped inside the viewport on resize/rotation
  useEffect(() => {
    if (!noPos || accepted) return;
    const handleResize = () => {
      const btnRect = noBtnRef.current?.getBoundingClientRect();
      const btnW = Math.max(btnRect?.width || 110, 100);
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

  const handleAccept = () => {
    if (accepted) return;
    setAccepted(true);
    setNoPos(null);
    onAcceptProposal();
  };

  const yesScale = Math.min(1 + dodgeCount * 0.04, 1.24);
  const buttonBorderRadius =
    theme.buttonStyle === 'pill'
      ? '9999px'
      : theme.buttonStyle === 'sharp'
      ? '4px'
      : theme.borderRadius;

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

      {/* Keep outer wrapper free of CSS transform so fixed positioning is never clipped */}
      <div className="relative z-20 mx-auto flex w-full max-w-2xl flex-col items-center text-center">
        <div
          className="animate-glow-pulse mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-white/25 shadow-2xl"
          style={{ backgroundColor: `${theme.primaryColor}38`, color: theme.primaryColor }}
        >
          {accepted ? (
            <Sparkles className="h-8 w-8" style={{ color: theme.accentColor }} />
          ) : (
            <Heart className="h-8 w-8 fill-current" />
          )}
        </div>

        <h2
          className="animate-fade-in-up mb-4 font-semibold leading-tight"
          style={{
            fontFamily: `"${theme.fontFamily}", serif`,
            fontSize: 'clamp(2.3rem, 5.5vw, 4rem)',
          }}
        >
          {section.title || 'Will You Marry Me?'}
        </h2>

        {!accepted ? (
          <>
            <p className="animate-fade-in-up mb-10 max-w-xl text-base leading-relaxed opacity-90 sm:text-lg">
              {section.subtitle ||
                `Every moment with you feels like home, ${nickname}. Will you be mine forever?`}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5">
              <button
                ref={yesBtnRef}
                type="button"
                onClick={handleAccept}
                className="inline-flex min-h-[52px] items-center gap-2.5 px-9 py-3.5 text-base font-semibold text-white shadow-2xl transition-transform duration-200 hover:brightness-110 active:scale-95 whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: theme.primaryColor,
                  borderRadius: buttonBorderRadius,
                  transform: `scale(${yesScale})`,
                }}
              >
                <Heart className="h-4 w-4 fill-current" />
                <span>{section.config.proposalYesText || 'Yes, Forever!'}</span>
              </button>

              {!noPos && (
                <button
                  {...noButtonProps}
                  className="inline-flex min-h-[48px] select-none items-center justify-center border border-white/25 bg-white/10 px-7 py-3 text-sm font-medium text-white/90 shadow-lg backdrop-blur-md transition-all duration-200 ease-out whitespace-nowrap shrink-0"
                  style={{ borderRadius: buttonBorderRadius }}
                >
                  {section.config.proposalNoText || 'No'}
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
          </>
        ) : (
          <div className="animate-proposal-pop mt-2 flex w-full flex-col items-center">
            <div
              className="w-full max-w-lg border border-white/25 bg-white/12 p-7 shadow-2xl backdrop-blur-xl sm:p-9"
              style={{ borderRadius: theme.borderRadius }}
            >
              <div className="mb-3 flex items-center justify-center gap-2">
                <Sparkles className="h-5 w-5 animate-star-twinkle" style={{ color: theme.accentColor }} />
                <Heart className="h-6 w-6 fill-current" style={{ color: theme.primaryColor }} />
                <Sparkles className="h-5 w-5 animate-star-twinkle" style={{ color: theme.accentColor }} />
              </div>

              <h3
                className="mb-3 text-3xl font-semibold sm:text-4xl"
                style={{ fontFamily: `"${theme.fontFamily}", serif`, color: theme.accentColor }}
              >
                {section.config.proposalAcceptedTitle || 'Forever Starts Now!'}
              </h3>

              <p className="text-sm leading-relaxed opacity-95 sm:text-base">
                {section.config.proposalAcceptedMessage ||
                  `Thank you for saying yes, ${nickname}. Every heartbeat, every dream, and every tomorrow belongs to us.`}
              </p>
            </div>

            {hasNextStage && onNextStage ? (
              <button
                type="button"
                onClick={onNextStage}
                className="mt-8 inline-flex min-h-[46px] items-center gap-2 border border-white/25 bg-white/15 px-7 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/25 whitespace-nowrap shrink-0"
                style={{ borderRadius: buttonBorderRadius }}
              >
                <span>
                  {!section.buttonText || section.buttonText.toLowerCase().includes('replay')
                    ? 'One Honest Word'
                    : section.buttonText}
                </span>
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
          {section.config.proposalNoText || 'No'}
        </button>
      )}
    </section>
  );
};
