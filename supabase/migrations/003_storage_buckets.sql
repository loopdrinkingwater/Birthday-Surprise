-- ============================================================================
-- 003_storage_buckets.sql
-- Supabase Storage Buckets and Admin-Protected Access Policies
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('birthday-images', 'birthday-images', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('birthday-videos', 'birthday-videos', true, 52428800, array['video/mp4', 'video/webm', 'video/quicktime']),
  ('birthday-audio', 'birthday-audio', true, 20971520, array['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/aac']),
  ('website-assets', 'website-assets', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'image/x-icon'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public read access for published media assets
drop policy if exists "Public can view birthday media" on storage.objects;
create policy "Public can view birthday media"
  on storage.objects for select
  using (bucket_id in ('birthday-images', 'birthday-videos', 'birthday-audio', 'website-assets'));

-- Admin-only upload, update, and delete
drop policy if exists "Admins can upload birthday media" on storage.objects;
create policy "Admins can upload birthday media"
  on storage.objects for insert
  with check (
    bucket_id in ('birthday-images', 'birthday-videos', 'birthday-audio', 'website-assets')
    and public.is_admin()
  );

drop policy if exists "Admins can update birthday media" on storage.objects;
create policy "Admins can update birthday media"
  on storage.objects for update
  using (
    bucket_id in ('birthday-images', 'birthday-videos', 'birthday-audio', 'website-assets')
    and public.is_admin()
  );

drop policy if exists "Admins can delete birthday media" on storage.objects;
create policy "Admins can delete birthday media"
  on storage.objects for delete
  using (
    bucket_id in ('birthday-images', 'birthday-videos', 'birthday-audio', 'website-assets')
    and public.is_admin()
  );
