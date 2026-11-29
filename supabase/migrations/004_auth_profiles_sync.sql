-- =============================================================================
-- Sunroom: Auth <-> public.users Profile Sync & Cross-Device Friend Lookup
-- =============================================================================

alter table public.users
  add column if not exists username text,
  add column if not exists bio text;

create unique index if not exists idx_users_username_lower
  on public.users (lower(username))
  where username is not null;

create index if not exists idx_users_email_lower
  on public.users (lower(email))
  where email is not null;

-- Automatically create a public.users profile row whenever a user signs up via Supabase Auth
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  base_username text;
begin
  base_username := coalesce(
    new.raw_user_meta_data->>'username',
    regexp_replace(split_part(coalesce(new.email, 'neighbor'), '@', 1), '[^a-zA-Z0-9_]', '_', 'g')
      || '_' || substr(replace(new.id::text, '-', ''), 1, 4)
  );

  insert into public.users (id, email, name, username, avatar_color, age_range, interests, onboarding_completed)
  values (
    new.id,
    lower(new.email),
    coalesce(nullif(new.raw_user_meta_data->>'name', ''), split_part(coalesce(new.email, 'Neighbor'), '@', 1)),
    lower(base_username),
    coalesce(new.raw_user_meta_data->>'avatar_color', '#FA855A'),
    coalesce(new.raw_user_meta_data->>'age_range', 'prefer_not_to_say'),
    array['food', 'music']::text[],
    true
  )
  on conflict (id) do update
  set
    email = excluded.email,
    name = coalesce(nullif(excluded.name, ''), public.users.name),
    username = coalesce(public.users.username, excluded.username),
    updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

-- Backfill existing auth.users who signed up before this trigger was added
insert into public.users (id, email, name, username, avatar_color, age_range, interests, onboarding_completed)
select
  u.id,
  lower(u.email),
  coalesce(nullif(u.raw_user_meta_data->>'name', ''), split_part(coalesce(u.email, 'Neighbor'), '@', 1)),
  lower(coalesce(
    u.raw_user_meta_data->>'username',
    regexp_replace(split_part(coalesce(u.email, 'neighbor'), '@', 1), '[^a-zA-Z0-9_]', '_', 'g')
      || '_' || substr(replace(u.id::text, '-', ''), 1, 4)
  )),
  coalesce(u.raw_user_meta_data->>'avatar_color', '#FA855A'),
  coalesce(u.raw_user_meta_data->>'age_range', 'prefer_not_to_say'),
  array['food', 'music']::text[],
  true
from auth.users u
on conflict (id) do update
set
  email = excluded.email,
  username = coalesce(public.users.username, excluded.username),
  updated_at = now();
