export type WebsiteStatus = 'draft' | 'published' | 'unpublished' | 'maintenance';

export type SectionType =
  | 'welcome'
  | 'password'
  | 'gift_reveal'
  | 'celebration'
  | 'love_letter'
  | 'gallery'
  | 'final_surprise'
  | 'video_surprise'
  | 'custom_text'
  | 'media_showcase'
  | 'quote_banner';

export type BackgroundType = 'solid' | 'gradient' | 'image' | 'video';

export type MediaBucket =
  | 'birthday-images'
  | 'birthday-videos'
  | 'birthday-audio'
  | 'website-assets';

export type MediaType = 'image' | 'video' | 'audio' | 'asset';

export type AccessMethod = 'pin_keypad' | 'passphrase';
export type PublicAccessMode = 'public' | 'pin_protected' | 'private_admin_only';

export interface WebsiteSettings {
  id: string;
  personFullName: string;
  nickname: string;
  websiteTitle: string;
  websiteDescription: string;
  welcomeMessage: string;
  birthdayDate: string;
  logoUrl: string;
  faviconUrl: string;
  defaultThemeId: string;
  websiteStatus: WebsiteStatus;
  isPublished: boolean;
  socialImageUrl: string;
  seoTitle: string;
  seoDescription: string;
  ogImageUrl: string;
  customCss: string;
  loadingScreenEnabled: boolean;
  loadingScreenText: string;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  errorPageTitle: string;
  errorPageMessage: string;
  hasUnpublishedChanges: boolean;
  updatedAt: string;
}

export interface ThemeConfig {
  id: string;
  slug: string;
  name: string;
  isPreset: boolean;
  isActive: boolean;
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
  accentColor: string;
  gradientFrom: string;
  gradientTo: string;
  fontFamily: string;
  bodyFontFamily: string;
  fontSizeScale: number;
  headingStyle: 'editorial' | 'classic' | 'minimal' | 'modern';
  buttonStyle: 'soft-rounded' | 'pill' | 'sharp';
  borderRadius: string;
  shadowIntensity: 'none' | 'soft' | 'medium';
  sectionSpacing: 'compact' | 'comfortable' | 'spacious';
  backgroundImageUrl: string;
  backgroundVideoUrl: string;
  globalAnimationsEnabled: boolean;
}

export interface SitePage {
  id: string;
  title: string;
  slug: string;
  description: string;
  sortOrder: number;
  isVisible: boolean;
  isHome: boolean;
  backgroundColor: string;
  backgroundImageUrl: string;
  themeId: string | null;
}

export interface SectionStyleConfig {
  textAlign?: 'left' | 'center' | 'right';
  customTextColor?: string;
  overlayOpacity?: number;
  paddingScale?: 'compact' | 'normal' | 'spacious';
  bgPosX?: number;
  bgPosY?: number;
  bgZoom?: number;
  bgMobilePosX?: number;
  bgMobilePosY?: number;
  bgMobileZoom?: number;
}

export interface SectionConfig {
  // Welcome
  kicker?: string;
  showMusicPrompt?: boolean;
  // Password
  hintText?: string;
  errorMessage?: string;
  // Gift Reveal
  giftImageUrl?: string;
  openGiftButtonText?: string;
  revealedHeading?: string;
  revealedText?: string;
  // Celebration
  cakePrompt?: string;
  wishGrantedText?: string;
  candleCount?: number;
  // Love Letter
  letterHeading?: string;
  letterBody?: string;
  letterClosing?: string;
  typingAnimation?: boolean;
  // Gallery
  columns?: 2 | 3 | 4;
  galleryCategory?: string;
  // Final Surprise
  hiddenTitle?: string;
  hiddenMessage?: string;
  spotlightImageUrl?: string;
  spotlightVideoUrl?: string;
  finalOpenedMusicUrl?: string;
  nextStageButtonText?: string;
  videoButtonText?: string;
  // Video Surprise Page
  videoUrl?: string;
  videoPosterUrl?: string;
  autoPauseMusic?: boolean;
  // Custom / Proposal & Confession sections
  stageVariant?: 'proposal' | 'confession';
  proposalYesText?: string;
  proposalNoText?: string;
  proposalAcceptedTitle?: string;
  proposalAcceptedMessage?: string;
  proposalAcceptedMusicUrl?: string;
  confessionAcceptText?: string;
  confessionNoText?: string;
  confessionAcceptedTitle?: string;
  confessionAcceptedMessage?: string;
  confessionAcceptedMusicUrl?: string;
  bodyContent?: string;
  quoteAuthor?: string;
  mediaUrl?: string;
  mediaKind?: 'image' | 'video';
}

