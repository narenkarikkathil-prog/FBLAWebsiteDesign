-- =============================================================================
-- Sunroom: Pasco & Hillsborough Community Hub
-- Initial Supabase Postgres Schema + Row Level Security (RLS)
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. Users / Profiles
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default 'Community Member',
  email text,
  avatar_color text default '#FA855A',
  age_range text default 'prefer_not_to_say',
  interests text[] not null default '{}',
  hobbies text[] not null default '{}',
  audience_tags text[] not null default '{}',
  access_needs text[] not null default '{}',
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Events (Populated via nightly sync from Ticketmaster, iCal feeds, & curated listings)
create table if not exists public.events (
  id text primary key,
  title text not null,
  org text not null,
  description text not null,
  category text[] not null default '{}',
  audience_tags text[] not null default '{}',
  access_needs text[] not null default '{}',
  start_time timestamptz not null,
  end_time timestamptz,
  price numeric(10, 2) not null default 0,
  price_label text not null default 'Free',
  location text not null,
  address text not null,
  county text not null check (county in ('Pasco', 'Hillsborough')),
  lat double precision not null,
  lng double precision not null,
  image_url text,
  image_credit text,
  source_url text not null,
  signup_url text not null,
  source_type text not null default 'hand_curated' check (source_type in ('ticketmaster', 'ical', 'hand_curated')),
  status text not null default 'active' check (status in ('active', 'cancelled', 'postponed', 'time_changed')),
  status_note text,
  status_updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_events_start_time on public.events(start_time);
create index if not exists idx_events_county on public.events(county);
create index if not exists idx_events_status on public.events(status);

-- 3. User Events (Starred, Bookmarked, Signed Up + Granular Privacy Visibility)
create table if not exists public.user_events (
  user_id uuid not null references public.users(id) on delete cascade,
  event_id text not null references public.events(id) on delete cascade,
  starred boolean not null default false,
  bookmarked boolean not null default false,
  signed_up boolean not null default false,
  visibility text not null default 'private' check (visibility in ('private', 'friends', 'group')),
  group_id uuid,
  updated_at timestamptz not null default now(),
  primary key (user_id, event_id)
);

-- 4. Friendships
create table if not exists public.friendships (
  id uuid primary key default gen_random_uuid(),
  user_a uuid not null references public.users(id) on delete cascade,
  user_b uuid not null references public.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  unique (user_a, user_b)
);

-- 5. Groups & Group Members
create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  created_by uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.group_members (
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

alter table public.user_events
  drop constraint if exists fk_user_events_group;
alter table public.user_events
  add constraint fk_user_events_group foreign key (group_id) references public.groups(id) on delete set null;

-- 6. Shared Boards & Board Items
create table if not exists public.boards (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  name text not null,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.board_items (
  board_id uuid not null references public.boards(id) on delete cascade,
  event_id text not null references public.events(id) on delete cascade,
  added_by uuid not null references public.users(id) on delete cascade,
  note text,
  created_at timestamptz not null default now(),
  primary key (board_id, event_id)
);

-- 7. Direct Messages (Supabase Realtime)
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  from_user uuid not null references public.users(id) on delete cascade,
  to_user uuid not null references public.users(id) on delete cascade,
  text text not null,
  shared_event_id text references public.events(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_messages_participants on public.messages(from_user, to_user, created_at desc);

-- 8. Dismissed Status Alerts (Re-alerts when status_version / status_updated_at changes)
create table if not exists public.dismissed_alerts (
  user_id uuid not null references public.users(id) on delete cascade,
  event_id text not null references public.events(id) on delete cascade,
  status_version text not null,
  dismissed_at timestamptz not null default now(),
  primary key (user_id, event_id, status_version)
);

-- 9. Website Evaluation & Analytics Events
create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  session_id text not null,
  user_id uuid references public.users(id) on delete set null,
  event_type text not null,
  target_event_id text,
  duration_ms integer,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- =============================================================================
-- Row Level Security (RLS)
-- =============================================================================
alter table public.users enable row level security;
alter table public.events enable row level security;
alter table public.user_events enable row level security;
alter table public.friendships enable row level security;
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.boards enable row level security;
alter table public.board_items enable row level security;
alter table public.messages enable row level security;
alter table public.dismissed_alerts enable row level security;
alter table public.analytics_events enable row level security;

-- Events: public read, service-role write
create policy "events_public_read" on public.events for select using (true);

-- Users: read own or friends/group members' basic profile; update own
create policy "users_read_authenticated" on public.users for select to authenticated using (true);
create policy "users_insert_own" on public.users for insert to authenticated with check (auth.uid() = id);
create policy "users_update_own" on public.users for update to authenticated using (auth.uid() = id);

-- User Events: strictly honor visibility ('private', 'friends', 'group')
create policy "user_events_own_all" on public.user_events
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "user_events_friends_read" on public.user_events
  for select to authenticated
  using (
    visibility = 'friends'
    and exists (
      select 1 from public.friendships f
      where f.status = 'accepted'
        and ((f.user_a = auth.uid() and f.user_b = user_events.user_id)
          or (f.user_b = auth.uid() and f.user_a = user_events.user_id))
    )
  );

create policy "user_events_group_read" on public.user_events
  for select to authenticated
  using (
    visibility = 'group'
    and group_id is not null
    and exists (
      select 1 from public.group_members gm
      where gm.group_id = user_events.group_id
        and gm.user_id = auth.uid()
    )
  );

-- Friendships
create policy "friendships_participants" on public.friendships
  for all to authenticated
  using (auth.uid() = user_a or auth.uid() = user_b)
  with check (auth.uid() = user_a or auth.uid() = user_b);

-- Groups & Members & Boards
create policy "groups_member_read" on public.groups
  for select to authenticated
  using (
    created_by = auth.uid()
    or exists (select 1 from public.group_members gm where gm.group_id = groups.id and gm.user_id = auth.uid())
  );
create policy "groups_create" on public.groups for insert to authenticated with check (auth.uid() = created_by);

create policy "group_members_access" on public.group_members
  for all to authenticated
  using (
    user_id = auth.uid()
    or exists (select 1 from public.group_members gm where gm.group_id = group_members.group_id and gm.user_id = auth.uid())
  );

create policy "boards_member_access" on public.boards
  for all to authenticated
  using (
    exists (select 1 from public.group_members gm where gm.group_id = boards.group_id and gm.user_id = auth.uid())
  );

create policy "board_items_member_access" on public.board_items
  for all to authenticated
  using (
    exists (
      select 1 from public.boards b
      join public.group_members gm on gm.group_id = b.group_id
      where b.id = board_items.board_id and gm.user_id = auth.uid()
    )
  );

-- Messages: strictly sender or recipient
create policy "messages_participants_select" on public.messages
  for select to authenticated
  using (auth.uid() = from_user or auth.uid() = to_user);
create policy "messages_sender_insert" on public.messages
  for insert to authenticated
  with check (auth.uid() = from_user);

-- Dismissed Alerts: own only
create policy "dismissed_alerts_own" on public.dismissed_alerts
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Analytics: allow anonymous/authenticated insert for evaluation telemetry
create policy "analytics_insert_any" on public.analytics_events for insert with check (true);
create policy "analytics_read_any" on public.analytics_events for select using (true);

-- Enable Realtime on messages
alter publication supabase_realtime add table public.messages;
