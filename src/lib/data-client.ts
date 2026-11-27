"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type {
  CommunityEvent,
  CommunityGroup,
  DirectMessage,
  DismissedAlert,
  EventBoard,
  EventVisibility,
  Friendship,
  UserEventState,
  UserProfile,
} from "@/types/sunroom";
import snapshotData from "@/data/events.snapshot.json";
import {
  DEMO_ACCOUNTS,
  DEMO_BOARDS,
  DEMO_FRIENDSHIPS,
  DEMO_GROUPS,
  DEMO_MESSAGES,
  DEMO_USER_EVENTS,
  DEMO_USERS,
} from "@/data/demo-seed";

const LS_KEYS = {
  activeUser: "sunroom_active_user_v2",
  loggedOut: "sunroom_logged_out_v1",
  userEvents: "sunroom_user_events_v1",
  dismissedAlerts: "sunroom_dismissed_alerts_v1",
  boards: "sunroom_boards_v1",
  groups: "sunroom_groups_v1",
  messages: "sunroom_messages_v1",
  friendships: "sunroom_friendships_v1",
};

let supabaseSingleton: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!supabaseSingleton) {
    supabaseSingleton = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    );
  }
  return supabaseSingleton;
}

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

export function getSnapshotEvents(): { syncedAt: string; events: CommunityEvent[] } {
  return snapshotData as { syncedAt: string; events: CommunityEvent[] };
}

export async function loadEvents(): Promise<{
  events: CommunityEvent[];
  mode: "supabase" | "offline_snapshot";
  syncedAt: string;
}> {
  const snapshot = getSnapshotEvents();
  const sb = getSupabaseClient();
  if (!sb) {
    return { events: snapshot.events, mode: "offline_snapshot", syncedAt: snapshot.syncedAt };
  }

  try {
    const { data, error } = await sb
      .from("events")
      .select("*")
      .order("start_time", { ascending: true });
    if (error || !data || data.length === 0) {
      return { events: snapshot.events, mode: "offline_snapshot", syncedAt: snapshot.syncedAt };
    }
    return {
      events: data as CommunityEvent[],
      mode: "supabase",
      syncedAt: new Date().toISOString(),
    };
  } catch {
    return { events: snapshot.events, mode: "offline_snapshot", syncedAt: snapshot.syncedAt };
  }
}

export function getDemoUsers(): UserProfile[] {
  return DEMO_USERS;
}

export function isSessionLoggedOut(): boolean {
  return safeRead<boolean>(LS_KEYS.loggedOut, false);
}

export function setSessionLoggedOut(loggedOut: boolean) {
  safeWrite(LS_KEYS.loggedOut, loggedOut);
}

export function authenticateDemoAccount(identifier: string, password: string): UserProfile | null {
  const clean = identifier.trim().toLowerCase();
  const match = DEMO_ACCOUNTS.find(
    (acc) =>
      (acc.username.toLowerCase() === clean ||
        (acc.user.email ?? "").toLowerCase() === clean) &&
      acc.password === password,
  );
  if (!match) return null;
  safeWrite(LS_KEYS.loggedOut, false);
  safeWrite(LS_KEYS.activeUser, match.user);
  return match.user;
}

export function getActiveUser(): UserProfile {
  return safeRead<UserProfile>(LS_KEYS.activeUser, DEMO_USERS[0]);
}

export function saveActiveUser(user: UserProfile): UserProfile {
  safeWrite(LS_KEYS.activeUser, user);
  const sb = getSupabaseClient();
  if (sb) {
    void sb.from("users").upsert({
      id: user.id,
      name: user.name,
      age_range: user.age_range,
      interests: user.interests,
      hobbies: user.hobbies,
      audience_tags: user.audience_tags,
      access_needs: user.access_needs,
      onboarding_completed: user.onboarding_completed,
      updated_at: new Date().toISOString(),
    });
  }
  return user;
}

export function switchDemoUser(userId: string): UserProfile {
  const found = DEMO_USERS.find((u) => u.id === userId) ?? DEMO_USERS[0];
  safeWrite(LS_KEYS.activeUser, found);
  return found;
}

