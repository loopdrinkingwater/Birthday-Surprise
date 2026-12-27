import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Lock, Settings } from 'lucide-react';
import { audioEngine } from '../lib/audioEngine';
import { getResponsiveBackgroundImageStyle, parseFramedUrl } from '../lib/imageFraming';
import { authService } from '../services/authService';
import { siteService } from '../services/siteService';
import { PublicBundleResponse, SiteSection, SiteSnapshot, ThemeConfig } from '../types/builder';
import { AmbientEffectsCanvas } from '../components/public/AmbientEffectsCanvas';
import { CustomSectionRenderer } from '../components/public/CustomSectionRenderer';
import { StageCelebration } from '../components/public/StageCelebration';
import { StageConfession } from '../components/public/StageConfession';
import { StageFinalSurprise } from '../components/public/StageFinalSurprise';
import { StageGallery } from '../components/public/StageGallery';
import { StageGiftReveal } from '../components/public/StageGiftReveal';
import { StageLoveLetter } from '../components/public/StageLoveLetter';
import { StagePassword } from '../components/public/StagePassword';
import { StageProposal } from '../components/public/StageProposal';
import { StageVideoSurprise } from '../components/public/StageVideoSurprise';
import { StageWelcome } from '../components/public/StageWelcome';

interface PublicSiteProps {
  previewSnapshot?: SiteSnapshot;
  forcedPasswordProtection?: boolean;
  skipPasswordInPreview?: boolean;
}

