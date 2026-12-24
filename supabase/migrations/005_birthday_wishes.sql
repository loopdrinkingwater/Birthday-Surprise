-- ============================================================================
-- 005_birthday_wishes.sql
-- Stores birthday wishes submitted by the birthday girl on the Cake Stage
-- ============================================================================

create table if not exists public.birthday_wishes (
  id uuid primary key default gen_random_uuid(),
  wish_text text not null check (length(trim(wish_text)) > 0 and length(wish_text) <= 2000),
  sender_name text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_birthday_wishes_created on public.birthday_wishes(created_at desc);

alter table public.birthday_wishes enable row level security;

drop policy if exists "Admins full access to birthday_wishes" on public.birthday_wishes;
create policy "Admins full access to birthday_wishes"
  on public.birthday_wishes for all
  using (public.is_admin())
  with check (public.is_admin());

-- Public RPC so visitors can submit a wish without admin login, while keeping table reads admin-only
create or replace function public.submit_birthday_wish(
  p_wish_text text,
  p_sender_name text default ''
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_clean_wish text;
  v_new_id uuid;
begin
  v_clean_wish := trim(coalesce(p_wish_text, ''));
  if length(v_clean_wish) = 0 then
    raise exception 'Please write a birthday wish first.';
  end if;
  if length(v_clean_wish) > 2000 then
    raise exception 'Wish message is too long (max 2000 characters).';
  end if;

  insert into public.birthday_wishes (wish_text, sender_name)
  values (left(v_clean_wish, 2000), left(trim(coalesce(p_sender_name, '')), 120))
  returning id into v_new_id;

  insert into public.activity_logs (actor_email, action, entity_type, entity_id, details)
  values (
    coalesce(nullif(trim(p_sender_name), ''), 'birthday_girl'),
    'submitted_birthday_wish',
    'birthday_wishes',
    v_new_id::text,
    jsonb_build_object('preview', left(v_clean_wish, 80))
  );

  return v_new_id;
end;
$$;

grant execute on function public.submit_birthday_wish(text, text) to anon, authenticated;