export function getAllUserEvents(): UserEventState[] {
  return safeRead<UserEventState[]>(LS_KEYS.userEvents, DEMO_USER_EVENTS);
}

export function upsertUserEvent(
  userId: string,
  eventId: string,
  patch: Partial<Pick<UserEventState, "starred" | "bookmarked" | "signed_up" | "visibility" | "group_id">>,
): UserEventState[] {
  const all = getAllUserEvents();
  const idx = all.findIndex((item) => item.user_id === userId && item.event_id === eventId);
  const existing: UserEventState =
    idx >= 0
      ? all[idx]
      : {
          user_id: userId,
          event_id: eventId,
          starred: false,
          bookmarked: false,
          signed_up: false,
          visibility: "private",
          group_id: null,
          updated_at: new Date().toISOString(),
        };

  const updated: UserEventState = {
    ...existing,
    ...patch,
    updated_at: new Date().toISOString(),
  };

  const next = idx >= 0 ? all.map((it, i) => (i === idx ? updated : it)) : [...all, updated];
  safeWrite(LS_KEYS.userEvents, next);

  const sb = getSupabaseClient();
  if (sb) {
    void sb.from("user_events").upsert(updated);
  }
  return next;
}

export function getDismissedAlerts(userId: string): DismissedAlert[] {
  return safeRead<DismissedAlert[]>(LS_KEYS.dismissedAlerts, []).filter(
    (d) => d.user_id === userId,
  );
}

export function dismissAlert(userId: string, eventId: string, statusVersion: string): DismissedAlert[] {
  const all = safeRead<DismissedAlert[]>(LS_KEYS.dismissedAlerts, []);
  const exists = all.some(
    (d) => d.user_id === userId && d.event_id === eventId && d.status_version === statusVersion,
  );
  const next = exists ? all : [...all, { user_id: userId, event_id: eventId, status_version: statusVersion }];
  safeWrite(LS_KEYS.dismissedAlerts, next);

  const sb = getSupabaseClient();
  if (sb) {
    void sb.from("dismissed_alerts").upsert({
      user_id: userId,
      event_id: eventId,
      status_version: statusVersion,
    });
  }
  return next.filter((d) => d.user_id === userId);
}

export function undismissAlert(userId: string, eventId: string, statusVersion: string): DismissedAlert[] {
  const all = safeRead<DismissedAlert[]>(LS_KEYS.dismissedAlerts, []);
  const next = all.filter(
    (d) => !(d.user_id === userId && d.event_id === eventId && d.status_version === statusVersion),
  );
  safeWrite(LS_KEYS.dismissedAlerts, next);

  const sb = getSupabaseClient();
  if (sb) {
    void sb
      .from("dismissed_alerts")
      .delete()
      .match({ user_id: userId, event_id: eventId, status_version: statusVersion });
  }
  return next.filter((d) => d.user_id === userId);
}

export function getFriendships(): Friendship[] {
  return safeRead<Friendship[]>(LS_KEYS.friendships, DEMO_FRIENDSHIPS);
}

export function acceptOrAddFriend(userA: string, userB: string): Friendship[] {
  const current = getFriendships();
  const exists = current.find(
    (f) => (f.user_a === userA && f.user_b === userB) || (f.user_a === userB && f.user_b === userA),
  );
  const next: Friendship[] = exists
    ? current.map((f) => (f.id === exists.id ? { ...f, status: "accepted" } : f))
    : [...current, { id: `fr-${Date.now()}`, user_a: userA, user_b: userB, status: "accepted" }];
  safeWrite(LS_KEYS.friendships, next);
  return next;
}

export function getGroups(): CommunityGroup[] {
  return safeRead<CommunityGroup[]>(LS_KEYS.groups, DEMO_GROUPS);
}

export function createGroup(name: string, description: string, creatorId: string): CommunityGroup[] {
  const current = getGroups();
  const next = [
    ...current,
    {
      id: `grp-${Date.now()}`,
      name,
      description,
      created_by: creatorId,
      member_ids: [creatorId],
    },
  ];
  safeWrite(LS_KEYS.groups, next);
  return next;
}

