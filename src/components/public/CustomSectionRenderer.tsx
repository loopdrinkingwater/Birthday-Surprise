import React from 'react';
import { ArrowRight } from 'lucide-react';
import { SiteSection, ThemeConfig } from '../../types/builder';

interface CustomSectionRendererProps {
  section: SiteSection;
  theme: ThemeConfig;
  onAction?: () => void;
}

export const CustomSectionRenderer: React.FC<CustomSectionRendererProps> = ({
  section,
  theme,
  onAction,
}) => {
  const heightClass =
    section.heightMode === 'screen'
      ? 'min-h-screen'
      : section.heightMode === 'compact'
      ? 'py-16'
      : 'py-24';

  const alignClass =
    section.styleConfig.textAlign === 'left'
      ? 'items-start text-left'
      : section.styleConfig.textAlign === 'right'
      ? 'items-end text-right'
      : 'items-center text-center';

  return (
    <section
      className={`relative flex w-full items-center justify-center px-5 sm:px-8 ${heightClass}`}
      style={{
        backgroundColor:
          section.backgroundType === 'solid' && section.backgroundValue
            ? section.backgroundValue
            : theme.backgroundColor,
        backgroundImage:
          section.backgroundType === 'gradient'
            ? `linear-gradient(160deg, ${theme.gradientFrom}, ${theme.gradientTo})`
            : undefined,
        color: section.styleConfig.customTextColor || theme.textColor,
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
          <div className="absolute inset-0 bg-black/60" />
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
          <div className="absolute inset-0 bg-black/60" />
        </>
      )}

      <div className={`relative z-20 mx-auto flex w-full max-w-4xl flex-col ${alignClass}`}>
        {section.sectionType === 'quote_banner' ? (
          <blockquote className="max-w-2xl">
            <p
              className="text-2xl font-medium italic leading-relaxed sm:text-4xl"
              style={{ fontFamily: `"${theme.fontFamily}", serif` }}
            >
              "{section.title}"
            </p>
            {(section.config.quoteAuthor || section.subtitle) && (
              <footer className="mt-4 text-sm opacity-75">
                — {section.config.quoteAuthor || section.subtitle}
              </footer>
            )}
          </blockquote>
        ) : (
          <>
            <h2
              className="mb-3 text-3xl font-semibold sm:text-5xl"
              style={{ fontFamily: `"${theme.fontFamily}", serif` }}
            >
              {section.title}
            </h2>
            {section.subtitle && (
              <p className="mb-6 max-w-2xl text-base opacity-85 sm:text-lg">{section.subtitle}</p>
            )}
            {section.config.bodyContent && (
              <div className="mb-8 max-w-2xl whitespace-pre-wrap text-sm leading-relaxed opacity-90 sm:text-base">
                {section.config.bodyContent}
              </div>
            )}
            {section.config.mediaUrl && (
              <div
                className="mb-8 w-full max-w-2xl overflow-hidden border border-white/15 shadow-2xl"
                style={{ borderRadius: theme.borderRadius }}
              >
                {section.config.mediaKind === 'video' ? (
                  <video src={section.config.mediaUrl} controls playsInline className="w-full" />
                ) : (
                  <img
                    src={section.config.mediaUrl}
                    alt={section.title}
                    referrerPolicy="no-referrer"
                    className="w-full object-cover"
                  />
                )}
              </div>
            )}
          </>
        )}

        {section.buttonText && (
          <button
            type="button"
            onClick={() => {
              if (section.buttonUrl && /^https?:\/\//i.test(section.buttonUrl)) {
                window.location.assign(section.buttonUrl);
              } else if (onAction) {
                onAction();
              }
            }}
            className="mt-4 inline-flex min-h-[44px] items-center gap-2 px-7 py-3 text-sm font-semibold text-white shadow-lg transition hover:scale-[1.02] whitespace-nowrap shrink-0"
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
            <span>{section.buttonText}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </section>
  );
};
