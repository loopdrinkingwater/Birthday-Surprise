import { createDefaultBuilderState, DEFAULT_LOCAL_PIN_DIGEST } from '../data/defaultSiteData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  ActivityLog,
  AnimationSetting,
  BirthdayWish,
  BuilderState,
  MediaItem,
  MusicSettings,
  PublicBundleResponse,
  PublishedVersion,
  SecurityMeta,
  SitePage,
  SiteSection,
  SiteSnapshot,
  ThemeConfig,
  WebsiteSettings,
} from '../types/builder';

const LOCAL_DRAFT_KEY = 'bsb_local_draft_state_v1';
const LOCAL_PUBLISHED_KEY = 'bsb_local_published_bundle_v1';
const LOCAL_PIN_HASH_KEY = 'bsb_local_pin_digest_v1';
const LOCAL_VIDEO_STAGE_MIGRATED_KEY = 'bsb_migrated_video_stage_v1';
const LOCAL_WISHES_KEY = 'bsb_local_birthday_wishes_v1';

function loadLocalWishes(): BirthdayWish[] {
  try {
    const raw = localStorage.getItem(LOCAL_WISHES_KEY);
    if (raw) return JSON.parse(raw) as BirthdayWish[];
  } catch {
    // ignore
  }
  return [];
}

function ensureBuiltInStages(sections: SiteSection[], useUuid: boolean): SiteSection[] {
  let nextSections = [...sections];

  if (!nextSections.some((s) => s.sectionType === 'video_surprise')) {
    const defaults = createDefaultBuilderState();
    const defaultVideo = defaults.sections.find((s) => s.sectionType === 'video_surprise');
    if (defaultVideo) {
      const finalSec = nextSections.find((s) => s.sectionType === 'final_surprise');
      const targetPageId = finalSec?.pageId || nextSections[0]?.pageId || defaultVideo.pageId;
      const maxOrder = nextSections
        .filter((s) => s.pageId === targetPageId)
        .reduce((max, s) => Math.max(max, s.sortOrder), -1);

      nextSections = nextSections.map((s) =>
        s.sectionType === 'final_surprise'
          ? {
              ...s,
              config: {
                ...s.config,
                videoButtonText: s.config.videoButtonText || 'Watch Special Video',
              },
            }
          : s
      );

      nextSections.push({
        ...defaultVideo,
        id: useUuid ? crypto.randomUUID() : defaultVideo.id,
        pageId: targetPageId,
        sortOrder: maxOrder + 1,
      });
    }
  }

  if (
    !nextSections.some(
      (s) => s.sectionType === 'gallery' && s.config?.galleryCategory === 'memories_2'
    )
  ) {
    const videoSec = nextSections.find((s) => s.sectionType === 'video_surprise');
    const finalSec = nextSections.find((s) => s.sectionType === 'final_surprise');
    const targetPageId =
      videoSec?.pageId || finalSec?.pageId || nextSections[0]?.pageId || '';

    if (targetPageId) {
      const insertOrder = videoSec
        ? videoSec.sortOrder
        : finalSec
        ? finalSec.sortOrder + 1
        : nextSections.length;

      nextSections = nextSections.map((s) => {
        if (s.pageId === targetPageId && s.sortOrder >= insertOrder) {
          return { ...s, sortOrder: s.sortOrder + 1 };
        }
        if (s.sectionType === 'final_surprise') {
          return {
            ...s,
            config: {
              ...s.config,
              nextStageButtonText: s.config.nextStageButtonText || 'More Memories',
            },
          };
        }
        return s;
      });

      nextSections.push({
        id: useUuid ? crypto.randomUUID() : 'sec-gallery-2',
        pageId: targetPageId,
        sectionType: 'gallery',
        title: 'More Memories Together',
        subtitle: 'A few more cherished moments before your final video surprise.',
        sortOrder: insertOrder,
        isEnabled: true,
        isVisible: true,
        layout: 'masonry',
        heightMode: 'auto',
        backgroundType: 'gradient',
        backgroundValue: '',
        backgroundImageUrl: '',
        backgroundVideoUrl: '',
        buttonText: 'Watch Special Video',
        buttonUrl: '',
        animationPreset: 'fade-up',
        styleConfig: { textAlign: 'center' },
        config: {
          columns: 3,
          galleryCategory: 'memories_2',
        },
      });
    }
  }

  if (!nextSections.some((s) => s.config?.stageVariant === 'proposal')) {
    const videoSec = nextSections.find((s) => s.sectionType === 'video_surprise');
    const finalSec = nextSections.find((s) => s.sectionType === 'final_surprise');
    const targetPageId =
      videoSec?.pageId || finalSec?.pageId || nextSections[0]?.pageId || '';

    if (targetPageId) {
      const insertOrder = videoSec
        ? videoSec.sortOrder + 1
        : finalSec
        ? finalSec.sortOrder + 1
        : nextSections.length;

      nextSections = nextSections.map((s) => {
        if (s.pageId === targetPageId && s.sortOrder >= insertOrder) {
          return { ...s, sortOrder: s.sortOrder + 1 };
        }
        if (s.sectionType === 'video_surprise') {
          return {
            ...s,
            config: {
              ...s.config,
              nextStageButtonText: s.config?.nextStageButtonText || 'One Last Question',
            },
          };
        }
        return s;
      });

      nextSections.push({
        id: useUuid ? crypto.randomUUID() : 'sec-proposal',
        pageId: targetPageId,
        sectionType: 'custom_text',
        title: 'Will You Marry Me?',
        subtitle:
          'You are my favorite chapter, my calm, and my forever. Will you spend every tomorrow with me?',
        sortOrder: insertOrder,
        isEnabled: true,
        isVisible: true,
        layout: 'centered',
        heightMode: 'screen',
        backgroundType: 'gradient',
        backgroundValue: '',
        backgroundImageUrl: '',
        backgroundVideoUrl: '',
        buttonText: 'One Honest Word',
        buttonUrl: '',
        animationPreset: 'fade-up',
        styleConfig: { textAlign: 'center' },
        config: {
          stageVariant: 'proposal',
          proposalYesText: 'Yes, Forever!',
          proposalNoText: 'No',
          proposalAcceptedTitle: 'Forever Starts Now!',
          proposalAcceptedMessage:
            'Thank you for saying yes, Pakhi. Every heartbeat, every dream, and every tomorrow belongs to us.',
        },
      });
    }
  }

  if (!nextSections.some((s) => s.config?.stageVariant === 'confession')) {
    const proposalSec = nextSections.find((s) => s.config?.stageVariant === 'proposal');
    const videoSec = nextSections.find((s) => s.sectionType === 'video_surprise');
    const finalSec = nextSections.find((s) => s.sectionType === 'final_surprise');
    const targetPageId =
      proposalSec?.pageId || videoSec?.pageId || finalSec?.pageId || nextSections[0]?.pageId || '';

    if (targetPageId) {
      const insertOrder = proposalSec
        ? proposalSec.sortOrder + 1
        : videoSec
        ? videoSec.sortOrder + 1
        : finalSec
        ? finalSec.sortOrder + 1
        : nextSections.length;

      nextSections = nextSections.map((s) => {
        if (s.pageId === targetPageId && s.sortOrder >= insertOrder) {
          return { ...s, sortOrder: s.sortOrder + 1 };
        }
        if (
          s.config?.stageVariant === 'proposal' &&
          (!s.buttonText || s.buttonText.toLowerCase().includes('replay'))
        ) {
          return {
            ...s,
            buttonText: 'One Honest Word',
          };
        }
        return s;
      });

      nextSections.push({
        id: useUuid ? crypto.randomUUID() : 'sec-confession',
        pageId: targetPageId,
        sectionType: 'custom_text',
        title: 'One Last Honest Truth',
        subtitle:
          'Before our forever begins, there is one truth I never want to hide from you.',
        sortOrder: insertOrder,
        isEnabled: true,
        isVisible: true,
        layout: 'centered',
        heightMode: 'screen',
        backgroundType: 'gradient',
        backgroundValue: '',
        backgroundImageUrl: '',
        backgroundVideoUrl: '',
        buttonText: 'Replay From Beginning',
        buttonUrl: '',
        animationPreset: 'fade-up',
        styleConfig: { textAlign: 'center' },
        config: {
          stageVariant: 'confession',
          bodyContent:
            "Pakhi, I am not a perfect man. I have one stubborn bad habit — smoking cigarettes — that I still haven't been able to leave behind, and honestly, it may never completely go away. I know you deserve the best version of me, and I never want to hide a single flaw from you. Still, I promise you a heart with zero secrets and a love that chooses you in every lifetime.",
          confessionAcceptText: 'Ok, Mene Nilam ❤️',
          confessionNoText: 'Na Manbo Na',
          confessionAcceptedTitle: 'You Are My Whole World',
          confessionAcceptedMessage:
            'Hearing that from you means everything to me, Pakhi. Imperfect as I am, every beat of this heart belongs only to you, forever.',
        },
      });
    }
  } else {
    nextSections = nextSections.map((s) => {
      if (s.config?.stageVariant === 'confession' && s.config.confessionNoText === undefined) {
        const nextAccept =
          !s.config.confessionAcceptText || s.config.confessionAcceptText === 'Tobuo Tomakei Chai ❤️'
            ? 'Ok, Mene Nilam ❤️'
            : s.config.confessionAcceptText;
        return {
          ...s,
          config: {
            ...s.config,
            confessionAcceptText: nextAccept,
            confessionNoText: 'Na Manbo Na',
          },
        };
      }
      return s;
    });
  }

  return nextSections.sort((a, b) => a.sortOrder - b.sortOrder);
}

