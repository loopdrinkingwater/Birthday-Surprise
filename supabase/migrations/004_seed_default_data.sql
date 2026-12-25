-- ============================================================================
-- 004_seed_default_data.sql
-- Default Content for Laboni Ahmed ("Pakhi") + 6 Theme Presets + 7 Stages
-- Note: Personal Love Letter message is intentionally kept blank ('').
-- ============================================================================

do $$
declare
  v_custom_romantic_id uuid := '11111111-1111-1111-1111-111111111101';
  v_home_page_id uuid := '22222222-2222-2222-2222-222222222201';
  v_s_welcome uuid := '33333333-3333-3333-3333-333333333301';
  v_s_password uuid := '33333333-3333-3333-3333-333333333302';
  v_s_gift uuid := '33333333-3333-3333-3333-333333333303';
  v_s_celebration uuid := '33333333-3333-3333-3333-333333333304';
  v_s_letter uuid := '33333333-3333-3333-3333-333333333305';
  v_s_gallery uuid := '33333333-3333-3333-3333-333333333306';
  v_s_final uuid := '33333333-3333-3333-3333-333333333307';
  v_s_video uuid := '33333333-3333-3333-3333-333333333308';
  v_s_gallery_2 uuid := '33333333-3333-3333-3333-333333333309';
  v_s_proposal uuid := '33333333-3333-3333-3333-333333333310';
