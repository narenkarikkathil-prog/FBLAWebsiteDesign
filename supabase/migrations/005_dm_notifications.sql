-- Allow direct_message notifications in public.user_notifications
alter table public.user_notifications
  drop constraint if exists user_notifications_type_check;

alter table public.user_notifications
  add constraint user_notifications_type_check
  check (type in ('friend_request', 'friend_accepted', 'group_invite', 'direct_message'));