export const PublicSite: React.FC<PublicSiteProps> = ({
  previewSnapshot,
  forcedPasswordProtection,
  skipPasswordInPreview = false,
}) => {
  const { slug } = useParams<{ slug?: string }>();
  const [searchParams] = useSearchParams();
  const isDraftPreview = searchParams.get('preview') === 'draft' || Boolean(previewSnapshot);

  const [bundle, setBundle] = useState<PublicBundleResponse | null>(null);
  const [loading, setLoading] = useState(!previewSnapshot);
  const [errorMsg, setErrorMsg] = useState('');

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isUnlocked, setIsUnlocked] = useState(skipPasswordInPreview);
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [volume, setVolume] = useState(0.55);
  const [proposalAccepted, setProposalAccepted] = useState(false);
  const [finalRevealed, setFinalRevealed] = useState(false);
  const [confessionAccepted, setConfessionAccepted] = useState(false);
  const [isVideoFullscreen, setIsVideoFullscreen] = useState(false);
  const musicUnlockedRef = useRef(false);
  const pausedByVideoRef = useRef(false);

  useEffect(() => {
    if (previewSnapshot) {
      setBundle({
        status: 'published',
        snapshot: previewSnapshot,
        securityMeta: {
          passwordProtectionEnabled: forcedPasswordProtection ?? true,
          accessMethod: 'pin_keypad',
          publicAccessMode: 'pin_protected',
          sessionTimeoutMinutes: 120,
        },
      });
      setVolume(previewSnapshot.music.volume);
      setLoading(false);
      return;
    }

    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        if (searchParams.get('preview') === 'draft') {
          const admin = await authService.getCurrentAdmin();
          if (admin) {
            const draft = await siteService.fetchAdminBuilderState();
            if (!cancelled) {
              setBundle({
                status: 'published',
                snapshot: draft,
                securityMeta: draft.securityMeta,
              });
              setVolume(draft.music.volume);
              setLoading(false);
            }
            return;
          }
        }
        const pub = await siteService.fetchPublicBundle();
        if (!cancelled) {
          setBundle(pub);
          if (pub.snapshot) setVolume(pub.snapshot.music.volume);
        }
      } catch (err) {
        if (!cancelled) {
          setErrorMsg(err instanceof Error ? err.message : 'Unable to load website.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
      audioEngine.stop();
    };
  }, [previewSnapshot, forcedPasswordProtection, searchParams]);

  const snapshot = bundle?.snapshot;

  const visiblePages = useMemo(
    () => (snapshot?.pages || []).filter((p) => p.isVisible).sort((a, b) => a.sortOrder - b.sortOrder),
    [snapshot]
  );

  const activePage = useMemo(() => {
    if (!snapshot) return undefined;
    if (slug) {
      return visiblePages.find((p) => p.slug === slug);
    }
    return visiblePages.find((p) => p.isHome) || visiblePages[0];
  }, [snapshot, visiblePages, slug]);

  const activeTheme: ThemeConfig | undefined = useMemo(() => {
    if (!snapshot) return undefined;
    const pageTheme = activePage?.themeId
      ? snapshot.themes.find((t) => t.id === activePage.themeId)
      : undefined;
    const defaultTheme =
      snapshot.themes.find((t) => t.id === snapshot.settings.defaultThemeId) ||
      snapshot.themes.find((t) => t.isActive) ||
      snapshot.themes[0];
    return pageTheme || defaultTheme;
  }, [snapshot, activePage]);

  const pageSections: SiteSection[] = useMemo(() => {
    if (!snapshot || !activePage) return [];
    const passwordEnabled = bundle?.securityMeta?.passwordProtectionEnabled ?? true;

    return snapshot.sections
      .filter((s) => s.pageId === activePage.id && s.isEnabled && s.isVisible)
      .filter((s) => {
        if (s.sectionType === 'password') {
          if (!passwordEnabled || skipPasswordInPreview || isUnlocked) return false;
        }
        return true;
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [snapshot, activePage, bundle?.securityMeta, skipPasswordInPreview, isUnlocked]);

  useEffect(() => {
    setCurrentIndex(0);
    setProposalAccepted(false);
    setFinalRevealed(false);
    setConfessionAccepted(false);
    setIsVideoFullscreen(false);
  }, [activePage?.id]);

  // Update document SEO title, favicon, & OpenGraph meta dynamically
  useEffect(() => {
    if (!snapshot || previewSnapshot) return;
    const { seoTitle, websiteTitle, seoDescription, websiteDescription, faviconUrl, ogImageUrl, socialImageUrl } =
      snapshot.settings;

    document.title = seoTitle || websiteTitle;

    if (faviconUrl) {
      let iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
      if (!iconLink) {
        iconLink = document.createElement('link');
        iconLink.rel = 'icon';
        document.head.appendChild(iconLink);
      }
      iconLink.href = faviconUrl;
    }

    const desc = seoDescription || websiteDescription;
    if (desc) {
      document.querySelector('meta[name="description"]')?.setAttribute('content', desc);
      document.querySelector('meta[property="og:description"]')?.setAttribute('content', desc);
    }
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', seoTitle || websiteTitle);

    const shareImg = ogImageUrl || socialImageUrl;
    if (shareImg) {
      let ogImg = document.querySelector<HTMLMetaElement>('meta[property="og:image"]');
      if (!ogImg) {
        ogImg = document.createElement('meta');
        ogImg.setAttribute('property', 'og:image');
        document.head.appendChild(ogImg);
      }
      ogImg.content = shareImg;
    }
  }, [snapshot, previewSnapshot]);

  const currentSection = pageSections[Math.min(currentIndex, Math.max(0, pageSections.length - 1))];

  useEffect(() => {
    setProposalAccepted(false);
    setFinalRevealed(false);
    setConfessionAccepted(false);
  }, [currentSection?.id]);

  // Handle section-specific and page-specific music tracks cleanly across stage transitions
  useEffect(() => {
    if (!snapshot || !currentSection) return;
    if (!snapshot.music.isEnabled) {
      if (isMusicPlaying) {
        audioEngine.stop();
        setIsMusicPlaying(false);
      }
      return;
    }

    if (currentSection.sectionType !== 'video_surprise') {
      pausedByVideoRef.current = false;
    }

    if (!musicUnlockedRef.current && !isMusicPlaying) return;
    if (pausedByVideoRef.current && currentSection.sectionType === 'video_surprise') return;

    const isProposalStage = currentSection.config?.stageVariant === 'proposal';
    const isConfessionStage = currentSection.config?.stageVariant === 'confession';
    const isFinalStage = currentSection.sectionType === 'final_surprise';
    const secondaryTrack =
      isProposalStage && proposalAccepted
        ? currentSection.config.proposalAcceptedMusicUrl || ''
        : isConfessionStage && confessionAccepted
        ? currentSection.config.confessionAcceptedMusicUrl || ''
        : isFinalStage && finalRevealed
        ? currentSection.config.finalOpenedMusicUrl || ''
        : '';

    const sectionTrack = snapshot.music.sectionTracks[currentSection.id];
    const pageTrack = activePage ? snapshot.music.sectionTracks[`page:${activePage.id}`] : '';
    const targetUrl = secondaryTrack || sectionTrack || pageTrack || snapshot.music.trackUrl;

    if (targetUrl === '__mute__') {
      if (audioEngine.getPlaying()) {
        audioEngine.stop();
      }
      setIsMusicPlaying(false);
      return;
    }

    if (targetUrl !== audioEngine.getCurrentUrl() || !audioEngine.getPlaying()) {
      void audioEngine.start(targetUrl, volume).then((ok) => {
        setIsMusicPlaying(ok);
      });
    }
  }, [
    currentSection?.id,
    activePage?.id,
    isMusicPlaying,
    proposalAccepted,
    finalRevealed,
    confessionAccepted,
    snapshot,
    volume,
  ]);

  const advanceStage = () => {
    if (currentIndex < pageSections.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleStart = async () => {
    musicUnlockedRef.current = true;
    pausedByVideoRef.current = false;
    if (snapshot?.music.isEnabled && !isMusicPlaying) {
      const nextSection = pageSections[1];
      const sectionTrack = nextSection ? snapshot.music.sectionTracks[nextSection.id] : '';
      const pageTrack = activePage ? snapshot.music.sectionTracks[`page:${activePage.id}`] : '';
      const nextTrack = sectionTrack || pageTrack || snapshot.music.trackUrl;
      if (nextTrack !== '__mute__') {
        const ok = await audioEngine.start(nextTrack, volume);
        setIsMusicPlaying(ok);
      }
    }
    advanceStage();
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#160b14] px-6 text-center text-rose-50">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-rose-400 border-t-transparent" />
        <p className="mt-4 text-sm opacity-80">Preparing your surprise...</p>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-neutral-950 px-6 text-center text-white">
        <h1 className="text-2xl font-semibold">Unable to load celebration</h1>
        <p className="mt-2 max-w-md text-sm text-neutral-400">{errorMsg}</p>
        <Link
          to="/admin"
          className="mt-6 rounded-lg bg-rose-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-rose-500"
        >
          Open Admin Studio
        </Link>
      </div>
    );
  }

  if (!bundle || bundle.status === 'maintenance') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#160b14] px-6 text-center text-rose-50">
        <h1 className="font-serif text-3xl font-semibold">
          {bundle?.websiteTitle || 'Birthday Surprise'}
        </h1>
        <p className="mt-3 max-w-md text-sm opacity-80">
          {bundle?.maintenanceMessage ||
            'This surprise is currently being prepared with love. Please check back shortly.'}
        </p>
      </div>
    );
  }

  if (bundle.status === 'unpublished' || bundle.status === 'private' || !snapshot || !activeTheme) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#160b14] px-6 text-center text-rose-50">
        <Lock className="mb-4 h-8 w-8 text-rose-400" />
        <h1 className="font-serif text-3xl font-semibold">
          {bundle.websiteTitle || 'Surprise Coming Soon'}
        </h1>
        <p className="mt-2 max-w-md text-sm opacity-80">
          This birthday experience is currently private or unpublished.
        </p>
        <Link
          to="/admin"
          className="mt-6 inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/20"
        >
          <Settings className="h-4 w-4" />
          <span>Admin Login</span>
        </Link>
      </div>
    );
  }

  if (!activePage) {
    return (
      <div
        className="flex min-h-screen flex-col items-center justify-center px-6 text-center"
        style={{ backgroundColor: activeTheme.backgroundColor, color: activeTheme.textColor }}
      >
        <h1 className="text-3xl font-semibold" style={{ fontFamily: `"${activeTheme.fontFamily}", serif` }}>
          {snapshot.settings.errorPageTitle || 'Page Not Found'}
        </h1>
        <p className="mt-3 max-w-md text-sm opacity-80">
          {snapshot.settings.errorPageMessage ||
            'The chapter you are looking for does not exist or is currently hidden.'}
        </p>
        <Link
          to="/"
          className="mt-6 rounded-lg px-5 py-2.5 text-sm font-semibold text-white"
          style={{ backgroundColor: activeTheme.primaryColor }}
        >
          Return Home
        </Link>
      </div>
    );
  }

  const cakeAnim = snapshot.animations.find((a) => a.animationKey === 'cake_animation');

  // If password gate hasn't been passed and we're past welcome, stay locked on password stage
  const renderSection = (section: SiteSection) => {
    switch (section.sectionType) {
      case 'welcome':
        return (
          <StageWelcome
            section={section}
            theme={activeTheme}
            nickname={snapshot.settings.nickname}
            onStart={() => void handleStart()}
          />
        );
      case 'password':
        return (
          <StagePassword
            section={section}
            theme={activeTheme}
            accessMethod={bundle.securityMeta?.accessMethod || 'pin_keypad'}
            onVerifyPin={(pin) => siteService.verifyPin(pin)}
            onUnlocked={() => {
              setIsUnlocked(true);
              setConfettiTrigger((c) => c + 1);
            }}
          />
        );
      case 'gift_reveal':
        return (
          <StageGiftReveal
            section={section}
            theme={activeTheme}
            nickname={snapshot.settings.nickname}
            onOpened={() => {
              setConfettiTrigger((c) => c + 1);
              audioEngine.playCelebrationChime(
                snapshot.music.soundEffectsEnabled,
                snapshot.music.celebrationSfxUrl
              );
            }}
            onNext={advanceStage}
          />
        );
      case 'celebration':
        return (
          <StageCelebration
            section={section}
            theme={activeTheme}
            personFullName={snapshot.settings.personFullName}
            nickname={snapshot.settings.nickname}
            cakeAnimationEnabled={cakeAnim?.isEnabled ?? true}
            onBlowCandles={() => {
              setConfettiTrigger((c) => c + 1);
              audioEngine.playCelebrationChime(
                snapshot.music.soundEffectsEnabled,
                snapshot.music.celebrationSfxUrl
              );
            }}
            onSubmitWish={async (wishText) => {
              if (previewSnapshot) {
                return { error: null };
              }
              const res = await siteService.submitBirthdayWish(
                wishText,
                snapshot.settings.nickname || snapshot.settings.personFullName
              );
              return { error: res.error };
            }}
            onNext={advanceStage}
          />
        );
      case 'love_letter':
        return (
          <StageLoveLetter
            section={section}
            theme={activeTheme}
            nickname={snapshot.settings.nickname}
            onNext={advanceStage}
          />
        );
      case 'gallery':
        return (
          <StageGallery
            section={section}
            theme={activeTheme}
            mediaItems={snapshot.mediaLibrary}
            onNext={advanceStage}
          />
        );
      case 'final_surprise': {
        const nextStage = pageSections[currentIndex + 1];
        return (
          <StageFinalSurprise
            section={section}
            theme={activeTheme}
            nickname={snapshot.settings.nickname}
            nextStageType={nextStage?.sectionType}
            onRevealKeepsake={() => {
              setFinalRevealed(true);
              musicUnlockedRef.current = true;
              pausedByVideoRef.current = false;

              if (snapshot.music.isEnabled) {
                const postOpenUrl = section.config.finalOpenedMusicUrl || '';
                const sectionTrack = snapshot.music.sectionTracks[section.id];
                const pageTrack = activePage
                  ? snapshot.music.sectionTracks[`page:${activePage.id}`]
                  : '';
                const targetUrl =
                  postOpenUrl || sectionTrack || pageTrack || snapshot.music.trackUrl;

                if (targetUrl === '__mute__') {
                  audioEngine.stop();
                  setIsMusicPlaying(false);
                } else if (
                  targetUrl !== audioEngine.getCurrentUrl() ||
                  !audioEngine.getPlaying()
                ) {
                  void audioEngine.start(targetUrl, volume).then((ok) => {
                    setIsMusicPlaying(ok);
                  });
                }
              }

              setConfettiTrigger((c) => c + 1);
              audioEngine.playCelebrationChime(
                snapshot.music.soundEffectsEnabled,
                snapshot.music.celebrationSfxUrl
              );
            }}
            onNextStage={nextStage ? advanceStage : undefined}
            onReplay={() => {
              setProposalAccepted(false);
              setFinalRevealed(false);
              setConfessionAccepted(false);
              setCurrentIndex(0);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        );
      }
      case 'video_surprise': {
        const nextStage = pageSections[currentIndex + 1];
        return (
          <StageVideoSurprise
            section={section}
            theme={activeTheme}
            nickname={snapshot.settings.nickname}
            hasNextStage={Boolean(nextStage)}
            nextStageLabel={section.config.nextStageButtonText || 'One Last Question'}
            onVideoPlay={() => {
              pausedByVideoRef.current = true;
              if (isMusicPlaying) {
                audioEngine.stop();
                setIsMusicPlaying(false);
              }
            }}
            onFullscreenChange={setIsVideoFullscreen}
            onNextStage={nextStage ? advanceStage : undefined}
            onReplay={() => {
              setProposalAccepted(false);
              setCurrentIndex(0);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        );
      }
      default:
        if (section.config?.stageVariant === 'proposal') {
          const nextStage = pageSections[currentIndex + 1];
          return (
            <StageProposal
              section={section}
              theme={activeTheme}
              nickname={snapshot.settings.nickname}
              hasNextStage={Boolean(nextStage)}
              onAcceptProposal={() => {
                setProposalAccepted(true);
                musicUnlockedRef.current = true;
                pausedByVideoRef.current = false;

                if (snapshot.music.isEnabled) {
                  const postYesUrl = section.config.proposalAcceptedMusicUrl || '';
                  const sectionTrack = snapshot.music.sectionTracks[section.id];
                  const pageTrack = activePage
                    ? snapshot.music.sectionTracks[`page:${activePage.id}`]
                    : '';
                  const targetUrl =
                    postYesUrl || sectionTrack || pageTrack || snapshot.music.trackUrl;

                  if (targetUrl === '__mute__') {
                    audioEngine.stop();
                    setIsMusicPlaying(false);
                  } else if (
                    targetUrl !== audioEngine.getCurrentUrl() ||
                    !audioEngine.getPlaying()
                  ) {
                    void audioEngine.start(targetUrl, volume).then((ok) => {
                      setIsMusicPlaying(ok);
                    });
                  }
                }

                setConfettiTrigger((c) => c + 1);
                window.setTimeout(() => setConfettiTrigger((c) => c + 1), 450);
                window.setTimeout(() => setConfettiTrigger((c) => c + 1), 1000);
                window.setTimeout(() => setConfettiTrigger((c) => c + 1), 1600);
                audioEngine.playCelebrationChime(
                  snapshot.music.soundEffectsEnabled,
                  snapshot.music.celebrationSfxUrl
                );
              }}
              onNextStage={nextStage ? advanceStage : undefined}
              onReplay={() => {
                setProposalAccepted(false);
                setCurrentIndex(0);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          );
        }
        if (section.config?.stageVariant === 'confession') {
          const nextStage = pageSections[currentIndex + 1];
          return (
            <StageConfession
              section={section}
              theme={activeTheme}
              nickname={snapshot.settings.nickname}
              hasNextStage={Boolean(nextStage)}
              onAcceptConfession={() => {
                setConfessionAccepted(true);
                musicUnlockedRef.current = true;
                pausedByVideoRef.current = false;

                if (snapshot.music.isEnabled) {
                  const postAcceptUrl = section.config.confessionAcceptedMusicUrl || '';
                  const sectionTrack = snapshot.music.sectionTracks[section.id];
                  const pageTrack = activePage
                    ? snapshot.music.sectionTracks[`page:${activePage.id}`]
                    : '';
                  const targetUrl =
                    postAcceptUrl || sectionTrack || pageTrack || snapshot.music.trackUrl;

                  if (targetUrl === '__mute__') {
                    audioEngine.stop();
                    setIsMusicPlaying(false);
                  } else if (
                    targetUrl !== audioEngine.getCurrentUrl() ||
                    !audioEngine.getPlaying()
                  ) {
                    void audioEngine.start(targetUrl, volume).then((ok) => {
                      setIsMusicPlaying(ok);
                    });
                  }
                }

                setConfettiTrigger((c) => c + 1);
                window.setTimeout(() => setConfettiTrigger((c) => c + 1), 500);
                audioEngine.playCelebrationChime(
                  snapshot.music.soundEffectsEnabled,
                  snapshot.music.celebrationSfxUrl
                );
              }}
              onNextStage={nextStage ? advanceStage : undefined}
              onReplay={() => {
                setProposalAccepted(false);
                setFinalRevealed(false);
                setConfessionAccepted(false);
                setCurrentIndex(0);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          );
        }
        return (
          <CustomSectionRenderer
            section={section}
            theme={activeTheme}
            onAction={advanceStage}
          />
        );
    }
  };

  const sectionHasCustomBgImage =
    currentSection?.backgroundType === 'image' && Boolean(currentSection.backgroundImageUrl);
  const sectionBackdropImage = sectionHasCustomBgImage
    ? currentSection!.backgroundImageUrl
    : '';
  const sectionBackdropVideo =
    currentSection?.backgroundType === 'video' && currentSection.backgroundVideoUrl
      ? currentSection.backgroundVideoUrl
      : '';

  const effectiveBackdropVideo =
    sectionBackdropVideo || (!sectionBackdropImage ? activeTheme.backgroundVideoUrl : '');
  const rawBackdropImage =
    sectionBackdropImage || activePage.backgroundImageUrl || activeTheme.backgroundImageUrl;
  const parsedBackdrop = parseFramedUrl(rawBackdropImage);
  const backdropFraming = sectionHasCustomBgImage
    ? {
        posX: currentSection?.styleConfig?.bgPosX ?? parsedBackdrop.framing.posX,
        posY: currentSection?.styleConfig?.bgPosY ?? parsedBackdrop.framing.posY,
        zoom: currentSection?.styleConfig?.bgZoom ?? parsedBackdrop.framing.zoom,
        mobilePosX:
          currentSection?.styleConfig?.bgMobilePosX ?? parsedBackdrop.framing.mobilePosX,
        mobilePosY:
          currentSection?.styleConfig?.bgMobilePosY ?? parsedBackdrop.framing.mobilePosY,
        mobileZoom:
          currentSection?.styleConfig?.bgMobileZoom ?? parsedBackdrop.framing.mobileZoom,
      }
    : parsedBackdrop.framing;
  const backdropOverlayOpacity = sectionHasCustomBgImage
    ? currentSection?.styleConfig?.overlayOpacity ?? 0.55
    : 0.55;

  return (
    <div
      className="relative min-h-screen w-full overflow-x-hidden"
      style={{
        fontFamily: `"${activeTheme.bodyFontFamily}", sans-serif`,
        backgroundColor: activePage.backgroundColor || activeTheme.backgroundColor,
        backgroundImage: activePage.backgroundColor
          ? undefined
          : `linear-gradient(160deg, ${activeTheme.gradientFrom}, ${activeTheme.gradientTo})`,
        color: activeTheme.textColor,
      }}
    >
      {/* Section, Page, or Theme Backdrop Media */}
      {effectiveBackdropVideo ? (
        <div className="pointer-events-none fixed inset-0 z-0">
          <video
            src={effectiveBackdropVideo}
            autoPlay
            loop
            muted
            playsInline
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-black/55" />
        </div>
      ) : parsedBackdrop.cleanUrl ? (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <img
            src={parsedBackdrop.cleanUrl}
            alt=""
            referrerPolicy="no-referrer"
            className="bg-framed-img h-full w-full object-cover"
            style={getResponsiveBackgroundImageStyle(backdropFraming)}
          />
          <div className="absolute inset-0 bg-black" style={{ opacity: backdropOverlayOpacity }} />
        </div>
      ) : null}

      {/* Safe Scoped Custom CSS if provided in Global Settings */}
      {snapshot.settings.customCss && (
        <style>{snapshot.settings.customCss.replace(/<\/style/gi, '')}</style>
      )}

      {/* Ambient Canvas Particle Effects */}
      <AmbientEffectsCanvas
        animations={snapshot.animations}
        globalEnabled={activeTheme.globalAnimationsEnabled}
        activeStageType={
          currentSection?.config?.stageVariant === 'proposal'
            ? 'final_surprise'
            : currentSection?.config?.stageVariant === 'confession'
            ? 'love_letter'
            : currentSection?.sectionType
        }
        confettiTrigger={confettiTrigger}
      />

      {/* Minimal Top Bar: visible when multiple pages exist or in draft preview */}
      {(visiblePages.length > 1 || isDraftPreview) && (
        <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-4 border-b border-white/10 bg-black/45 px-5 py-3 text-white backdrop-blur-md">
          <Link
            to="/"
            className="flex items-center gap-2.5 truncate text-sm font-semibold tracking-tight whitespace-nowrap shrink-0"
            style={{ fontFamily: `"${activeTheme.fontFamily}", serif` }}
          >
            {snapshot.settings.logoUrl && (
              <img
                src={snapshot.settings.logoUrl}
                alt={snapshot.settings.websiteTitle}
                referrerPolicy="no-referrer"
                className="h-7 w-7 rounded-full object-cover border border-white/20"
              />
            )}
            <span>{snapshot.settings.nickname}</span>
          </Link>

          <nav className="flex items-center gap-4 overflow-x-auto text-xs font-medium">
            {visiblePages.map((p) => (
              <Link
                key={p.id}
                to={p.isHome ? '/' : `/${p.slug}`}
                className={`whitespace-nowrap shrink-0 transition hover:text-white ${
                  p.id === activePage.id ? 'text-white underline underline-offset-4' : 'text-white/70'
                }`}
              >
                {p.title}
              </Link>
            ))}
          </nav>

          {!previewSnapshot && (
            <Link
              to="/admin"
              className="rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/20 whitespace-nowrap shrink-0"
            >
              Studio
            </Link>
          )}
        </header>
      )}

      {/* Subtle top corner Brand Logo + Studio link on single-page live view */}
      {!previewSnapshot && visiblePages.length <= 1 && !isDraftPreview && (
        <>
          {snapshot.settings.logoUrl && (
            <Link
              to="/"
              className="fixed left-4 top-4 z-40 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/40 p-1.5 pr-3.5 text-xs font-medium text-white/90 backdrop-blur-md transition hover:bg-black/65"
            >
              <img
                src={snapshot.settings.logoUrl}
                alt={snapshot.settings.websiteTitle}
                referrerPolicy="no-referrer"
                className="h-7 w-7 rounded-full object-cover"
              />
              <span style={{ fontFamily: `"${activeTheme.fontFamily}", serif` }}>
                {snapshot.settings.nickname}
              </span>
            </Link>
          )}
          <Link
            to="/admin"
            aria-label="Open Admin Studio"
            className="fixed right-4 top-4 z-40 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-3.5 py-1.5 text-xs font-medium text-white/80 backdrop-blur-md transition hover:bg-black/70 hover:text-white"
          >
            <Settings className="h-3.5 w-3.5" />
            <span>Studio</span>
          </Link>
        </>
      )}

      {/* Active Stage Content */}
      <main className={isVideoFullscreen ? 'relative z-50' : 'relative z-20'}>
        {currentSection ? (
          renderSection(currentSection)
        ) : (
          <div className="flex min-h-screen items-center justify-center p-6 text-center">
            <p className="text-sm opacity-75">No visible sections on this page.</p>
          </div>
        )}
      </main>

      {/* Stage Step Indicator (when unlocked & multiple stages exist) */}
      {pageSections.length > 1 && currentSection?.sectionType !== 'password' && (
        <nav
          aria-label="Surprise stages"
          className="fixed bottom-3 left-3 z-40 flex items-center gap-1 rounded-full border border-white/15 bg-black/55 px-2 py-1.5 backdrop-blur-md sm:bottom-4 sm:left-4 sm:gap-1.5 sm:px-3 sm:py-2"
        >
          {pageSections.map((sec, idx) => {
            const active = idx === currentIndex;
            const locked =
              !isUnlocked &&
              !skipPasswordInPreview &&
              (bundle.securityMeta?.passwordProtectionEnabled ?? true) &&
              idx > 0 &&
              snapshot.sections.some((s) => s.sectionType === 'password' && s.isEnabled);

            return (
              <button
                key={sec.id}
                type="button"
                disabled={locked}
                onClick={() => {
                  setCurrentIndex(idx);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                aria-label={`Stage ${idx + 1}: ${sec.title}`}
                className={`h-1.5 rounded-full transition-all sm:h-2.5 ${
                  active ? 'w-3.5 bg-white sm:w-6' : 'w-1.5 bg-white/35 hover:bg-white/65 sm:w-2.5'
                } ${locked ? 'cursor-not-allowed opacity-30' : ''}`}
              />
            );
          })}
        </nav>
      )}
    </div>
  );
};