async function hashPinDigest(pin: string): Promise<string> {
  const data = new TextEncoder().encode(`birthday-builder-pin:${pin.trim()}`);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

function mapSnakeToCamelSettings(row: Record<string, unknown>): WebsiteSettings {
  return {
    id: String(row.id || ''),
    personFullName: String(row.person_full_name ?? row.personFullName ?? 'Laboni Ahmed'),
    nickname: String(row.nickname ?? 'Pakhi'),
    websiteTitle: String(row.website_title ?? row.websiteTitle ?? 'A Birthday Surprise For Pakhi'),
    websiteDescription: String(row.website_description ?? row.websiteDescription ?? ''),
    welcomeMessage: String(row.welcome_message ?? row.welcomeMessage ?? ''),
    birthdayDate: String(row.birthday_date ?? row.birthdayDate ?? ''),
    logoUrl: String(row.logo_url ?? row.logoUrl ?? ''),
    faviconUrl: String(row.favicon_url ?? row.faviconUrl ?? ''),
    defaultThemeId: String(row.default_theme_id ?? row.defaultThemeId ?? ''),
    websiteStatus: (row.website_status ?? row.websiteStatus ?? 'published') as WebsiteSettings['websiteStatus'],
    isPublished: Boolean(row.is_published ?? row.isPublished ?? true),
    socialImageUrl: String(row.social_image_url ?? row.socialImageUrl ?? ''),
    seoTitle: String(row.seo_title ?? row.seoTitle ?? ''),
    seoDescription: String(row.seo_description ?? row.seoDescription ?? ''),
    ogImageUrl: String(row.og_image_url ?? row.ogImageUrl ?? ''),
    customCss: String(row.custom_css ?? row.customCss ?? ''),
    loadingScreenEnabled: Boolean(row.loading_screen_enabled ?? row.loadingScreenEnabled ?? true),
    loadingScreenText: String(row.loading_screen_text ?? row.loadingScreenText ?? 'Preparing your surprise...'),
    maintenanceMode: Boolean(row.maintenance_mode ?? row.maintenanceMode ?? false),
    maintenanceMessage: String(row.maintenance_message ?? row.maintenanceMessage ?? ''),
    errorPageTitle: String(row.error_page_title ?? row.errorPageTitle ?? 'Page Not Found'),
    errorPageMessage: String(row.error_page_message ?? row.errorPageMessage ?? ''),
    hasUnpublishedChanges: Boolean(row.has_unpublished_changes ?? row.hasUnpublishedChanges ?? false),
    updatedAt: String(row.updated_at ?? row.updatedAt ?? new Date().toISOString()),
  };
}

function mapTheme(row: Record<string, unknown>): ThemeConfig {
  return {
    id: String(row.id || ''),
    slug: String(row.slug || ''),
    name: String(row.name || ''),
    isPreset: Boolean(row.is_preset ?? row.isPreset ?? false),
    isActive: Boolean(row.is_active ?? row.isActive ?? false),
    primaryColor: String(row.primary_color ?? row.primaryColor ?? '#e11d48'),
    secondaryColor: String(row.secondary_color ?? row.secondaryColor ?? '#be185d'),
    backgroundColor: String(row.background_color ?? row.backgroundColor ?? '#160b14'),
    textColor: String(row.text_color ?? row.textColor ?? '#fdf2f8'),
    accentColor: String(row.accent_color ?? row.accentColor ?? '#f59e0b'),
    gradientFrom: String(row.gradient_from ?? row.gradientFrom ?? '#2b1224'),
    gradientTo: String(row.gradient_to ?? row.gradientTo ?? '#10070e'),
    fontFamily: String(row.font_family ?? row.fontFamily ?? 'Cormorant Garamond'),
    bodyFontFamily: String(row.body_font_family ?? row.bodyFontFamily ?? 'Plus Jakarta Sans'),
    fontSizeScale: Number(row.font_size_scale ?? row.fontSizeScale ?? 1),
    headingStyle: (row.heading_style ?? row.headingStyle ?? 'editorial') as ThemeConfig['headingStyle'],
    buttonStyle: (row.button_style ?? row.buttonStyle ?? 'soft-rounded') as ThemeConfig['buttonStyle'],
    borderRadius: String(row.border_radius ?? row.borderRadius ?? '16px'),
    shadowIntensity: (row.shadow_intensity ?? row.shadowIntensity ?? 'soft') as ThemeConfig['shadowIntensity'],
    sectionSpacing: (row.section_spacing ?? row.sectionSpacing ?? 'comfortable') as ThemeConfig['sectionSpacing'],
    backgroundImageUrl: String(row.background_image_url ?? row.backgroundImageUrl ?? ''),
    backgroundVideoUrl: String(row.background_video_url ?? row.backgroundVideoUrl ?? ''),
    globalAnimationsEnabled: Boolean(row.global_animations_enabled ?? row.globalAnimationsEnabled ?? true),
  };
}

function mapPage(row: Record<string, unknown>): SitePage {
  return {
    id: String(row.id || ''),
    title: String(row.title || ''),
    slug: String(row.slug || ''),
    description: String(row.description || ''),
    sortOrder: Number(row.sort_order ?? row.sortOrder ?? 0),
    isVisible: Boolean(row.is_visible ?? row.isVisible ?? true),
    isHome: Boolean(row.is_home ?? row.isHome ?? false),
    backgroundColor: String(row.background_color ?? row.backgroundColor ?? ''),
    backgroundImageUrl: String(row.background_image_url ?? row.backgroundImageUrl ?? ''),
    themeId: (row.theme_id ?? row.themeId ?? null) as string | null,
  };
}

function mapSection(row: Record<string, unknown>): SiteSection {
  return {
    id: String(row.id || ''),
    pageId: String(row.page_id ?? row.pageId ?? ''),
    sectionType: (row.section_type ?? row.sectionType ?? 'custom_text') as SiteSection['sectionType'],
    title: String(row.title || ''),
    subtitle: String(row.subtitle || ''),
    sortOrder: Number(row.sort_order ?? row.sortOrder ?? 0),
    isEnabled: Boolean(row.is_enabled ?? row.isEnabled ?? true),
    isVisible: Boolean(row.is_visible ?? row.isVisible ?? true),
    layout: (row.layout ?? 'centered') as SiteSection['layout'],
    heightMode: (row.height_mode ?? row.heightMode ?? 'screen') as SiteSection['heightMode'],
    backgroundType: (row.background_type ?? row.backgroundType ?? 'gradient') as SiteSection['backgroundType'],
    backgroundValue: String(row.background_value ?? row.backgroundValue ?? ''),
    backgroundImageUrl: String(row.background_image_url ?? row.backgroundImageUrl ?? ''),
    backgroundVideoUrl: String(row.background_video_url ?? row.backgroundVideoUrl ?? ''),
    buttonText: String(row.button_text ?? row.buttonText ?? ''),
    buttonUrl: String(row.button_url ?? row.buttonUrl ?? ''),
    animationPreset: (row.animation_preset ?? row.animationPreset ?? 'fade-up') as SiteSection['animationPreset'],
    styleConfig: ((row.style_config ?? row.styleConfig ?? {}) as SiteSection['styleConfig']),
    config: ((row.config ?? {}) as SiteSection['config']),
  };
}

function mapAnimation(row: Record<string, unknown>): AnimationSetting {
  return {
    id: String(row.id || ''),
    animationKey: (row.animation_key ?? row.animationKey) as AnimationSetting['animationKey'],
    label: String(row.label || ''),
    isEnabled: Boolean(row.is_enabled ?? row.isEnabled ?? true),
    speed: Number(row.speed ?? 1),
    intensity: Number(row.intensity ?? 50),
    duration: Number(row.duration ?? 3),
    color: String(row.color ?? '#fb7185'),
    respectReducedMotion: Boolean(row.respect_reduced_motion ?? row.respectReducedMotion ?? true),
  };
}

function mapMusic(row: Record<string, unknown> | null): MusicSettings {
  if (!row) return createDefaultBuilderState().music;
  return {
    id: String(row.id || 'music-1'),
    isEnabled: Boolean(row.is_enabled ?? row.isEnabled ?? true),
    trackTitle: String(row.track_title ?? row.trackTitle ?? 'Romantic Instrumental'),
    trackUrl: String(row.track_url ?? row.trackUrl ?? ''),
    storagePath: String(row.storage_path ?? row.storagePath ?? ''),
    volume: Number(row.volume ?? 0.55),
    autoplayPreferred: Boolean(row.autoplay_preferred ?? row.autoplayPreferred ?? false),
    showControls: Boolean(row.show_controls ?? row.showControls ?? true),
    soundEffectsEnabled: Boolean(row.sound_effects_enabled ?? row.soundEffectsEnabled ?? true),
    celebrationSfxUrl: String(row.celebration_sfx_url ?? row.celebrationSfxUrl ?? ''),
    sectionTracks: ((row.section_tracks ?? row.sectionTracks ?? {}) as Record<string, string>),
  };
}

function mapMedia(row: Record<string, unknown>): MediaItem {
  return {
    id: String(row.id || ''),
    fileName: String(row.file_name ?? row.fileName ?? ''),
    originalName: String(row.original_name ?? row.originalName ?? ''),
    bucketName: (row.bucket_name ?? row.bucketName ?? 'birthday-images') as MediaItem['bucketName'],
    storagePath: String(row.storage_path ?? row.storagePath ?? ''),
    publicUrl: String(row.public_url ?? row.publicUrl ?? ''),
    mediaType: (row.media_type ?? row.mediaType ?? 'image') as MediaItem['mediaType'],
    mimeType: String(row.mime_type ?? row.mimeType ?? 'image/jpeg'),
    fileSizeBytes: Number(row.file_size_bytes ?? row.fileSizeBytes ?? 0),
    category: (row.category ?? 'memories') as MediaItem['category'],
    caption: String(row.caption ?? ''),
    memoryDate: String(row.memory_date ?? row.memoryDate ?? ''),
    description: String(row.description ?? ''),
    usedIn: Array.isArray(row.used_in ?? row.usedIn) ? ((row.used_in ?? row.usedIn) as string[]) : [],
    sortOrder: Number(row.sort_order ?? row.sortOrder ?? 0),
    createdAt: String(row.created_at ?? row.createdAt ?? new Date().toISOString()),
  };
}

function normalizeSnapshot(raw: Record<string, unknown>): SiteSnapshot {
  const defaults = createDefaultBuilderState();
  const settings = raw.settings
    ? mapSnakeToCamelSettings(raw.settings as Record<string, unknown>)
    : defaults.settings;

  const themes = Array.isArray(raw.themes) && raw.themes.length > 0
    ? (raw.themes as Record<string, unknown>[]).map(mapTheme)
    : defaults.themes;

  const pages = Array.isArray(raw.pages) && raw.pages.length > 0
    ? (raw.pages as Record<string, unknown>[]).map(mapPage).sort((a, b) => a.sortOrder - b.sortOrder)
    : defaults.pages;

  const sections = Array.isArray(raw.sections) && raw.sections.length > 0
    ? (raw.sections as Record<string, unknown>[]).map(mapSection).sort((a, b) => a.sortOrder - b.sortOrder)
    : defaults.sections;

  const animations = Array.isArray(raw.animations) && raw.animations.length > 0
    ? (raw.animations as Record<string, unknown>[]).map(mapAnimation)
    : defaults.animations;

  const music = raw.music ? mapMusic(raw.music as Record<string, unknown>) : defaults.music;

  const mediaLibrary = Array.isArray(raw.mediaLibrary)
    ? (raw.mediaLibrary as Record<string, unknown>[])
        .map(mapMedia)
        .sort(
          (a, b) =>
            a.sortOrder - b.sortOrder ||
            (Date.parse(a.createdAt || '') || 0) - (Date.parse(b.createdAt || '') || 0)
        )
    : defaults.mediaLibrary;

  return { settings, themes, pages, sections, animations, music, mediaLibrary };
}

function loadLocalDraft(): BuilderState {
  try {
    const raw = localStorage.getItem(LOCAL_DRAFT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as BuilderState;
      const existingSections = parsed.sections || [];
      const needsBuiltInStage =
        !existingSections.some((s) => s.sectionType === 'video_surprise') ||
        !existingSections.some(
          (s) => s.sectionType === 'gallery' && s.config?.galleryCategory === 'memories_2'
        ) ||
        !existingSections.some((s) => s.config?.stageVariant === 'proposal') ||
        !existingSections.some((s) => s.config?.stageVariant === 'confession') ||
        existingSections.some(
          (s) => s.config?.stageVariant === 'confession' && s.config.confessionNoText === undefined
        );
      if (needsBuiltInStage) {
        parsed.sections = ensureBuiltInStages(existingSections, false);
        localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify(parsed));
        localStorage.setItem(LOCAL_VIDEO_STAGE_MIGRATED_KEY, '1');
      }
      parsed.birthdayWishes = loadLocalWishes();
      return parsed;
    }
  } catch {
    // ignore parse error
  }
  const initial = createDefaultBuilderState();
  try {
    localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify(initial));
    localStorage.setItem(LOCAL_VIDEO_STAGE_MIGRATED_KEY, '1');
  } catch {
    // ignore storage quota
  }
  return initial;
}