begin
  -- Seed 6 Theme Presets (including Custom Romantic as active default)
  insert into public.themes (id, slug, name, is_preset, is_active, primary_color, secondary_color, background_color, text_color, accent_color, gradient_from, gradient_to, font_family, body_font_family, heading_style, button_style, border_radius, shadow_intensity, section_spacing)
  values
    (v_custom_romantic_id, 'custom-romantic', 'Custom Romantic', true, true, '#e11d48', '#be185d', '#160b14', '#fdf2f8', '#f59e0b', '#2b1224', '#10070e', 'Cormorant Garamond', 'Plus Jakarta Sans', 'editorial', 'soft-rounded', '16px', 'soft', 'comfortable'),
    ('11111111-1111-1111-1111-111111111102', 'romantic-pink', 'Romantic Pink', true, false, '#db2777', '#f472b6', '#fff5f7', '#4a1228', '#e11d48', '#fff1f5', '#ffe4ec', 'Playfair Display', 'DM Sans', 'editorial', 'pill', '20px', 'soft', 'comfortable'),
    ('11111111-1111-1111-1111-111111111103', 'black-gold', 'Elegant Black & Gold', true, false, '#d4af37', '#b8860b', '#0b0b0d', '#f9f6ee', '#f5d061', '#17140f', '#070709', 'Playfair Display', 'Plus Jakarta Sans', 'classic', 'sharp', '8px', 'medium', 'spacious'),
    ('11111111-1111-1111-1111-111111111104', 'dreamy-purple', 'Dreamy Purple', true, false, '#9333ea', '#c084fc', '#150d24', '#f5f3ff', '#f472b6', '#24143d', '#0f081a', 'Cormorant Garamond', 'DM Sans', 'editorial', 'soft-rounded', '18px', 'soft', 'comfortable'),
    ('11111111-1111-1111-1111-111111111105', 'soft-pastel', 'Soft Pastel', true, false, '#e07a5f', '#f2cc8f', '#faf6f2', '#3d405b', '#81b29a', '#fcf8f3', '#f4ebe1', 'Lora', 'Plus Jakarta Sans', 'minimal', 'soft-rounded', '16px', 'none', 'comfortable'),
    ('11111111-1111-1111-1111-111111111106', 'midnight-blue', 'Midnight Blue', true, false, '#38bdf8', '#818cf8', '#09111f', '#f0f9ff', '#fbbf24', '#0f1d36', '#050a14', 'Cormorant Garamond', 'Plus Jakarta Sans', 'editorial', 'soft-rounded', '14px', 'medium', 'comfortable')
  on conflict (slug) do nothing;

  -- Seed Website Settings
  if not exists (select 1 from public.website_settings) then
    insert into public.website_settings (
      person_full_name, nickname, website_title, website_description,
      welcome_message, default_theme_id, website_status, is_published,
      seo_title, seo_description
    ) values (
      'Laboni Ahmed',
      'Pakhi',
      'A Birthday Surprise For Pakhi',
      'A beautiful, emotional, interactive birthday surprise experience.',
      'Something Special Is Waiting For You...',
      v_custom_romantic_id,
      'published',
      true,
      'A Birthday Surprise For Pakhi | Laboni Ahmed',
      'A beautiful, emotional, interactive birthday surprise experience.'
    );
  end if;

  -- Seed Home Page
  insert into public.pages (id, title, slug, description, sort_order, is_visible, is_home, theme_id)
  values (v_home_page_id, 'Birthday Surprise', 'home', 'Primary interactive birthday journey', 0, true, true, v_custom_romantic_id)
  on conflict (slug) do nothing;

  -- Seed Interactive Stages
  insert into public.sections (id, page_id, section_type, title, subtitle, sort_order, is_enabled, is_visible, layout, height_mode, background_type, button_text, animation_preset, config)
  values
    (v_s_welcome, v_home_page_id, 'welcome', 'Something Special Is Waiting For You...', 'Are You Ready, Pakhi?', 0, true, true, 'centered', 'screen', 'image', 'Begin The Surprise', 'fade-up',
      jsonb_build_object('kicker', 'For Laboni Ahmed', 'showMusicPrompt', true)),
    (v_s_password, v_home_page_id, 'password', 'A Private Keepsake', 'Enter our secret six-digit date to unlock your surprise.', 1, true, true, 'centered', 'screen', 'gradient', 'Unlock Surprise', 'fade-up',
      jsonb_build_object('hintText', 'Think of a special day meant only for us.', 'errorMessage', 'That code does not match. Take a quiet breath and try again.')),
    (v_s_gift, v_home_page_id, 'gift_reveal', 'Unwrap Your Surprise', 'Tap the velvet keepsake box to open what awaits inside.', 2, true, true, 'centered', 'screen', 'gradient', 'Continue To Celebration', 'scale-in',
      jsonb_build_object('revealedHeading', 'For You, Always', 'revealedText', 'Every moment with you deserves to be celebrated with light, warmth, and wonder.')),
    (v_s_celebration, v_home_page_id, 'celebration', 'Happy Birthday, Pakhi!', 'Today Is All About You.', 3, true, true, 'centered', 'screen', 'gradient', 'Read My Letter', 'fade-up',
      jsonb_build_object('cakePrompt', 'Tap the candles to make a wish and blow them out.', 'wishGrantedText', 'Your wish has been sent to the stars.')),
    (v_s_letter, v_home_page_id, 'love_letter', 'A Letter From My Heart', 'Tap the wax seal to open this note.', 4, true, true, 'centered', 'screen', 'gradient', 'Explore Our Memories', 'fade-up',
      jsonb_build_object('letterHeading', 'Dear Pakhi,', 'letterBody', '', 'letterClosing', 'With all my love,', 'typingAnimation', true)),
    (v_s_gallery, v_home_page_id, 'gallery', 'Moments Held Close', 'A collection of our favorite memories together.', 5, true, true, 'masonry', 'auto', 'gradient', 'One Final Surprise', 'fade-up',
      jsonb_build_object('columns', 3)),
    (v_s_final, v_home_page_id, 'final_surprise', 'Forever Grateful For You', 'No matter where the years carry us, you will always be my favorite chapter.', 6, true, true, 'centered', 'screen', 'gradient', 'Open Final Keepsake', 'fade-up',
      jsonb_build_object('hiddenTitle', 'One More Thing', 'hiddenMessage', 'Thank you for bringing warmth, grace, and laughter into every single day. Happy Birthday, Laboni.', 'nextStageButtonText', 'More Memories', 'videoButtonText', 'Watch Special Video')),
    (v_s_gallery_2, v_home_page_id, 'gallery', 'More Memories Together', 'A few more cherished moments before your final video surprise.', 7, true, true, 'masonry', 'auto', 'gradient', 'Watch Special Video', 'fade-up',
      jsonb_build_object('columns', 3, 'galleryCategory', 'memories_2')),
    (v_s_video, v_home_page_id, 'video_surprise', 'A Special Video For You', 'Press play to watch one last memory made with love.', 8, true, true, 'centered', 'screen', 'gradient', 'Replay From Beginning', 'fade-up',
      jsonb_build_object('videoUrl', '', 'videoPosterUrl', '', 'autoPauseMusic', true, 'nextStageButtonText', 'One Last Question')),
    (v_s_proposal, v_home_page_id, 'custom_text', 'Will You Marry Me?', 'You are my favorite chapter, my calm, and my forever. Will you spend every tomorrow with me?', 9, true, true, 'centered', 'screen', 'gradient', 'Replay From Beginning', 'fade-up',
      jsonb_build_object('stageVariant', 'proposal', 'proposalYesText', 'Yes, Forever!', 'proposalNoText', 'No', 'proposalAcceptedTitle', 'Forever Starts Now!', 'proposalAcceptedMessage', 'Thank you for saying yes, Pakhi. Every heartbeat, every dream, and every tomorrow belongs to us.'))
  on conflict (id) do nothing;

  -- Seed Animations
  insert into public.animations (animation_key, label, is_enabled, speed, intensity, duration, color)
  values
    ('floating_hearts', 'Floating Hearts', true, 1.0, 55, 6.0, '#fb7185'),
    ('floating_balloons', 'Floating Balloons', true, 1.0, 45, 7.0, '#f43f5e'),
    ('confetti', 'Confetti Burst', true, 1.1, 70, 3.5, '#fbbf24'),
    ('stars', 'Twinkling Stars', true, 0.9, 50, 4.0, '#fde68a'),
    ('sparkles', 'Soft Sparkles', true, 1.0, 40, 2.5, '#f9a8d4'),
    ('gift_opening', 'Gift Opening Animation', true, 1.0, 80, 1.2, '#f59e0b'),
    ('cake_animation', 'Cake & Candle Glow', true, 1.0, 75, 1.5, '#fb923c'),
    ('text_reveal', 'Text Reveal Transitions', true, 1.0, 60, 0.7, '#ffffff'),
    ('page_transitions', 'Page Transitions', true, 1.0, 60, 0.5, '#ffffff'),
    ('background_particles', 'Ambient Background Particles', true, 0.8, 45, 8.0, '#fda4af')
  on conflict (animation_key) do nothing;

  -- Seed Music Settings
  if not exists (select 1 from public.music_settings) then
    insert into public.music_settings (is_enabled, track_title, volume, autoplay_preferred, show_controls, sound_effects_enabled)
    values (true, 'Romantic Instrumental', 0.55, false, true, true);
  end if;

  -- Seed Security Settings with bcrypt hash of default PIN (270825)
  if not exists (select 1 from public.security_settings) then
    insert into public.security_settings (password_protection_enabled, pin_hash, access_method, public_access_mode)
    values (true, crypt('270825', gen_salt('bf', 10)), 'pin_keypad', 'pin_protected');
  end if;

  -- Create initial published snapshot so public visitors immediately see the site
  if not exists (select 1 from public.published_versions) then
    insert into public.published_versions (version_number, snapshot, notes, is_current)
    values (
      1,
      jsonb_build_object(
        'settings', (select to_jsonb(ws) from public.website_settings ws limit 1),
        'themes', coalesce((select jsonb_agg(to_jsonb(t) order by t.created_at) from public.themes t), '[]'::jsonb),
        'pages', coalesce((select jsonb_agg(to_jsonb(p) order by p.sort_order) from public.pages p), '[]'::jsonb),
        'sections', coalesce((select jsonb_agg(to_jsonb(s) order by s.sort_order) from public.sections s), '[]'::jsonb),
        'contentBlocks', '[]'::jsonb,
        'animations', coalesce((select jsonb_agg(to_jsonb(a)) from public.animations a), '[]'::jsonb),
        'music', (select to_jsonb(m) from public.music_settings m limit 1),
        'mediaLibrary', '[]'::jsonb
      ),
      'Initial default birthday surprise published',
      true
    );
  end if;
end $$;
