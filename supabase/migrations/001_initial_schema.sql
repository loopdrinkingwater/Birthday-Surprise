-- ============================================================================
-- 001_initial_schema.sql
-- Birthday Surprise Website Builder - Core PostgreSQL Schema (12 Tables)
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. admin_profiles
create table if not exists public.admin_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null default 'Site Owner',
  role text not null default 'admin' check (role in ('super_admin', 'admin', 'editor')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. themes
create table if not exists public.themes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  is_preset boolean not null default false,
  is_active boolean not null default false,
  primary_color text not null default '#be185d',
  secondary_color text not null default '#9d174d',
  background_color text not null default '#140c14',
  text_color text not null default '#fdf2f8',
  accent_color text not null default '#f59e0b',
  gradient_from text not null default '#2a1224',
  gradient_to text not null default '#0f0810',
  font_family text not null default 'Cormorant Garamond',
  body_font_family text not null default 'Plus Jakarta Sans',
  font_size_scale numeric(4,2) not null default 1.00,
  heading_style text not null default 'editorial',
  button_style text not null default 'soft-rounded',
  border_radius text not null default '16px',
  shadow_intensity text not null default 'soft',
  section_spacing text not null default 'comfortable',
  background_image_url text not null default '',
  background_video_url text not null default '',
  global_animations_enabled boolean not null default true,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. website_settings (singleton draft configuration row)
create table if not exists public.website_settings (
  id uuid primary key default gen_random_uuid(),
  person_full_name text not null default 'Laboni Ahmed',
  nickname text not null default 'Pakhi',
  website_title text not null default 'A Birthday Surprise For Pakhi',
  website_description text not null default 'A beautiful, emotional, interactive birthday surprise experience.',
  welcome_message text not null default 'Something Special Is Waiting For You...',
  birthday_date date,
  logo_url text not null default '',
  favicon_url text not null default '',
  default_theme_id uuid references public.themes(id) on delete set null,
  website_status text not null default 'published' check (website_status in ('draft', 'published', 'unpublished', 'maintenance')),
  is_published boolean not null default true,
  social_image_url text not null default '',
  seo_title text not null default 'A Birthday Surprise For Pakhi | Laboni Ahmed',
  seo_description text not null default 'A beautiful, emotional, interactive birthday surprise experience.',
  og_image_url text not null default '',
  custom_css text not null default '',
  loading_screen_enabled boolean not null default true,
  loading_screen_text text not null default 'Preparing your surprise...',
  maintenance_mode boolean not null default false,
  maintenance_message text not null default 'This surprise is currently being wrapped with love. Please check back shortly.',
  error_page_title text not null default 'Page Not Found',
  error_page_message text not null default 'The chapter you are looking for does not exist or is currently hidden.',
  has_unpublished_changes boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

-- 4. pages
create table if not exists public.pages (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text not null default '',
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  is_home boolean not null default false,
  background_color text not null default '',
  background_image_url text not null default '',
  theme_id uuid references public.themes(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_pages_sort_order on public.pages(sort_order);

-- 5. sections
create table if not exists public.sections (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.pages(id) on delete cascade,
  section_type text not null check (
    section_type in (
      'welcome',
      'password',
      'gift_reveal',
      'celebration',
      'love_letter',
      'gallery',
      'final_surprise',
      'video_surprise',
      'custom_text',
      'media_showcase',
      'quote_banner'
    )
  ),
  title text not null,
  subtitle text not null default '',
  sort_order integer not null default 0,
  is_enabled boolean not null default true,
  is_visible boolean not null default true,
  layout text not null default 'centered',
  height_mode text not null default 'screen',
  background_type text not null default 'gradient' check (background_type in ('solid', 'gradient', 'image', 'video')),
  background_value text not null default '',
  background_image_url text not null default '',
  background_video_url text not null default '',
  button_text text not null default '',
  button_url text not null default '',
  animation_preset text not null default 'fade-up',
  style_config jsonb not null default '{}'::jsonb,
  config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_sections_page_order on public.sections(page_id, sort_order);

-- 6. content_blocks
create table if not exists public.content_blocks (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references public.sections(id) on delete cascade,
  block_key text not null,
  block_type text not null default 'text' check (block_type in ('heading', 'subheading', 'text', 'rich_text', 'button', 'label', 'media', 'json')),
  label text not null default '',
  content_text text not null default '',
  content_json jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now(),
  unique(section_id, block_key)
);

create index if not exists idx_content_blocks_section on public.content_blocks(section_id, sort_order);

-- 7. media_library
create table if not exists public.media_library (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  original_name text not null,
  bucket_name text not null check (bucket_name in ('birthday-images', 'birthday-videos', 'birthday-audio', 'website-assets')),
  storage_path text not null,
  public_url text not null,
  media_type text not null check (media_type in ('image', 'video', 'audio', 'asset')),
  mime_type text not null,
  file_size_bytes bigint not null default 0,
  category text not null default 'memories',
  caption text not null default '',
  memory_date text not null default '',
  description text not null default '',
  used_in jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  uploaded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_media_library_type_order on public.media_library(media_type, sort_order);

-- 8. animations
create table if not exists public.animations (
  id uuid primary key default gen_random_uuid(),
  animation_key text not null unique,
  label text not null,
  is_enabled boolean not null default true,
  speed numeric(4,2) not null default 1.00,
  intensity integer not null default 50 check (intensity between 0 and 100),
  duration numeric(5,2) not null default 3.00,
  color text not null default '#f43f5e',
  respect_reduced_motion boolean not null default true,
  config jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 9. music_settings
create table if not exists public.music_settings (
  id uuid primary key default gen_random_uuid(),
  is_enabled boolean not null default true,
  track_title text not null default 'Romantic Instrumental',
  track_url text not null default '',
  storage_path text not null default '',
  volume numeric(3,2) not null default 0.55 check (volume >= 0 and volume <= 1),
  autoplay_preferred boolean not null default false,
  show_controls boolean not null default true,
  sound_effects_enabled boolean not null default true,
  celebration_sfx_url text not null default '',
  section_tracks jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 10. security_settings (PIN hash is NEVER readable by public/anon!)
create table if not exists public.security_settings (
  id uuid primary key default gen_random_uuid(),
  password_protection_enabled boolean not null default true,
  pin_hash text not null,
  access_method text not null default 'pin_keypad' check (access_method in ('pin_keypad', 'passphrase')),
  public_access_mode text not null default 'pin_protected' check (public_access_mode in ('public', 'pin_protected', 'private_admin_only')),
  session_timeout_minutes integer not null default 120,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

-- 11. published_versions
create table if not exists public.published_versions (
  id uuid primary key default gen_random_uuid(),
  version_number integer not null,
  snapshot jsonb not null,
  published_by uuid references auth.users(id) on delete set null,
  published_at timestamptz not null default now(),
  notes text not null default '',
  is_current boolean not null default false
);

create index if not exists idx_published_versions_current on public.published_versions(is_current, published_at desc);

-- 12. activity_logs
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  actor_email text not null default 'system',
  action text not null,
  entity_type text not null,
  entity_id text not null default '',
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_activity_logs_created on public.activity_logs(created_at desc);

-- Updated_at trigger helper
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_admin_profiles_updated on public.admin_profiles;
create trigger trg_admin_profiles_updated before update on public.admin_profiles for each row execute function public.touch_updated_at();

drop trigger if exists trg_themes_updated on public.themes;
create trigger trg_themes_updated before update on public.themes for each row execute function public.touch_updated_at();

drop trigger if exists trg_website_settings_updated on public.website_settings;
create trigger trg_website_settings_updated before update on public.website_settings for each row execute function public.touch_updated_at();

drop trigger if exists trg_pages_updated on public.pages;
create trigger trg_pages_updated before update on public.pages for each row execute function public.touch_updated_at();

drop trigger if exists trg_sections_updated on public.sections;
create trigger trg_sections_updated before update on public.sections for each row execute function public.touch_updated_at();

drop trigger if exists trg_content_blocks_updated on public.content_blocks;
create trigger trg_content_blocks_updated before update on public.content_blocks for each row execute function public.touch_updated_at();

drop trigger if exists trg_media_library_updated on public.media_library;
create trigger trg_media_library_updated before update on public.media_library for each row execute function public.touch_updated_at();

drop trigger if exists trg_animations_updated on public.animations;
create trigger trg_animations_updated before update on public.animations for each row execute function public.touch_updated_at();

drop trigger if exists trg_music_settings_updated on public.music_settings;
create trigger trg_music_settings_updated before update on public.music_settings for each row execute function public.touch_updated_at();

drop trigger if exists trg_security_settings_updated on public.security_settings;
create trigger trg_security_settings_updated before update on public.security_settings for each row execute function public.touch_updated_at();
