-- ============================================================================
-- 002_rls_policies_and_rpc.sql
-- Row Level Security Policies & Secure Server-Side RPC Functions
-- ============================================================================

alter table public.admin_profiles enable row level security;
alter table public.themes enable row level security;
alter table public.website_settings enable row level security;
alter table public.pages enable row level security;
alter table public.sections enable row level security;
alter table public.content_blocks enable row level security;
alter table public.media_library enable row level security;
alter table public.animations enable row level security;
alter table public.music_settings enable row level security;
alter table public.security_settings enable row level security;
alter table public.published_versions enable row level security;
alter table public.activity_logs enable row level security;

-- Helper: checks if the currently authenticated user is an authorized admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_profiles
    where id = auth.uid()
      and role in ('super_admin', 'admin', 'editor')
  );
$$;

-- Helper: checks if the currently authenticated user is a super_admin (SECURITY DEFINER avoids RLS recursion)
create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_profiles
    where id = auth.uid()
      and role = 'super_admin'
  );
$$;

-- Helper: safe admin bootstrap ONLY when zero admins exist yet
create or replace function public.bootstrap_first_admin(p_full_name text default 'Site Owner')
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid;
  v_email text;
  v_count integer;
begin
  v_uid := auth.uid();
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select count(*) into v_count from public.admin_profiles;
  if v_count > 0 then
    return exists (select 1 from public.admin_profiles where id = v_uid);
  end if;

  select email into v_email from auth.users where id = v_uid;
  insert into public.admin_profiles (id, email, full_name, role)
  values (v_uid, coalesce(v_email, 'admin@example.com'), coalesce(nullif(trim(p_full_name), ''), 'Site Owner'), 'super_admin')
  on conflict (id) do nothing;

  return true;
end;
$$;

-- RLS Policies: Draft & Admin Tables are strictly admin-only!
-- Public visitors NEVER read draft tables directly; they read only the published snapshot via RPC.

-- admin_profiles (uses SECURITY DEFINER helpers to prevent 42P17 infinite recursion)
drop policy if exists "Admins can view own and team profiles" on public.admin_profiles;
create policy "Admins can view own and team profiles"
  on public.admin_profiles for select
  using (id = auth.uid() or public.is_admin());

drop policy if exists "Super admins manage admin profiles" on public.admin_profiles;
drop policy if exists "Super admins insert admin profiles" on public.admin_profiles;
create policy "Super admins insert admin profiles"
  on public.admin_profiles for insert
  with check (public.is_super_admin());

drop policy if exists "Super admins update admin profiles" on public.admin_profiles;
create policy "Super admins update admin profiles"
  on public.admin_profiles for update
  using (public.is_super_admin())
  with check (public.is_super_admin());

drop policy if exists "Super admins delete admin profiles" on public.admin_profiles;
create policy "Super admins delete admin profiles"
  on public.admin_profiles for delete
  using (public.is_super_admin());

-- themes
drop policy if exists "Admins full access to themes" on public.themes;
create policy "Admins full access to themes"
  on public.themes for all
  using (public.is_admin())
  with check (public.is_admin());

-- website_settings
drop policy if exists "Admins full access to website_settings" on public.website_settings;
create policy "Admins full access to website_settings"
  on public.website_settings for all
  using (public.is_admin())
  with check (public.is_admin());

-- pages
drop policy if exists "Admins full access to pages" on public.pages;
create policy "Admins full access to pages"
  on public.pages for all
  using (public.is_admin())
  with check (public.is_admin());

-- sections
drop policy if exists "Admins full access to sections" on public.sections;
create policy "Admins full access to sections"
  on public.sections for all
  using (public.is_admin())
  with check (public.is_admin());

-- content_blocks
drop policy if exists "Admins full access to content_blocks" on public.content_blocks;
create policy "Admins full access to content_blocks"
  on public.content_blocks for all
  using (public.is_admin())
  with check (public.is_admin());