function saveLocalDraft(state: BuilderState) {
  try {
    localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export const siteService = {
  async fetchPublicBundle(): Promise<PublicBundleResponse> {
    if (!isSupabaseConfigured || !supabase) {
      try {
        const rawPub = localStorage.getItem(LOCAL_PUBLISHED_KEY);
        if (rawPub) {
          const parsedPub = JSON.parse(rawPub) as PublicBundleResponse;
          const pubSections = parsedPub.snapshot?.sections || [];
          const needsPubStage =
            Boolean(parsedPub.snapshot) &&
            (!pubSections.some((s) => s.sectionType === 'video_surprise') ||
              !pubSections.some(
                (s) => s.sectionType === 'gallery' && s.config?.galleryCategory === 'memories_2'
              ) ||
              !pubSections.some((s) => s.config?.stageVariant === 'proposal') ||
              !pubSections.some((s) => s.config?.stageVariant === 'confession') ||
              pubSections.some(
                (s) => s.config?.stageVariant === 'confession' && s.config.confessionNoText === undefined
              ));
          if (parsedPub.snapshot && needsPubStage) {
            parsedPub.snapshot.sections = ensureBuiltInStages(pubSections, false);
            localStorage.setItem(LOCAL_PUBLISHED_KEY, JSON.stringify(parsedPub));
            localStorage.setItem('bsb_migrated_pub_video_v1', '1');
          }
          return parsedPub;
        }
      } catch {
        // ignore
      }
      const def = createDefaultBuilderState();
      const initialBundle: PublicBundleResponse = {
        status: 'published',
        versionNumber: 1,
        publishedAt: def.settings.updatedAt,
        websiteTitle: def.settings.websiteTitle,
        securityMeta: def.securityMeta,
        snapshot: {
          settings: def.settings,
          themes: def.themes,
          pages: def.pages,
          sections: def.sections,
          animations: def.animations,
          music: def.music,
          mediaLibrary: def.mediaLibrary,
        },
      };
      try {
        localStorage.setItem(LOCAL_PUBLISHED_KEY, JSON.stringify(initialBundle));
        localStorage.setItem('bsb_migrated_pub_video_v1', '1');
      } catch {
        // ignore
      }
      return initialBundle;
    }

    const { data, error } = await supabase.rpc('get_public_site_bundle');
    if (error || !data) {
      throw new Error(error?.message || 'Unable to load published website.');
    }

    const payload = data as Record<string, unknown>;
    const status = String(payload.status || 'unpublished') as PublicBundleResponse['status'];
    if (status !== 'published' || !payload.snapshot) {
      return {
        status,
        websiteTitle: String(payload.websiteTitle || 'Birthday Surprise'),
        maintenanceMessage: String(payload.maintenanceMessage || ''),
      };
    }

    const sec = (payload.securityMeta || {}) as Record<string, unknown>;
    const normalizedSnapshot = normalizeSnapshot(payload.snapshot as Record<string, unknown>);
    const syncedSnapshot: SiteSnapshot = {
      ...normalizedSnapshot,
      sections: ensureBuiltInStages(normalizedSnapshot.sections, true),
    };
    return {
      status: 'published',
      versionNumber: Number(payload.versionNumber || 1),
      publishedAt: String(payload.publishedAt || ''),
      securityMeta: {
        passwordProtectionEnabled: Boolean(sec.passwordProtectionEnabled ?? true),
        accessMethod: (sec.accessMethod ?? 'pin_keypad') as SecurityMeta['accessMethod'],
        publicAccessMode: (sec.publicAccessMode ?? 'pin_protected') as SecurityMeta['publicAccessMode'],
        sessionTimeoutMinutes: Number(sec.sessionTimeoutMinutes ?? 120),
      },
      snapshot: syncedSnapshot,
    };
  },

  async verifyPin(pin: string): Promise<{ valid: boolean; error?: string }> {
    if (!isSupabaseConfigured || !supabase) {
      const expectedDigest = localStorage.getItem(LOCAL_PIN_HASH_KEY) || DEFAULT_LOCAL_PIN_DIGEST;
      const candidateDigest = await hashPinDigest(pin);
      return { valid: candidateDigest === expectedDigest };
    }

    const { data, error } = await supabase.rpc('verify_website_pin', { p_pin: pin.trim() });
    if (error) {
      return { valid: false, error: error.message };
    }
    const result = data as { valid?: boolean } | null;
    return { valid: Boolean(result?.valid) };
  },

  async fetchAdminBuilderState(): Promise<BuilderState> {
    if (!isSupabaseConfigured || !supabase) {
      return loadLocalDraft();
    }

    const [
      settingsRes,
      themesRes,
      pagesRes,
      sectionsRes,
      animsRes,
      musicRes,
      mediaRes,
      secRes,
      versionsRes,
      logsRes,
      wishesRes,
    ] = await Promise.all([
      supabase.from('website_settings').select('*').limit(1).maybeSingle(),
      supabase.from('themes').select('*').order('created_at', { ascending: true }),
      supabase.from('pages').select('*').order('sort_order', { ascending: true }),
      supabase.from('sections').select('*').order('sort_order', { ascending: true }),
      supabase.from('animations').select('*').order('animation_key', { ascending: true }),
      supabase.from('music_settings').select('*').limit(1).maybeSingle(),
      supabase
        .from('media_library')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true }),
      supabase
        .from('security_settings')
        .select('password_protection_enabled, access_method, public_access_mode, session_timeout_minutes')
        .limit(1)
        .maybeSingle(),
      supabase.from('published_versions').select('*').order('published_at', { ascending: false }).limit(20),
      supabase.from('activity_logs').select('*').order('created_at', { ascending: false }).limit(30),
      supabase.from('birthday_wishes').select('*').order('created_at', { ascending: false }).limit(100),
    ]);

    const defaults = createDefaultBuilderState();

    const settings = settingsRes.data
      ? mapSnakeToCamelSettings(settingsRes.data as Record<string, unknown>)
      : defaults.settings;

    const themes = themesRes.data && themesRes.data.length > 0
      ? themesRes.data.map((r) => mapTheme(r as Record<string, unknown>))
      : defaults.themes;

    const pages = pagesRes.data && pagesRes.data.length > 0
      ? pagesRes.data.map((r) => mapPage(r as Record<string, unknown>))
      : defaults.pages;

    const rawSections = sectionsRes.data && sectionsRes.data.length > 0
      ? sectionsRes.data.map((r) => mapSection(r as Record<string, unknown>))
      : defaults.sections;

    const sections = ensureBuiltInStages(rawSections, true);

    const animations = animsRes.data && animsRes.data.length > 0
      ? animsRes.data.map((r) => mapAnimation(r as Record<string, unknown>))
      : defaults.animations;

    const music = mapMusic((musicRes.data as Record<string, unknown>) || null);

    const mediaLibrary = mediaRes.data
      ? mediaRes.data.map((r) => mapMedia(r as Record<string, unknown>))
      : [];

    const securityMeta: SecurityMeta = secRes.data
      ? {
          passwordProtectionEnabled: Boolean(secRes.data.password_protection_enabled),
          accessMethod: secRes.data.access_method,
          publicAccessMode: secRes.data.public_access_mode,
          sessionTimeoutMinutes: secRes.data.session_timeout_minutes,
        }
      : defaults.securityMeta;

    const publishedVersions: PublishedVersion[] = (versionsRes.data || []).map((v) => ({
      id: v.id,
      versionNumber: v.version_number,
      snapshot: normalizeSnapshot((v.snapshot || {}) as Record<string, unknown>),
      publishedAt: v.published_at,
      notes: v.notes || '',
      isCurrent: Boolean(v.is_current),
    }));

    const activityLogs: ActivityLog[] = (logsRes.data || []).map((l) => ({
      id: l.id,
      actorEmail: l.actor_email,
      action: l.action,
      entityType: l.entity_type,
      entityId: l.entity_id || '',
      details: (l.details || {}) as Record<string, unknown>,
      createdAt: l.created_at,
    }));

    const birthdayWishes: BirthdayWish[] = wishesRes.error || !wishesRes.data
      ? []
      : wishesRes.data.map((w) => ({
          id: String(w.id),
          wishText: String(w.wish_text || ''),
          senderName: String(w.sender_name || ''),
          createdAt: String(w.created_at || new Date().toISOString()),
        }));

    return {
      settings,
      themes,
      pages,
      sections,
      animations,
      music,
      mediaLibrary,
      securityMeta,
      publishedVersions,
      activityLogs,
      birthdayWishes,
    };
  },

  async saveDraft(state: BuilderState, actorEmail: string, actionLabel = 'saved_draft'): Promise<{ state: BuilderState; error: string | null }> {
    const updatedState: BuilderState = {
      ...state,
      settings: {
        ...state.settings,
        hasUnpublishedChanges: true,
        updatedAt: new Date().toISOString(),
      },
      activityLogs: [
        {
          id: `log-${Date.now()}`,
          actorEmail,
          action: actionLabel,
          entityType: 'draft',
          entityId: state.settings.id,
          details: { timestamp: new Date().toISOString() },
          createdAt: new Date().toISOString(),
        },
        ...state.activityLogs.slice(0, 29),
      ],
    };

    if (!isSupabaseConfigured || !supabase) {
      saveLocalDraft(updatedState);
      return { state: updatedState, error: null };
    }

    try {
      // 1. Update website_settings
      const s = updatedState.settings;
      const { error: settingsErr } = await supabase
        .from('website_settings')
        .update({
          person_full_name: s.personFullName,
          nickname: s.nickname,
          website_title: s.websiteTitle,
          website_description: s.websiteDescription,
          welcome_message: s.welcomeMessage,
          birthday_date: s.birthdayDate || null,
          logo_url: s.logoUrl,
          favicon_url: s.faviconUrl,
          default_theme_id: s.defaultThemeId || null,
          website_status: s.websiteStatus,
          is_published: s.isPublished,
          social_image_url: s.socialImageUrl,
          seo_title: s.seoTitle,
          seo_description: s.seoDescription,
          og_image_url: s.ogImageUrl,
          custom_css: s.customCss,
          loading_screen_enabled: s.loadingScreenEnabled,
          loading_screen_text: s.loadingScreenText,
          maintenance_mode: s.maintenanceMode,
          maintenance_message: s.maintenanceMessage,
          error_page_title: s.errorPageTitle,
          error_page_message: s.errorPageMessage,
          has_unpublished_changes: true,
        })
        .eq('id', s.id);
      if (settingsErr) throw settingsErr;

      // 2. Upsert themes
      for (const t of updatedState.themes) {
        const { error: themeErr } = await supabase.from('themes').upsert({
          id: t.id,
          slug: t.slug,
          name: t.name,
          is_preset: t.isPreset,
          is_active: t.isActive,
          primary_color: t.primaryColor,
          secondary_color: t.secondaryColor,
          background_color: t.backgroundColor,
          text_color: t.textColor,
          accent_color: t.accentColor,
          gradient_from: t.gradientFrom,
          gradient_to: t.gradientTo,
          font_family: t.fontFamily,
          body_font_family: t.bodyFontFamily,
          font_size_scale: t.fontSizeScale,
          heading_style: t.headingStyle,
          button_style: t.buttonStyle,
          border_radius: t.borderRadius,
          shadow_intensity: t.shadowIntensity,
          section_spacing: t.sectionSpacing,
          background_image_url: t.backgroundImageUrl,
          background_video_url: t.backgroundVideoUrl,
          global_animations_enabled: t.globalAnimationsEnabled,
        });
        if (themeErr) throw themeErr;
      }

      // 3. Sync pages (delete removed, upsert current)
      const pageIds = updatedState.pages.map((p) => p.id);
      if (pageIds.length > 0) {
        await supabase.from('pages').delete().not('id', 'in', `(${pageIds.join(',')})`);
      }
      for (const p of updatedState.pages) {
        const { error: pageErr } = await supabase.from('pages').upsert({
          id: p.id,
          title: p.title,
          slug: p.slug,
          description: p.description,
          sort_order: p.sortOrder,
          is_visible: p.isVisible,
          is_home: p.isHome,
          background_color: p.backgroundColor,
          background_image_url: p.backgroundImageUrl,
          theme_id: p.themeId,
        });
        if (pageErr) throw pageErr;
      }

      // 4. Sync sections (delete removed, upsert current)
      const secIds = updatedState.sections.map((sec) => sec.id);
      if (secIds.length > 0) {
        await supabase.from('sections').delete().not('id', 'in', `(${secIds.join(',')})`);
      }
      for (const sec of updatedState.sections) {
        const { error: secErr } = await supabase.from('sections').upsert({
          id: sec.id,
          page_id: sec.pageId,
          section_type: sec.sectionType,
          title: sec.title,
          subtitle: sec.subtitle,
          sort_order: sec.sortOrder,
          is_enabled: sec.isEnabled,
          is_visible: sec.isVisible,
          layout: sec.layout,
          height_mode: sec.heightMode,
          background_type: sec.backgroundType,
          background_value: sec.backgroundValue,
          background_image_url: sec.backgroundImageUrl,
          background_video_url: sec.backgroundVideoUrl,
          button_text: sec.buttonText,
          button_url: sec.buttonUrl,
          animation_preset: sec.animationPreset,
          style_config: sec.styleConfig,
          config: sec.config,
        });
        if (secErr) throw secErr;
      }

      // 5. Upsert animations
      for (const anim of updatedState.animations) {
        const { error: animErr } = await supabase.from('animations').upsert({
          id: anim.id,
          animation_key: anim.animationKey,
          label: anim.label,
          is_enabled: anim.isEnabled,
          speed: anim.speed,
          intensity: anim.intensity,
          duration: anim.duration,
          color: anim.color,
          respect_reduced_motion: anim.respectReducedMotion,
        });
        if (animErr) throw animErr;
      }

      // 6. Update music_settings
      const m = updatedState.music;
      const { error: musicErr } = await supabase
        .from('music_settings')
        .update({
          is_enabled: m.isEnabled,
          track_title: m.trackTitle,
          track_url: m.trackUrl,
          storage_path: m.storagePath,
          volume: m.volume,
          autoplay_preferred: m.autoplayPreferred,
          show_controls: m.showControls,
          sound_effects_enabled: m.soundEffectsEnabled,
          celebration_sfx_url: m.celebrationSfxUrl,
          section_tracks: m.sectionTracks,
        })
        .eq('id', m.id);
      if (musicErr) throw musicErr;

      // 7. Update media metadata (captions, dates, descriptions, order)
      for (const ml of updatedState.mediaLibrary) {
        await supabase
          .from('media_library')
          .update({
            caption: ml.caption,
            memory_date: ml.memoryDate,
            description: ml.description,
            category: ml.category,
            sort_order: ml.sortOrder,
          })
          .eq('id', ml.id);
      }

      // 8. Update security_settings non-PIN fields
      await supabase.from('security_settings').update({
        password_protection_enabled: updatedState.securityMeta.passwordProtectionEnabled,
        access_method: updatedState.securityMeta.accessMethod,
        public_access_mode: updatedState.securityMeta.publicAccessMode,
        session_timeout_minutes: updatedState.securityMeta.sessionTimeoutMinutes,
      }).neq('id', '00000000-0000-0000-0000-000000000000');

      // 9. Log activity
      await supabase.from('activity_logs').insert({
        actor_email: actorEmail,
        action: actionLabel,
        entity_type: 'website',
        entity_id: s.id,
        details: { updated_at: new Date().toISOString() },
      });

      return { state: updatedState, error: null };
    } catch (err) {
      return {
        state,
        error: err instanceof Error ? err.message : 'Failed to save draft to Supabase.',
      };
    }
  },

  async publishWebsite(
    state: BuilderState,
    notes: string,
    actorEmail: string
  ): Promise<{ state: BuilderState; error: string | null }> {
    // First ensure draft is saved
    const saved = await this.saveDraft(state, actorEmail, 'pre_publish_save');
    if (saved.error) return saved;

    const current = saved.state;

    if (!isSupabaseConfigured || !supabase) {
      const nextVersionNum = (current.publishedVersions[0]?.versionNumber || 0) + 1;
      const snapshot: SiteSnapshot = {
        settings: {
          ...current.settings,
          isPublished: true,
          websiteStatus: 'published',
          hasUnpublishedChanges: false,
          updatedAt: new Date().toISOString(),
        },
        themes: current.themes,
        pages: current.pages,
        sections: current.sections,
        animations: current.animations,
        music: current.music,
        mediaLibrary: current.mediaLibrary,
      };
      const newVersion: PublishedVersion = {
        id: `ver-${Date.now()}`,
        versionNumber: nextVersionNum,
        snapshot,
        publishedAt: new Date().toISOString(),
        notes: notes || `Version ${nextVersionNum}`,
        isCurrent: true,
      };
      const nextState: BuilderState = {
        ...current,
        settings: snapshot.settings,
        publishedVersions: [
          newVersion,
          ...current.publishedVersions.map((v) => ({ ...v, isCurrent: false })),
        ],
        activityLogs: [
          {
            id: `log-${Date.now()}`,
            actorEmail,
            action: 'published_local_preview',
            entityType: 'published_versions',
            entityId: newVersion.id,
            details: { versionNumber: nextVersionNum, notes },
            createdAt: new Date().toISOString(),
          },
          ...current.activityLogs,
        ],
      };

      const pubBundle: PublicBundleResponse = {
        status: snapshot.settings.maintenanceMode ? 'maintenance' : 'published',
        versionNumber: nextVersionNum,
        publishedAt: newVersion.publishedAt,
        websiteTitle: snapshot.settings.websiteTitle,
        maintenanceMessage: snapshot.settings.maintenanceMessage,
        securityMeta: current.securityMeta,
        snapshot,
      };
      saveLocalDraft(nextState);
      localStorage.setItem(LOCAL_PUBLISHED_KEY, JSON.stringify(pubBundle));
      return { state: nextState, error: null };
    }

    const { error } = await supabase.rpc('publish_website_snapshot', { p_notes: notes });
    if (error) {
      return { state: current, error: error.message };
    }

    const refreshed = await this.fetchAdminBuilderState();
    return { state: refreshed, error: null };
  },

  async unpublishWebsite(state: BuilderState, actorEmail: string): Promise<{ state: BuilderState; error: string | null }> {
    const nextState: BuilderState = {
      ...state,
      settings: {
        ...state.settings,
        isPublished: false,
        websiteStatus: 'unpublished',
        updatedAt: new Date().toISOString(),
      },
    };

    if (!isSupabaseConfigured || !supabase) {
      saveLocalDraft(nextState);
      localStorage.setItem(
        LOCAL_PUBLISHED_KEY,
        JSON.stringify({ status: 'unpublished', websiteTitle: nextState.settings.websiteTitle })
      );
      return { state: nextState, error: null };
    }

    const { error } = await supabase
      .from('website_settings')
      .update({ is_published: false, website_status: 'unpublished' })
      .eq('id', state.settings.id);
    if (error) return { state, error: error.message };

    await supabase.from('activity_logs').insert({
      actor_email: actorEmail,
      action: 'unpublished_website',
      entity_type: 'website_settings',
      entity_id: state.settings.id,
      details: {},
    });

    return { state: nextState, error: null };
  },

  async restoreVersion(
    state: BuilderState,
    version: PublishedVersion,
    actorEmail: string
  ): Promise<{ state: BuilderState; error: string | null }> {
    const restored: BuilderState = {
      ...state,
      settings: { ...version.snapshot.settings, hasUnpublishedChanges: true },
      themes: version.snapshot.themes,
      pages: version.snapshot.pages,
      sections: version.snapshot.sections,
      animations: version.snapshot.animations,
      music: version.snapshot.music,
      mediaLibrary: version.snapshot.mediaLibrary,
    };
    return this.saveDraft(restored, actorEmail, `restored_v${version.versionNumber}_to_draft`);
  },

  async updatePin(newPin: string): Promise<{ error: string | null }> {
    if (!newPin || newPin.trim().length < 4) {
      return { error: 'Secret PIN must be at least 4 characters.' };
    }

    if (!isSupabaseConfigured || !supabase) {
      const digest = await hashPinDigest(newPin);
      localStorage.setItem(LOCAL_PIN_HASH_KEY, digest);
      return { error: null };
    }

    const { error } = await supabase.rpc('update_website_pin', { p_new_pin: newPin.trim() });
    if (error) {
      return { error: error.message };
    }
    return { error: null };
  },

  async submitBirthdayWish(
    wishText: string,
    senderName = ''
  ): Promise<{ wish: BirthdayWish | null; error: string | null }> {
    const clean = wishText.trim();
    if (!clean) {
      return { wish: null, error: 'Please write your birthday wish first.' };
    }

    if (!isSupabaseConfigured || !supabase) {
      const wish: BirthdayWish = {
        id: `wish-${Date.now()}`,
        wishText: clean,
        senderName: senderName.trim(),
        createdAt: new Date().toISOString(),
      };
      const existing = loadLocalWishes();
      try {
        localStorage.setItem(LOCAL_WISHES_KEY, JSON.stringify([wish, ...existing]));
      } catch {
        // ignore storage quota
      }
      return { wish, error: null };
    }

    const { data, error } = await supabase.rpc('submit_birthday_wish', {
      p_wish_text: clean,
      p_sender_name: senderName.trim(),
    });
    if (error) {
      return { wish: null, error: error.message };
    }

    return {
      wish: {
        id: String(data || crypto.randomUUID()),
        wishText: clean,
        senderName: senderName.trim(),
        createdAt: new Date().toISOString(),
      },
      error: null,
    };
  },

  async fetchBirthdayWishes(): Promise<{ wishes: BirthdayWish[]; error: string | null }> {
    if (!isSupabaseConfigured || !supabase) {
      return { wishes: loadLocalWishes(), error: null };
    }

    const { data, error } = await supabase
      .from('birthday_wishes')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) {
      return { wishes: [], error: error.message };
    }

    return {
      wishes: (data || []).map((w) => ({
        id: String(w.id),
        wishText: String(w.wish_text || ''),
        senderName: String(w.sender_name || ''),
        createdAt: String(w.created_at || new Date().toISOString()),
      })),
      error: null,
    };
  },

  async deleteBirthdayWish(id: string): Promise<{ error: string | null }> {
    if (!isSupabaseConfigured || !supabase) {
      const next = loadLocalWishes().filter((w) => w.id !== id);
      try {
        localStorage.setItem(LOCAL_WISHES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return { error: null };
    }

    const { error } = await supabase.from('birthday_wishes').delete().eq('id', id);
    return { error: error ? error.message : null };
  },
};
