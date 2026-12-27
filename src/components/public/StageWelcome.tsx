import React from 'react';
import { ArrowRight } from 'lucide-react';
import { getResponsiveBackgroundImageStyle, parseFramedUrl } from '../../lib/imageFraming';
import { SiteSection, ThemeConfig } from '../../types/builder';

interface StageWelcomeProps {
  section: SiteSection;
  theme: ThemeConfig;
  nickname: string;
  onStart: () => void;
}

export const StageWelcome: React.FC<StageWelcomeProps> = ({
  section,
  theme,
  nickname,
  onStart,
}) => {
  const kicker = section.config.kicker || `For ${nickname}`;
  const parsedWelcomeImg = parseFramedUrl(section.backgroundImageUrl);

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
      {section.backgroundType === 'image' && parsedWelcomeImg.cleanUrl && (
        <>
          <img
            src={parsedWelcomeImg.cleanUrl}
            alt={section.title}
            referrerPolicy="no-referrer"
            className="bg-framed-img absolute inset-0 h-full w-full object-cover"
            style={getResponsiveBackgroundImageStyle({
              posX: section.styleConfig.bgPosX ?? parsedWelcomeImg.framing.posX,
              posY: section.styleConfig.bgPosY ?? parsedWelcomeImg.framing.posY,
              zoom: section.styleConfig.bgZoom ?? parsedWelcomeImg.framing.zoom,
              mobilePosX: section.styleConfig.bgMobilePosX ?? parsedWelcomeImg.framing.mobilePosX,
              mobilePosY: section.styleConfig.bgMobilePosY ?? parsedWelcomeImg.framing.mobilePosY,
              mobileZoom: section.styleConfig.bgMobileZoom ?? parsedWelcomeImg.framing.mobileZoom,
            })}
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

        <div className="flex items-center justify-center">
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
        </div>
      </div>
    </section>
  );
};