-- media_library
drop policy if exists "Admins full access to media_library" on public.media_library;
create policy "Admins full access to media_library"
  on public.media_library for all
  using (public.is_admin())
  with check (public.is_admin());

-- animations
drop policy if exists "Admins full access to animations" on public.animations;
create policy "Admins full access to animations"
  on public.animations for all
  using (public.is_admin())
  with check (public.is_admin());

-- music_settings
drop policy if exists "Admins full access to music_settings" on public.music_settings;
create policy "Admins full access to music_settings"
  on public.music_settings for all
  using (public.is_admin())
  with check (public.is_admin());

-- security_settings: NEVER allow direct SELECT on pin_hash even to frontend queries; admin updates via RPC or non-hash columns
drop policy if exists "Admins manage security metadata" on public.security_settings;
create policy "Admins manage security metadata"
  on public.security_settings for all
  using (public.is_admin())
  with check (public.is_admin());

-- published_versions
drop policy if exists "Admins full access to published_versions" on public.published_versions;
create policy "Admins full access to published_versions"
  on public.published_versions for all
  using (public.is_admin())
  with check (public.is_admin());

-- activity_logs
drop policy if exists "Admins read and insert activity_logs" on public.activity_logs;
create policy "Admins read and insert activity_logs"
  on public.activity_logs for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- Secure RPC: Verify Secret PIN on the database server (never exposes pin_hash)