export interface SiteSection {
  id: string;
  pageId: string;
  sectionType: SectionType;
  title: string;
  subtitle: string;
  sortOrder: number;
  isEnabled: boolean;
  isVisible: boolean;
  layout: 'centered' | 'split' | 'masonry' | 'banner';
  heightMode: 'screen' | 'auto' | 'compact';
  backgroundType: BackgroundType;
  backgroundValue: string;
  backgroundImageUrl: string;
  backgroundVideoUrl: string;
  buttonText: string;
  buttonUrl: string;
  animationPreset: 'fade-up' | 'scale-in' | 'none';
  styleConfig: SectionStyleConfig;
  config: SectionConfig;
}

export interface MediaItem {
  id: string;
  fileName: string;
  originalName: string;
  bucketName: MediaBucket;
  storagePath: string;
  publicUrl: string;
  mediaType: MediaType;
  mimeType: string;
  fileSizeBytes: number;
  category: 'memories' | 'memories_2' | 'hero' | 'music' | 'assets' | 'celebration';
  caption: string;
  memoryDate: string;
  description: string;
  usedIn: string[];
  sortOrder: number;
  createdAt: string;
}

export interface AnimationSetting {
  id: string;
  animationKey:
    | 'floating_hearts'
    | 'floating_balloons'
    | 'confetti'
    | 'stars'
    | 'sparkles'
    | 'gift_opening'
    | 'cake_animation'
    | 'text_reveal'
    | 'page_transitions'
    | 'background_particles';
  label: string;
  isEnabled: boolean;
  speed: number;
  intensity: number;
  duration: number;
  color: string;
  respectReducedMotion: boolean;
}

export interface MusicSettings {
  id: string;
  isEnabled: boolean;
  trackTitle: string;
  trackUrl: string;
  storagePath: string;
  volume: number;
  autoplayPreferred: boolean;
  showControls: boolean;
  soundEffectsEnabled: boolean;
  celebrationSfxUrl: string;
  sectionTracks: Record<string, string>;
}

export interface SecurityMeta {
  passwordProtectionEnabled: boolean;
  accessMethod: AccessMethod;
  publicAccessMode: PublicAccessMode;
  sessionTimeoutMinutes: number;
}

export interface PublishedVersion {
  id: string;
  versionNumber: number;
  snapshot: SiteSnapshot;
  publishedAt: string;
  notes: string;
  isCurrent: boolean;
}

export interface ActivityLog {
  id: string;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: string;
  details: Record<string, unknown>;
  createdAt: string;
}

export interface BirthdayWish {
  id: string;
  wishText: string;
  senderName: string;
  createdAt: string;
}

export interface SiteSnapshot {
  settings: WebsiteSettings;
  themes: ThemeConfig[];
  pages: SitePage[];
  sections: SiteSection[];
  animations: AnimationSetting[];
  music: MusicSettings;
  mediaLibrary: MediaItem[];
}

export interface BuilderState extends SiteSnapshot {
  securityMeta: SecurityMeta;
  publishedVersions: PublishedVersion[];
  activityLogs: ActivityLog[];
  birthdayWishes: BirthdayWish[];
}

export interface PublicBundleResponse {
  status: 'published' | 'unpublished' | 'maintenance' | 'private' | 'unconfigured';
  versionNumber?: number;
  publishedAt?: string;
  websiteTitle?: string;
  maintenanceMessage?: string;
  securityMeta?: SecurityMeta;
  snapshot?: SiteSnapshot;
}

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: 'super_admin' | 'admin' | 'editor';
  isDemo?: boolean;
}