export function getBoards(): EventBoard[] {
  return safeRead<EventBoard[]>(LS_KEYS.boards, DEMO_BOARDS);
}

export function createBoard(groupId: string, name: string, description: string): EventBoard[] {
  const current = getBoards();
  const next: EventBoard[] = [
    ...current,
    {
      id: `brd-${Date.now()}`,
      group_id: groupId,
      name,
      description,
      items: [],
    },
  ];
  safeWrite(LS_KEYS.boards, next);
  return next;
}

export function addEventToBoard(boardId: string, eventId: string, userId: string, note?: string): EventBoard[] {
  const current = getBoards();
  const next = current.map((board) => {
    if (board.id !== boardId) return board;
    if (board.items.some((it) => it.event_id === eventId)) return board;
    return {
      ...board,
      items: [...board.items, { event_id: eventId, added_by: userId, note, created_at: new Date().toISOString() }],
    };
  });
  safeWrite(LS_KEYS.boards, next);
  return next;
}

export function getMessages(): DirectMessage[] {
  return safeRead<DirectMessage[]>(LS_KEYS.messages, DEMO_MESSAGES);
}

export async function sendMessage(
  fromUser: string,
  toUser: string,
  text: string,
  sharedEventId?: string | null,
): Promise<DirectMessage[]> {
  const msg: DirectMessage = {
    id: `msg-${Date.now()}`,
    from_user: fromUser,
    to_user: toUser,
    text,
    shared_event_id: sharedEventId ?? null,
    created_at: new Date().toISOString(),
  };
  const current = getMessages();
  const next = [...current, msg];
  safeWrite(LS_KEYS.messages, next);

  const sb = getSupabaseClient();
  if (sb) {
    await sb.from("messages").insert({
      from_user: fromUser,
      to_user: toUser,
      text,
      shared_event_id: sharedEventId ?? null,
    });
  }
  return next;
}

export function countVisibleFriendsGoing(
  eventId: string,
  viewerId: string,
  allUserEvents: UserEventState[],
  friendships: Friendship[],
  groups: CommunityGroup[],
): number {
  const friendIds = new Set(
    friendships
      .filter((f) => f.status === "accepted" && (f.user_a === viewerId || f.user_b === viewerId))
      .map((f) => (f.user_a === viewerId ? f.user_b : f.user_a)),
  );
  const viewerGroupIds = new Set(
    groups.filter((g) => g.member_ids.includes(viewerId)).map((g) => g.id),
  );

  return allUserEvents.filter((ue) => {
    if (ue.event_id !== eventId || ue.user_id === viewerId) return false;
    if (!ue.signed_up && !ue.starred) return false;
    if (ue.visibility === "private") return false;
    if (ue.visibility === "friends") return friendIds.has(ue.user_id);
    if (ue.visibility === "group") return Boolean(ue.group_id && viewerGroupIds.has(ue.group_id));
    return false;
  }).length;
}

export function filterVisibleUserEventsForViewer(
  viewerId: string,
  allUserEvents: UserEventState[],
  friendships: Friendship[],
  groups: CommunityGroup[],
): UserEventState[] {
  const friendIds = new Set(
    friendships
      .filter((f) => f.status === "accepted" && (f.user_a === viewerId || f.user_b === viewerId))
      .map((f) => (f.user_a === viewerId ? f.user_b : f.user_a)),
  );
  const viewerGroupIds = new Set(
    groups.filter((g) => g.member_ids.includes(viewerId)).map((g) => g.id),
  );

  return allUserEvents.filter((ue) => {
    if (ue.user_id === viewerId) return true;
    if (ue.visibility === "private") return false;
    if (ue.visibility === "friends") return friendIds.has(ue.user_id);
    if (ue.visibility === "group") return Boolean(ue.group_id && viewerGroupIds.has(ue.group_id));
    return false;
  });
}

export type { EventVisibility };
