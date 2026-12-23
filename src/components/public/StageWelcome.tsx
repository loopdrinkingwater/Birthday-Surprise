import React from 'react';
import { ArrowRight, Music, Volume2 } from 'lucide-react';
import { SiteSection, ThemeConfig } from '../../types/builder';

interface StageWelcomeProps {
  section: SiteSection;
  theme: ThemeConfig;
  nickname: string;
  musicEnabled: boolean;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  onStart: () => void;
}

export const StageWelcome: React.FC<StageWelcomeProps> = ({
  section,
  theme,
  nickname,
  musicEnabled,
  isMusicPlaying,
  onToggleMusic,
  onStart,
}) => {
  const kicker = section.config.kicker || `For ${nickname}`;
  const showMusicPrompt = section.config.showMusicPrompt !== false && musicEnabled;

  return (
    <section
      className="relative flex min-h-screen w-full items-center justify-center overflow-hidden px-5 py-20 sm:px-8"
      style={{
        backgroundColor:
          section.backgroundType === 'solid' && section.backgroundValue
            ? section.backgroundValue
            : undefined,
      }}
    >
      {section.backgroundType === 'image' && section.backgroundImageUrl && (
        <>
          <img
            src={section.backgroundImageUrl}
            alt={section.title}
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/55 to-black/80"
            style={{ opacity: section.styleConfig.overlayOpacity ?? 0.88 }}
          />
        </>
      )}

      {section.backgroundType === 'video' && section.backgroundVideoUrl && (
        <>
          <video
            src={section.backgroundVideoUrl}
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            className="absolute inset-0 bg-black"
            style={{ opacity: section.styleConfig.overlayOpacity ?? 0.55 }}
          />
        </>
      )}

      <div className="relative z-20 mx-auto flex max-w-3xl flex-col items-center text-center animate-fade-in-up">
        <p
          className="mb-4 text-xs font-medium tracking-[0.22em] uppercase opacity-80 sm:text-sm"
          style={{ color: theme.accentColor }}
        >
          {kicker}
        </p>

        <h1
          className="mb-5 font-semibold leading-[1.12] tracking-tight"
          style={{
            fontFamily: `"${theme.fontFamily}", serif`,
            fontSize: 'clamp(2.25rem, 5.5vw, 4.25rem)',
            color: '#ffffff',
          }}
        >
          {section.title}
        </h1>

        <p
          className="mb-10 max-w-xl text-base leading-relaxed opacity-90 sm:text-xl"
          style={{ color: '#f8fafc' }}
        >
          {section.subtitle}
        </p>

        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <button
            type="button"
            onClick={onStart}
            className="inline-flex min-h-[48px] items-center justify-center gap-2.5 px-8 py-3.5 text-sm font-semibold text-white shadow-xl transition duration-200 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-base whitespace-nowrap shrink-0"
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
            <span>{section.buttonText || 'Begin The Surprise'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          {showMusicPrompt && (
            <button
              type="button"
              onClick={onToggleMusic}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 border border-white/25 bg-white/10 px-5 py-3 text-sm font-medium text-white backdrop-blur-md transition hover:bg-white/20 whitespace-nowrap shrink-0"
              style={{
                borderRadius:
                  theme.buttonStyle === 'pill'
                    ? '9999px'
                    : theme.buttonStyle === 'sharp'
                    ? '4px'
                    : theme.borderRadius,
              }}
            >
              {isMusicPlaying ? (
                <>
                  <Volume2 className="h-4 w-4 text-rose-300" />
                  <span>Music Playing</span>
                </>
              ) : (
                <>
                  <Music className="h-4 w-4" />
                  <span>Play Background Music</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
