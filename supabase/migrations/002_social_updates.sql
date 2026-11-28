-- =============================================================================
-- Sunroom: Social Ownership & Notifications Migration
-- =============================================================================

-- 1. Track board creator for owner-only deletion
alter table public.boards
  add column if not exists created_by uuid references public.users(id) on delete set null;

-- 2. Owner-only delete policy for groups
drop policy if exists "groups_owner_delete" on public.groups;
create policy "groups_owner_delete" on public.groups
  for delete to authenticated
  using (created_by = auth.uid());

-- 3. Granular RLS policies for boards (members can read/insert/update; only owner can delete)
drop policy if exists "boards_member_access" on public.boards;

create policy "boards_member_select" on public.boards
  for select to authenticated
  using (
    exists (
      select 1 from public.group_members gm
      where gm.group_id = boards.group_id and gm.user_id = auth.uid()
    )
  );

create policy "boards_member_insert" on public.boards
  for insert to authenticated
  with check (
    exists (
      select 1 from public.group_members gm
      where gm.group_id = boards.group_id and gm.user_id = auth.uid()
    )
    and (created_by is null or created_by = auth.uid())
  );

create policy "boards_member_update" on public.boards
  for update to authenticated
  using (
    exists (
      select 1 from public.group_members gm
      where gm.group_id = boards.group_id and gm.user_id = auth.uid()
    )
  );

create policy "boards_owner_delete" on public.boards
  for delete to authenticated
  using (
    created_by = auth.uid()
    or (
      created_by is null
      and exists (
        select 1 from public.groups g
        where g.id = boards.group_id and g.created_by = auth.uid()
      )
    )
  );

-- 4. User Notifications (Friend Requests, Accepted Requests, Group Invites)
create table if not exists public.user_notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_user_id uuid not null references public.users(id) on delete cascade,
  sender_user_id uuid not null references public.users(id) on delete cascade,
  sender_name text not null,
  sender_email text,
  type text not null check (type in ('friend_request', 'friend_accepted', 'group_invite')),
  message text not null,
  related_id text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_user_notifications_recipient
  on public.user_notifications(recipient_user_id, created_at desc);

alter table public.user_notifications enable row level security;

create policy "user_notifications_recipient_select" on public.user_notifications
  for select to authenticated
  using (auth.uid() = recipient_user_id);

create policy "user_notifications_sender_insert" on public.user_notifications
  for insert to authenticated
  with check (auth.uid() = sender_user_id);

create policy "user_notifications_recipient_update" on public.user_notifications
  for update to authenticated
  using (auth.uid() = recipient_user_id);

create policy "user_notifications_recipient_delete" on public.user_notifications
  for delete to authenticated
  using (auth.uid() = recipient_user_id);

-- Enable Realtime for live friend request & circle notifications
alter publication supabase_realtime add table public.user_notifications;