-- ============================================================================
create or replace function public.verify_website_pin(p_pin text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_sec record;
begin
  select password_protection_enabled, pin_hash
  into v_sec
  from public.security_settings
  limit 1;

  if v_sec is null then
    return jsonb_build_object('valid', false, 'reason', 'not_configured');
  end if;

  if not v_sec.password_protection_enabled then
    return jsonb_build_object('valid', true);
  end if;

  if p_pin is null or length(trim(p_pin)) = 0 then
    return jsonb_build_object('valid', false);
  end if;

  if v_sec.pin_hash = crypt(p_pin, v_sec.pin_hash) then
    return jsonb_build_object('valid', true);
  end if;

  return jsonb_build_object('valid', false);
end;
$$;

-- ============================================================================
-- Secure RPC: Update Secret PIN (Admin Only, hashes with bcrypt)
-- ============================================================================
create or replace function public.update_website_pin(p_new_pin text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.is_admin() then
    raise exception 'Unauthorized';
  end if;

  if p_new_pin is null or length(trim(p_new_pin)) < 4 then
    raise exception 'PIN must be at least 4 characters';
  end if;

  update public.security_settings
  set pin_hash = crypt(trim(p_new_pin), gen_salt('bf', 10)),
      updated_by = auth.uid(),
      updated_at = now()
  where id is not null;

  insert into public.activity_logs (actor_id, actor_email, action, entity_type, details)
  values (
    auth.uid(),
    coalesce((select email from public.admin_profiles where id = auth.uid()), 'admin'),
    'updated_secret_pin',
    'security_settings',
    jsonb_build_object('updated_at', now())
  );

  return true;
end;
$$;

-- ============================================================================
-- Secure RPC: Public Site Bundle (Returns ONLY latest published snapshot)
-- ============================================================================
create or replace function public.get_public_site_bundle()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_settings record;
  v_sec record;
  v_version record;
begin
  select is_published, website_status, maintenance_mode, maintenance_message, website_title
  into v_settings
  from public.website_settings
  limit 1;

  select password_protection_enabled, access_method, public_access_mode
  into v_sec
  from public.security_settings
  limit 1;

  if v_settings is null then
    return jsonb_build_object('status', 'unconfigured');
  end if;

  if v_settings.maintenance_mode or v_settings.website_status = 'maintenance' then
    return jsonb_build_object(
      'status', 'maintenance',
      'websiteTitle', v_settings.website_title,
      'maintenanceMessage', v_settings.maintenance_message
    );
  end if;

  if not v_settings.is_published or v_settings.website_status = 'unpublished' then
    return jsonb_build_object(
      'status', 'unpublished',
      'websiteTitle', v_settings.website_title
    );
  end if;

  if v_sec is not null and v_sec.public_access_mode = 'private_admin_only' and not public.is_admin() then
    return jsonb_build_object(
      'status', 'private',
      'websiteTitle', v_settings.website_title
    );
  end if;

  select version_number, snapshot, published_at
  into v_version
  from public.published_versions
  where is_current = true
  order by published_at desc
  limit 1;

  if v_version is null then
    return jsonb_build_object('status', 'unpublished', 'websiteTitle', v_settings.website_title);
  end if;

  return jsonb_build_object(
    'status', 'published',
    'versionNumber', v_version.version_number,
    'publishedAt', v_version.published_at,
    'securityMeta', jsonb_build_object(
      'passwordProtectionEnabled', coalesce(v_sec.password_protection_enabled, true),
      'accessMethod', coalesce(v_sec.access_method, 'pin_keypad'),
      'publicAccessMode', coalesce(v_sec.public_access_mode, 'pin_protected')
    ),
    'snapshot', v_version.snapshot
  );
end;
$$;

-- ============================================================================
-- Secure RPC: Publish Snapshot (Admin Only)
-- ============================================================================
create or replace function public.publish_website_snapshot(p_notes text default '')
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_next_version integer;
  v_snapshot jsonb;
  v_new_id uuid;
begin
  if not public.is_admin() then
    raise exception 'Unauthorized';
  end if;

  select coalesce(max(version_number), 0) + 1
  into v_next_version
  from public.published_versions;

  v_snapshot := jsonb_build_object(
    'settings', (select to_jsonb(ws) from public.website_settings ws limit 1),
    'themes', coalesce((select jsonb_agg(to_jsonb(t) order by t.created_at) from public.themes t), '[]'::jsonb),
    'pages', coalesce((select jsonb_agg(to_jsonb(p) order by p.sort_order) from public.pages p), '[]'::jsonb),
    'sections', coalesce((select jsonb_agg(to_jsonb(s) order by s.sort_order) from public.sections s), '[]'::jsonb),
    'contentBlocks', coalesce((select jsonb_agg(to_jsonb(cb) order by cb.sort_order) from public.content_blocks cb), '[]'::jsonb),
    'animations', coalesce((select jsonb_agg(to_jsonb(a)) from public.animations a), '[]'::jsonb),
    'music', (select to_jsonb(m) from public.music_settings m limit 1),
    'mediaLibrary', coalesce((select jsonb_agg(to_jsonb(ml) order by ml.sort_order asc, ml.created_at asc) from public.media_library ml), '[]'::jsonb)
  );

  update public.published_versions set is_current = false where is_current = true;

  insert into public.published_versions (version_number, snapshot, published_by, notes, is_current)
  values (v_next_version, v_snapshot, auth.uid(), coalesce(p_notes, ''), true)
  returning id into v_new_id;

  update public.website_settings
  set is_published = true,
      website_status = 'published',
      has_unpublished_changes = false,
      updated_by = auth.uid(),
      updated_at = now()
  where id is not null;

  insert into public.activity_logs (actor_id, actor_email, action, entity_type, entity_id, details)
  values (
    auth.uid(),
    coalesce((select email from public.admin_profiles where id = auth.uid()), 'admin'),
    'published_website',
    'published_versions',
    v_new_id::text,
    jsonb_build_object('version_number', v_next_version, 'notes', coalesce(p_notes, ''))
  );

  return jsonb_build_object('id', v_new_id, 'versionNumber', v_next_version);
end;
$$;

grant execute on function public.verify_website_pin(text) to anon, authenticated;
grant execute on function public.get_public_site_bundle() to anon, authenticated;
grant execute on function public.bootstrap_first_admin(text) to authenticated;
grant execute on function public.update_website_pin(text) to authenticated;
grant execute on function public.publish_website_snapshot(text) to authenticated;
