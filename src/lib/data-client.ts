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
  UserNotification,
  UserProfile,
} from "@/types/sunroom";
import snapshotData from "@/data/events.snapshot.json";
import {
  ADMIN_ACCOUNT,
  DEMO_ACCOUNTS,
  DEMO_BOARDS,
  DEMO_FRIENDSHIPS,
  DEMO_GROUPS,
  DEMO_MESSAGES,
  DEMO_NOTIFICATIONS,
  DEMO_USER_EVENTS,
  DEMO_USERS,
  GUEST_PROFILE,
} from "@/data/demo-seed";

const LS_KEYS = {
  activeUser: "sunroom_active_user_v2",
  loggedOut: "sunroom_logged_out_v1",
  registeredAccounts: "sunroom_registered_accounts_v1",
  notifications: "sunroom_user_notifications_v1",
  dismissedNotifIds: "sunroom_dismissed_notif_ids_v1",
  userEvents: "sunroom_user_events_v1",
  dismissedAlerts: "sunroom_dismissed_alerts_v1",
  boards: "sunroom_boards_v1",
  groups: "sunroom_groups_v1",
  messages: "sunroom_messages_v1",
  friendships: "sunroom_friendships_v1",
  demoSeedHydrated: "sunroom_demo_seed_hydrated_v3",
};

function mergeById<T extends { id: string }>(existing: T[], seeded: T[]): T[] {
  const seen = new Set(existing.map((item) => item.id));
  return [...existing, ...seeded.filter((item) => !seen.has(item.id))];
}

export function ensureDemoSeedHydrated(): void {
  if (typeof window === "undefined") return;
  try {
    if (window.localStorage.getItem(LS_KEYS.demoSeedHydrated) === "true") return;
    const friendships = safeRead<Friendship[]>(LS_KEYS.friendships, []);
    const groups = safeRead<CommunityGroup[]>(LS_KEYS.groups, []);
    const boards = safeRead<EventBoard[]>(LS_KEYS.boards, []);
    const messages = safeRead<DirectMessage[]>(LS_KEYS.messages, []);
    const userEvents = safeRead<UserEventState[]>(LS_KEYS.userEvents, []);

    safeWrite(LS_KEYS.friendships, mergeById(friendships, DEMO_FRIENDSHIPS));
    safeWrite(LS_KEYS.groups, mergeById(groups, DEMO_GROUPS));
    safeWrite(LS_KEYS.boards, mergeById(boards, DEMO_BOARDS));
    safeWrite(LS_KEYS.messages, mergeById(messages, DEMO_MESSAGES));

    const ueSeen = new Set(userEvents.map((ue) => `${ue.user_id}|${ue.event_id}`));
    safeWrite(LS_KEYS.userEvents, [
      ...userEvents,
      ...DEMO_USER_EVENTS.filter((ue) => !ueSeen.has(`${ue.user_id}|${ue.event_id}`)),
    ]);

    window.localStorage.setItem(LS_KEYS.demoSeedHydrated, "true");
  } catch {
    // Ignore storage errors
  }
}

interface StoredAccountRecord {
  username: string;
  password: string;
  user: UserProfile;
}

let supabaseSingleton: SupabaseClient | null = null;

function generateUuid(): string {
  if (typeof globalThis !== "undefined" && globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function isUuid(val: string | undefined | null): val is string {
  return Boolean(val && UUID_REGEX.test(val));
}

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
    const byId = new Map<string, CommunityEvent>();
    for (const ev of snapshot.events) byId.set(ev.id, ev);
    for (const ev of data as CommunityEvent[]) byId.set(ev.id, ev);
    const merged = Array.from(byId.values()).sort(
      (a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime(),
    );
    return {
      events: merged,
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

export function getRegisteredAccounts(): StoredAccountRecord[] {
  return safeRead<StoredAccountRecord[]>(LS_KEYS.registeredAccounts, []);
}

export function getAllUsers(): UserProfile[] {
  const registered = getRegisteredAccounts().map((a) => a.user);
  const seen = new Set(DEMO_USERS.map((u) => u.id));
  return [...DEMO_USERS, ...registered.filter((u) => !seen.has(u.id))].map(withSavedAvatar);
}

export function isSessionLoggedOut(): boolean {
  const loggedOut = safeRead<boolean>(LS_KEYS.loggedOut, false);
  if (loggedOut) return true;
  const active = safeRead<UserProfile | null>(LS_KEYS.activeUser, null);
  return !active || active.id === "guest";
}

export function setSessionLoggedOut(loggedOut: boolean) {
  safeWrite(LS_KEYS.loggedOut, loggedOut);
}

export function normalizeUsername(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 24);
}

export async function checkUsernameAvailability(
  raw: string,
): Promise<{ available: boolean; normalized: string; reason?: string }> {
  const normalized = normalizeUsername(raw);
  if (normalized.length < 3) {
    return { available: false, normalized, reason: "Username must be at least 3 characters." };
  }

  const allLocal = [...DEMO_ACCOUNTS, ...getRegisteredAccounts()];
  if (
    allLocal.some(
      (acc) =>
        acc.username.toLowerCase() === normalized ||
        (acc.user.username ?? "").toLowerCase() === normalized,
    )
  ) {
    return { available: false, normalized };
  }

  try {
    const res = await fetch(`/api/users/lookup?q=${encodeURIComponent(normalized)}`);
    if (res.ok) {
      const json = (await res.json()) as { user?: { username?: string } | null };
      if (json.user) {
        return { available: false, normalized };
      }
    }
  } catch {
    // Offline fallback uses local check
  }

  return { available: true, normalized };
}

export async function checkEmailExists(rawEmail: string): Promise<boolean> {
  const clean = rawEmail.trim().toLowerCase();
  if (!clean || !clean.includes("@")) return false;

  const allLocal = [...DEMO_ACCOUNTS, ...getRegisteredAccounts()];
  if (allLocal.some((acc) => (acc.user.email ?? "").toLowerCase() === clean)) {
    return true;
  }

  try {
    const res = await fetch(`/api/users/lookup?q=${encodeURIComponent(clean)}`);
    if (res.ok) {
      const json = (await res.json()) as { user?: { id?: string } | null };
      if (json.user) return true;
    }
  } catch {
    // Offline fallback uses local check
  }

  return false;
}

export async function requestPasswordReset(
  rawEmail: string,
): Promise<{ ok: boolean; message: string }> {
  const clean = rawEmail.trim().toLowerCase();
  if (!clean || !clean.includes("@")) {
    return { ok: false, message: "Please enter a valid email address first." };
  }

  const sb = getSupabaseClient();
  if (!sb) {
    return {
      ok: false,
      message: "Password reset emails are unavailable in offline snapshot mode.",
    };
  }

  const redirectTo =
    typeof window !== "undefined" ? `${window.location.origin}/account?mode=signin` : undefined;
  const { error } = await sb.auth.resetPasswordForEmail(clean, { redirectTo });
  if (error) {
    return { ok: false, message: error.message };
  }
  return {
    ok: true,
    message: `Password reset link sent to ${clean}. Please check your inbox.`,
  };
}

export function registerAccount(input: {
  name: string;
  email: string;
  password: string;
  username?: string;
  bio?: string;
  age_range?: string;
  interests?: UserProfile["interests"];
  audience_tags?: string[];
  access_needs?: string[];
}): { ok: boolean; user?: UserProfile; error?: string } {
  const cleanName = input.name.trim();
  const cleanEmail = input.email.trim().toLowerCase();
  if (!cleanName || !cleanEmail || !cleanEmail.includes("@")) {
    return { ok: false, error: "Please enter your name and a valid email address." };
  }
  if (input.password.length < 6) {
    return { ok: false, error: "Password must be at least 6 characters." };
  }

  const allExisting = [...DEMO_ACCOUNTS, ...getRegisteredAccounts()];
  if (allExisting.some((acc) => (acc.user.email ?? "").toLowerCase() === cleanEmail)) {
    return { ok: false, error: "An account with this email already exists. Try signing in instead." };
  }

  const slugBase =
    cleanEmail
      .split("@")[0]
      .replace(/[^a-z0-9_]/g, "_")
      .slice(0, 18) || "neighbor";
  const requestedUsername = input.username ? normalizeUsername(input.username) : "";
  const username =
    requestedUsername.length >= 3
      ? requestedUsername
      : `${slugBase}_${Math.floor(100 + Math.random() * 900)}`;

  if (
    allExisting.some(
      (acc) =>
        acc.username.toLowerCase() === username ||
        (acc.user.username ?? "").toLowerCase() === username,
    )
  ) {
    return { ok: false, error: "That username is already taken. Please choose another." };
  }

  const palette = ["#FFDE96", "#62C4DA", "#FA855A", "#D95D24"];
  const avatarColor = palette[cleanName.length % palette.length];

  const newUser: UserProfile = {
    id: generateUuid(),
    name: cleanName,
    username,
    email: cleanEmail,
    bio: input.bio?.trim() || "New Sunroom neighbor in Pasco & Hillsborough.",
    avatar_color: avatarColor,
    age_range: input.age_range || "prefer_not_to_say",
    interests: input.interests && input.interests.length > 0 ? input.interests : ["food", "music"],
    hobbies: [],
    audience_tags:
      input.audience_tags && input.audience_tags.length > 0
        ? input.audience_tags
        : ["prefer_not_to_say"],
    access_needs:
      input.access_needs && input.access_needs.length > 0
        ? input.access_needs
        : ["prefer_not_to_say"],
    onboarding_completed: true,
  };

  const nextAccounts = [...getRegisteredAccounts(), { username, password: input.password, user: newUser }];
  safeWrite(LS_KEYS.registeredAccounts, nextAccounts);
  safeWrite(LS_KEYS.loggedOut, false);
  safeWrite(LS_KEYS.activeUser, newUser);

  const sb = getSupabaseClient();
  if (sb) {
    void sb.auth.signUp({ email: cleanEmail, password: input.password, options: { data: { name: cleanName } } });
  }
  return { ok: true, user: newUser };
}

export function authenticateDemoAccount(identifier: string, password: string): UserProfile | null {
  const clean = identifier.trim().toLowerCase();
  const allAccounts = [ADMIN_ACCOUNT, ...DEMO_ACCOUNTS, ...getRegisteredAccounts()];
  const match = allAccounts.find(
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

const USER_AVATARS_LS_KEY = "sunroom_user_avatars_v1";

export interface SavedAvatarPrefs {
  avatar_preset?: string;
  avatar_url?: string;
}

export function getSavedAvatarPrefs(userId: string, username?: string): SavedAvatarPrefs {
  const map = safeRead<Record<string, SavedAvatarPrefs>>(USER_AVATARS_LS_KEY, {});
  return map[userId] ?? (username ? map[`u:${username.toLowerCase()}`] : undefined) ?? {};
}

export function saveUserAvatarPrefs(
  userId: string,
  prefs: SavedAvatarPrefs,
  username?: string,
): void {
  const map = safeRead<Record<string, SavedAvatarPrefs>>(USER_AVATARS_LS_KEY, {});
  const keys = [userId, ...(username ? [`u:${username.toLowerCase()}`] : [])];
  for (const k of keys) {
    if (!prefs.avatar_preset && !prefs.avatar_url) {
      delete map[k];
    } else {
      map[k] = {
        avatar_preset: prefs.avatar_preset,
        avatar_url: prefs.avatar_url,
      };
    }
  }
  safeWrite(USER_AVATARS_LS_KEY, map);
}

export function withSavedAvatar(user: UserProfile): UserProfile {
  const saved = getSavedAvatarPrefs(user.id, user.username);
  if (!saved.avatar_preset && !saved.avatar_url) return user;
  return {
    ...user,
    avatar_preset: saved.avatar_preset ?? user.avatar_preset,
    avatar_url: saved.avatar_url ?? user.avatar_url,
  };
}

export function getActiveUser(): UserProfile {
  return withSavedAvatar(safeRead<UserProfile>(LS_KEYS.activeUser, GUEST_PROFILE));
}

export function saveActiveUser(user: UserProfile): UserProfile {
  saveUserAvatarPrefs(
    user.id,
    {
      avatar_preset: user.avatar_preset,
      avatar_url: user.avatar_url,
    },
    user.username,
  );
  safeWrite(LS_KEYS.activeUser, user);
  const registered = safeRead<StoredAccountRecord[]>(LS_KEYS.registeredAccounts, []);
  const idx = registered.findIndex((r) => r.user.id === user.id);
  if (idx >= 0) {
    registered[idx] = { ...registered[idx], user };
    safeWrite(LS_KEYS.registeredAccounts, registered);
  }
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
  const found = getAllUsers().find((u) => u.id === userId) ?? GUEST_PROFILE;
  safeWrite(LS_KEYS.activeUser, found);
  return found;
}

function postSocialSync(payload: Record<string, unknown>) {
  if (typeof window === "undefined" || typeof fetch !== "function") return;
  void fetch("/api/social/sync", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }).catch(() => {});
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
  postSocialSync({ action: "upsert_user_event", userEvent: updated });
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

export function dismissAllAlerts(
  userId: string,
  events: { id: string; status_updated_at: string }[],
): DismissedAlert[] {
  const all = safeRead<DismissedAlert[]>(LS_KEYS.dismissedAlerts, []);
  const next = [...all];
  for (const ev of events) {
    const exists = next.some(
      (d) => d.user_id === userId && d.event_id === ev.id && d.status_version === ev.status_updated_at,
    );
    if (!exists) {
      next.push({ user_id: userId, event_id: ev.id, status_version: ev.status_updated_at });
    }
  }
  safeWrite(LS_KEYS.dismissedAlerts, next);
  return next.filter((d) => d.user_id === userId);
}

interface DismissedNotifEntry {
  userId: string;
  notifId: string;
}

function getDismissedNotifIdSet(userId: string): Set<string> {
  const entries = safeRead<DismissedNotifEntry[]>(LS_KEYS.dismissedNotifIds, []);
  return new Set(entries.filter((e) => e.userId === userId).map((e) => e.notifId));
}

export function getUserNotifications(userId: string): UserNotification[] {
  const stored = safeRead<UserNotification[]>(LS_KEYS.notifications, DEMO_NOTIFICATIONS);
  const storedIds = new Set(stored.map((n) => n.id));
  const merged = [
    ...stored,
    ...DEMO_NOTIFICATIONS.filter((n) => n.recipient_user_id === userId && !storedIds.has(n.id)),
  ];
  const dismissedIds = getDismissedNotifIdSet(userId);
  return merged
    .filter((n) => n.recipient_user_id === userId)
    .map((n) => (dismissedIds.has(n.id) ? { ...n, dismissed: true, read: true } : n));
}

export function addUserNotification(notif: Omit<UserNotification, "id" | "read" | "created_at">): UserNotification[] {
  const all = safeRead<UserNotification[]>(LS_KEYS.notifications, []);
  const newNotif: UserNotification = {
    ...notif,
    id: generateUuid(),
    read: false,
    created_at: new Date().toISOString(),
  };
  const next: UserNotification[] = [newNotif, ...all];
  safeWrite(LS_KEYS.notifications, next);

  const sb = getSupabaseClient();
  if (sb && isUuid(notif.recipient_user_id) && isUuid(notif.sender_user_id)) {
    void sb.from("user_notifications").insert({
      id: newNotif.id,
      recipient_user_id: newNotif.recipient_user_id,
      sender_user_id: newNotif.sender_user_id,
      sender_name: newNotif.sender_name,
      sender_email: newNotif.sender_email ?? null,
      type: newNotif.type,
      message: newNotif.message,
      related_id: newNotif.related_id ?? null,
      read: false,
      created_at: newNotif.created_at,
    });
    if (typeof window !== "undefined") {
      void fetch("/api/social/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create_notification", notification: newNotif }),
      }).catch(() => {});
    }
  }

  return next.filter((n) => n.recipient_user_id === notif.recipient_user_id);
}

export function markNotificationRead(userId: string, notifId: string): UserNotification[] {
  const all = safeRead<UserNotification[]>(LS_KEYS.notifications, []);
  const next = all.map((n) => (n.id === notifId && n.recipient_user_id === userId ? { ...n, read: true } : n));
  safeWrite(LS_KEYS.notifications, next);

  const sb = getSupabaseClient();
  if (sb && isUuid(notifId)) {
    void sb.from("user_notifications").update({ read: true }).eq("id", notifId);
  }
  return next.filter((n) => n.recipient_user_id === userId);
}

export function dismissUserNotification(userId: string, notifId: string): UserNotification[] {
  const all = safeRead<UserNotification[]>(LS_KEYS.notifications, DEMO_NOTIFICATIONS);
  const existsInAll = all.some((n) => n.id === notifId && n.recipient_user_id === userId);
  const base = existsInAll
    ? all
    : [...all, ...DEMO_NOTIFICATIONS.filter((n) => n.id === notifId && n.recipient_user_id === userId)];

  const next = base.map((n) =>
    n.id === notifId && n.recipient_user_id === userId ? { ...n, dismissed: true, read: true } : n,
  );
  safeWrite(LS_KEYS.notifications, next);

  const dismissedEntries = safeRead<DismissedNotifEntry[]>(LS_KEYS.dismissedNotifIds, []);
  if (!dismissedEntries.some((e) => e.userId === userId && e.notifId === notifId)) {
    safeWrite(LS_KEYS.dismissedNotifIds, [...dismissedEntries, { userId, notifId }]);
  }

  const sb = getSupabaseClient();
  if (sb && isUuid(notifId)) {
    void sb.from("user_notifications").delete().eq("id", notifId);
  }
  if (typeof window !== "undefined" && isUuid(notifId) && typeof fetch === "function") {
    void fetch("/api/social/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "dismiss_notification", notificationId: notifId }),
    }).catch(() => {});
  }
  return getUserNotifications(userId);
}

export function undismissUserNotification(userId: string, notifId: string): UserNotification[] {
  const all = safeRead<UserNotification[]>(LS_KEYS.notifications, DEMO_NOTIFICATIONS);
  const next = all.map((n) =>
    n.id === notifId && n.recipient_user_id === userId ? { ...n, dismissed: false } : n,
  );
  safeWrite(LS_KEYS.notifications, next);

  const dismissedEntries = safeRead<DismissedNotifEntry[]>(LS_KEYS.dismissedNotifIds, []);
  safeWrite(
    LS_KEYS.dismissedNotifIds,
    dismissedEntries.filter((e) => !(e.userId === userId && e.notifId === notifId)),
  );
  return getUserNotifications(userId);
}

export function dismissAllUserNotifications(userId: string): UserNotification[] {
  const current = getUserNotifications(userId);
  const all = safeRead<UserNotification[]>(LS_KEYS.notifications, DEMO_NOTIFICATIONS);
  const currentIds = new Set(current.map((n) => n.id));
  const merged = [
    ...all.filter((n) => n.recipient_user_id !== userId || !currentIds.has(n.id)),
    ...current.map((n) => ({ ...n, dismissed: true, read: true })),
  ];
  safeWrite(LS_KEYS.notifications, merged);

  const dismissedEntries = safeRead<DismissedNotifEntry[]>(LS_KEYS.dismissedNotifIds, []);
  const nextEntries = [...dismissedEntries];
  for (const n of current) {
    if (!nextEntries.some((e) => e.userId === userId && e.notifId === n.id)) {
      nextEntries.push({ userId, notifId: n.id });
    }
  }
  safeWrite(LS_KEYS.dismissedNotifIds, nextEntries);
  return getUserNotifications(userId);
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

function sendFriendRequestToTarget(
  sender: UserProfile,
  target: UserProfile,
): { ok: boolean; friendships?: Friendship[]; targetUser?: UserProfile; error?: string; autoAccepted?: boolean } {
  if (target.id === sender.id) {
    return { ok: false, error: "You cannot send a friend request to yourself." };
  }

  const current = getFriendships();
  const existing = current.find(
    (f) =>
      (f.user_a === sender.id && f.user_b === target.id) ||
      (f.user_a === target.id && f.user_b === sender.id),
  );

  if (existing?.status === "accepted") {
    return { ok: false, error: `You are already friends with ${target.name}.` };
  }
  if (existing?.status === "pending" && existing.user_a === sender.id) {
    return { ok: false, error: `Friend request already pending with ${target.name}.` };
  }

  // If target already sent us a pending request, auto-accept and notify them
  if (existing?.status === "pending" && existing.user_b === sender.id) {
    const next: Friendship[] = current.map((f) =>
      f.id === existing.id ? { ...f, status: "accepted" } : f,
    );
    safeWrite(LS_KEYS.friendships, next);
    addUserNotification({
      recipient_user_id: target.id,
      sender_user_id: sender.id,
      sender_name: sender.name,
      sender_email: sender.email,
      type: "friend_accepted",
      message: `${sender.name} accepted your friend request!`,
      related_id: existing.id,
    });
    return { ok: true, friendships: next, targetUser: target, autoAccepted: true };
  }

  const newFriendship: Friendship = {
    id: generateUuid(),
    user_a: sender.id,
    user_b: target.id,
    status: "pending",
  };
  const next = [...current, newFriendship];
  safeWrite(LS_KEYS.friendships, next);

  const sb = getSupabaseClient();
  if (sb && isUuid(sender.id) && isUuid(target.id)) {
    void sb.from("friendships").insert({
      id: newFriendship.id,
      user_a: sender.id,
      user_b: target.id,
      status: "pending",
    });
    if (typeof window !== "undefined") {
      void fetch("/api/social/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create_friendship", friendship: newFriendship }),
      }).catch(() => {});
    }
  }

  addUserNotification({
    recipient_user_id: target.id,
    sender_user_id: sender.id,
    sender_name: sender.name,
    sender_email: sender.email,
    type: "friend_request",
    message: `${sender.name} (${sender.email ?? sender.username ?? "neighbor"}) sent you a friend request.`,
    related_id: newFriendship.id,
  });

  return { ok: true, friendships: next, targetUser: target };
}

export function sendFriendRequestById(
  sender: UserProfile,
  targetUserId: string,
  knownUsers: UserProfile[] = [],
): { ok: boolean; friendships?: Friendship[]; targetUser?: UserProfile; error?: string; autoAccepted?: boolean } {
  const target =
    knownUsers.find((u) => u.id === targetUserId) ??
    getAllUsers().find((u) => u.id === targetUserId);
  if (!target) {
    return { ok: false, error: "Could not find that neighbor's account." };
  }
  return sendFriendRequestToTarget(sender, target);
}

export function sendFriendRequestByEmail(
  sender: UserProfile,
  emailOrUsername: string,
): { ok: boolean; friendships?: Friendship[]; targetUser?: UserProfile; error?: string; autoAccepted?: boolean } {
  const clean = emailOrUsername.trim().toLowerCase();
  if (!clean) {
    return { ok: false, error: "Please enter a friend's email address." };
  }
  const users = getAllUsers();
  const target = users.find(
    (u) =>
      (u.email ?? "").toLowerCase() === clean ||
      (u.username ?? "").toLowerCase() === clean,
  );
  if (!target) {
    return {
      ok: false,
      error: "No Sunroom account found with that email or username. Make sure your neighbor has created an account.",
    };
  }
  return sendFriendRequestToTarget(sender, target);
}

export function acceptFriendRequest(friendshipId: string, accepter: UserProfile): Friendship[] {
  const current = getFriendships();
  const target = current.find((f) => f.id === friendshipId);
  const next: Friendship[] = current.map((f) =>
    f.id === friendshipId ? { ...f, status: "accepted" } : f,
  );
  safeWrite(LS_KEYS.friendships, next);

  const sb = getSupabaseClient();
  if (sb && isUuid(friendshipId)) {
    void sb.from("friendships").update({ status: "accepted" }).eq("id", friendshipId);
    if (typeof window !== "undefined") {
      void fetch("/api/social/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "accept_friendship", friendshipId }),
      }).catch(() => {});
    }
  }

  if (target) {
    const senderId = target.user_a === accepter.id ? target.user_b : target.user_a;
    addUserNotification({
      recipient_user_id: senderId,
      sender_user_id: accepter.id,
      sender_name: accepter.name,
      sender_email: accepter.email,
      type: "friend_accepted",
      message: `${accepter.name} accepted your friend request.`,
      related_id: friendshipId,
    });
  }
  return next;
}

export function declineFriendRequest(friendshipId: string): Friendship[] {
  const current = getFriendships();
  const next = current.filter((f) => f.id !== friendshipId);
  safeWrite(LS_KEYS.friendships, next);

  const sb = getSupabaseClient();
  if (sb && isUuid(friendshipId)) {
    void sb.from("friendships").delete().eq("id", friendshipId);
  }
  if (typeof window !== "undefined" && isUuid(friendshipId) && typeof fetch === "function") {
    void fetch("/api/social/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "decline_friendship", friendshipId }),
    }).catch(() => {});
  }
  return next;
}

export function unfriendUser(userA: string, userB: string): Friendship[] {
  const current = getFriendships();
  const removed = current.find(
    (f) =>
      (f.user_a === userA && f.user_b === userB) ||
      (f.user_a === userB && f.user_b === userA),
  );
  const next = current.filter((f) => f.id !== removed?.id);
  safeWrite(LS_KEYS.friendships, next);

  const sb = getSupabaseClient();
  if (sb && isUuid(removed?.id)) {
    void sb.from("friendships").delete().eq("id", removed.id);
  }
  if (typeof window !== "undefined" && isUuid(userA) && isUuid(userB) && typeof fetch === "function") {
    void fetch("/api/social/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "unfriend", userA, userB }),
    }).catch(() => {});
  }
  return next;
}

export function getGroups(): CommunityGroup[] {
  return safeRead<CommunityGroup[]>(LS_KEYS.groups, DEMO_GROUPS);
}

export function createGroup(
  name: string,
  description: string,
  creatorId: string,
  invitedMemberIds: string[] = [],
  creatorName = "A neighbor",
): CommunityGroup[] {
  const current = getGroups();
  const uniqueMembers = Array.from(new Set([creatorId, ...invitedMemberIds]));
  const newGroup: CommunityGroup = {
    id: generateUuid(),
    name,
    description,
    created_by: creatorId,
    member_ids: uniqueMembers,
  };
  const next = [...current, newGroup];
  safeWrite(LS_KEYS.groups, next);

  const sb = getSupabaseClient();
  if (sb && isUuid(creatorId)) {
    void sb
      .from("groups")
      .insert({
        id: newGroup.id,
        name,
        description,
        created_by: creatorId,
      })
      .then(() => {
        const rows = uniqueMembers
          .filter((id) => isUuid(id))
          .map((uid) => ({
            group_id: newGroup.id,
            user_id: uid,
            role: uid === creatorId ? "owner" : "member",
          }));
        if (rows.length > 0) {
          void sb.from("group_members").insert(rows);
        }
      });
  }
  postSocialSync({ action: "create_group", group: newGroup });

  for (const memberId of uniqueMembers) {
    if (memberId !== creatorId) {
      addUserNotification({
        recipient_user_id: memberId,
        sender_user_id: creatorId,
        sender_name: creatorName,
        type: "group_invite",
        message: `${creatorName} added you to the group "${name}".`,
        related_id: newGroup.id,
      });
    }
  }
  return next;
}

export function deleteGroup(groupId: string): {
  groups: CommunityGroup[];
  boards: EventBoard[];
  userEvents: UserEventState[];
} {
  const nextGroups = getGroups().filter((g) => g.id !== groupId);
  safeWrite(LS_KEYS.groups, nextGroups);

  const nextBoards = getBoards().filter((b) => b.group_id !== groupId);
  safeWrite(LS_KEYS.boards, nextBoards);

  const nextUserEvents = getAllUserEvents().map((ue) =>
    ue.visibility === "group" && ue.group_id === groupId
      ? { ...ue, visibility: "private" as EventVisibility, group_id: null }
      : ue,
  );
  safeWrite(LS_KEYS.userEvents, nextUserEvents);

  const sb = getSupabaseClient();
  if (sb && isUuid(groupId)) {
    void sb.from("groups").delete().eq("id", groupId);
  }
  postSocialSync({ action: "delete_group", groupId });

  return { groups: nextGroups, boards: nextBoards, userEvents: nextUserEvents };
}

export function getBoards(): EventBoard[] {
  return safeRead<EventBoard[]>(LS_KEYS.boards, DEMO_BOARDS);
}

export function createBoard(
  groupId: string,
  name: string,
  description: string,
  creatorId?: string,
): EventBoard[] {
  const current = getBoards();
  const newBoard: EventBoard = {
    id: generateUuid(),
    group_id: groupId,
    name,
    description,
    created_by: creatorId,
    items: [],
  };
  const next: EventBoard[] = [...current, newBoard];
  safeWrite(LS_KEYS.boards, next);

  const sb = getSupabaseClient();
  if (sb && isUuid(groupId)) {
    void sb.from("boards").insert({
      id: newBoard.id,
      group_id: groupId,
      name,
      description,
      created_by: isUuid(creatorId) ? creatorId : null,
    });
  }
  postSocialSync({ action: "create_board", board: newBoard });
  return next;
}

export function deleteBoard(boardId: string, requesterId: string): EventBoard[] {
  const current = getBoards();
  const target = current.find((b) => b.id === boardId);
  if (!target) return current;

  const ownerId =
    target.created_by ?? getGroups().find((g) => g.id === target.group_id)?.created_by;
  if (ownerId && ownerId !== requesterId) {
    return current;
  }

  const next = current.filter((b) => b.id !== boardId);
  safeWrite(LS_KEYS.boards, next);

  const sb = getSupabaseClient();
  if (sb && isUuid(boardId)) {
    void sb.from("boards").delete().eq("id", boardId);
  }
  postSocialSync({ action: "delete_board", boardId });
  return next;
}

export function addEventToBoard(boardId: string, eventId: string, userId: string, note?: string): EventBoard[] {
  const current = getBoards();
  const now = new Date().toISOString();
  const next = current.map((board) => {
    if (board.id !== boardId) return board;
    if (board.items.some((it) => it.event_id === eventId)) return board;
    return {
      ...board,
      items: [...board.items, { event_id: eventId, added_by: userId, note, created_at: now }],
    };
  });
  safeWrite(LS_KEYS.boards, next);

  const sb = getSupabaseClient();
  if (sb && isUuid(boardId) && isUuid(userId)) {
    void sb.from("board_items").upsert({
      board_id: boardId,
      event_id: eventId,
      added_by: userId,
      note: note ?? null,
      created_at: now,
    });
  }
  postSocialSync({
    action: "pin_to_board",
    boardItem: { board_id: boardId, event_id: eventId, added_by: userId, note, created_at: now },
  });
  return next;
}

export function removeEventFromBoard(boardId: string, eventId: string): EventBoard[] {
  const current = getBoards();
  const next = current.map((board) => {
    if (board.id !== boardId) return board;
    return {
      ...board,
      items: board.items.filter((it) => it.event_id !== eventId),
    };
  });
  safeWrite(LS_KEYS.boards, next);

  const sb = getSupabaseClient();
  if (sb && isUuid(boardId)) {
    void sb.from("board_items").delete().eq("board_id", boardId).eq("event_id", eventId);
  }
  postSocialSync({ action: "unpin_from_board", boardId, eventId });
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
    id: generateUuid(),
    from_user: fromUser,
    to_user: toUser,
    text,
    shared_event_id: sharedEventId ?? null,
    created_at: new Date().toISOString(),
  };
  const current = getMessages();
  const next = [...current, msg];
  safeWrite(LS_KEYS.messages, next);
  postSocialSync({ action: "send_message", message: msg });
  return next;
}

export function getActiveUserIds(user: Pick<UserProfile, "id" | "username">): Set<string> {
  const ids = new Set<string>([user.id]);
  const demo = DEMO_ACCOUNTS.find(
    (a) => a.username.toLowerCase() === (user.username ?? "").toLowerCase(),
  );
  if (demo) ids.add(demo.user.id);
  return ids;
}

export function filterGroupsForUser(
  groups: CommunityGroup[],
  user: Pick<UserProfile, "id" | "username">,
): CommunityGroup[] {
  const activeUserIds = getActiveUserIds(user);
  return groups.filter(
    (g) =>
      activeUserIds.has(g.created_by) ||
      g.member_ids.some((id) => activeUserIds.has(id)),
  );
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

function mapSupabaseRowToUserProfile(row: Record<string, unknown>): UserProfile {
  return {
    id: String(row.id),
    name: String(row.name ?? "Neighbor"),
    username: row.username ? String(row.username) : undefined,
    email: row.email ? String(row.email) : undefined,
    bio: row.bio ? String(row.bio) : undefined,
    avatar_color: String(row.avatar_color ?? "#FA855A"),
    age_range: String(row.age_range ?? "prefer_not_to_say"),
    interests: Array.isArray(row.interests) ? (row.interests as UserProfile["interests"]) : ["food", "music"],
    hobbies: Array.isArray(row.hobbies) ? (row.hobbies as string[]) : [],
    audience_tags: Array.isArray(row.audience_tags) ? (row.audience_tags as string[]) : [],
    access_needs: Array.isArray(row.access_needs) ? (row.access_needs as string[]) : [],
    onboarding_completed: Boolean(row.onboarding_completed ?? true),
  };
}

export async function registerAccountAsync(input: {
  name: string;
  email: string;
  password: string;
  username?: string;
  bio?: string;
  age_range?: string;
  interests?: UserProfile["interests"];
  audience_tags?: string[];
  access_needs?: string[];
}): Promise<{ ok: boolean; user?: UserProfile; error?: string; needsEmailConfirm?: boolean }> {
  const cleanName = input.name.trim();
  const cleanEmail = input.email.trim().toLowerCase();
  if (!cleanName || !cleanEmail || !cleanEmail.includes("@")) {
    return { ok: false, error: "Please enter your name and a valid email address." };
  }
  if (input.password.length < 6) {
    return { ok: false, error: "Password must be at least 6 characters." };
  }

  const sb = getSupabaseClient();
  if (!sb) {
    return registerAccount(input);
  }

  const slugBase =
    cleanEmail
      .split("@")[0]
      .replace(/[^a-z0-9_]/g, "_")
      .slice(0, 18) || "neighbor";
  const requestedUsername = input.username ? normalizeUsername(input.username) : "";
  const username =
    requestedUsername.length >= 3
      ? requestedUsername
      : `${slugBase}_${Math.floor(100 + Math.random() * 900)}`;
  const palette = ["#FFDE96", "#62C4DA", "#FA855A", "#D95D24"];
  const avatarColor = palette[cleanName.length % palette.length];
  const interests: UserProfile["interests"] =
    input.interests && input.interests.length > 0 ? input.interests : ["food", "music"];
  const audienceTags =
    input.audience_tags && input.audience_tags.length > 0
      ? input.audience_tags
      : ["prefer_not_to_say"];
  const accessNeeds =
    input.access_needs && input.access_needs.length > 0
      ? input.access_needs
      : ["prefer_not_to_say"];
  const cleanBio = input.bio?.trim() || "New Sunroom neighbor in Tampa Bay.";

  const { data, error } = await sb.auth.signUp({
    email: cleanEmail,
    password: input.password,
    options: {
      data: {
        name: cleanName,
        username,
        avatar_color: avatarColor,
        age_range: input.age_range || "prefer_not_to_say",
      },
    },
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  if (!data.user) {
    return { ok: false, error: "Could not create Supabase user." };
  }

  const newUser: UserProfile = {
    id: data.user.id,
    name: cleanName,
    username,
    email: cleanEmail,
    bio: cleanBio,
    avatar_color: avatarColor,
    age_range: input.age_range || "prefer_not_to_say",
    interests,
    hobbies: [],
    audience_tags: audienceTags,
    access_needs: accessNeeds,
    onboarding_completed: true,
  };

  if (data.session) {
    await sb.from("users").upsert({
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      username: newUser.username,
      bio: newUser.bio,
      avatar_color: newUser.avatar_color,
      age_range: newUser.age_range,
      interests: newUser.interests,
      hobbies: newUser.hobbies,
      audience_tags: newUser.audience_tags,
      access_needs: newUser.access_needs,
      onboarding_completed: true,
      updated_at: new Date().toISOString(),
    });
  }

  const nextAccounts = [
    ...getRegisteredAccounts().filter((a) => a.user.id !== newUser.id),
    { username, password: input.password, user: newUser },
  ];
  safeWrite(LS_KEYS.registeredAccounts, nextAccounts);
  safeWrite(LS_KEYS.loggedOut, false);
  safeWrite(LS_KEYS.activeUser, newUser);

  return { ok: true, user: newUser, needsEmailConfirm: !data.session };
}

export async function authenticateAccountAsync(
  identifier: string,
  password: string,
): Promise<{ ok: boolean; user?: UserProfile; error?: string }> {
  const clean = identifier.trim().toLowerCase();
  if (!clean || !password) {
    return { ok: false, error: "Please enter your email/username and password." };
  }

  if (
    clean === ADMIN_ACCOUNT.username.toLowerCase() &&
    password === ADMIN_ACCOUNT.password
  ) {
    safeWrite(LS_KEYS.loggedOut, false);
    safeWrite(LS_KEYS.activeUser, ADMIN_ACCOUNT.user);
    return { ok: true, user: ADMIN_ACCOUNT.user };
  }

  const sb = getSupabaseClient();
  if (sb) {
    let loginEmail = clean;
    if (!clean.includes("@")) {
      const { data: userRow } = await sb
        .from("users")
        .select("email")
        .ilike("username", clean)
        .maybeSingle();
      if (userRow?.email) {
        loginEmail = String(userRow.email).toLowerCase();
      }
    }

    if (loginEmail.includes("@")) {
      const { data, error } = await sb.auth.signInWithPassword({
        email: loginEmail,
        password,
      });
      if (!error && data.user) {
        const { data: profileRow } = await sb
          .from("users")
          .select("*")
          .eq("id", data.user.id)
          .maybeSingle();

        const userProfile: UserProfile = profileRow
          ? mapSupabaseRowToUserProfile(profileRow as Record<string, unknown>)
          : {
              id: data.user.id,
              name: String(data.user.user_metadata?.name ?? loginEmail.split("@")[0]),
              username: data.user.user_metadata?.username
                ? String(data.user.user_metadata.username)
                : undefined,
              email: data.user.email ?? loginEmail,
              avatar_color: "#FA855A",
              age_range: "prefer_not_to_say",
              interests: ["food", "music"],
              hobbies: [],
              audience_tags: [],
              access_needs: [],
              onboarding_completed: true,
            };

        safeWrite(LS_KEYS.loggedOut, false);
        safeWrite(LS_KEYS.activeUser, userProfile);
        return { ok: true, user: userProfile };
      }
      if (error && !error.message.toLowerCase().includes("fetch")) {
        // Fall through to local fallback only if not found locally
        const localUser = authenticateDemoAccount(clean, password);
        if (localUser) return { ok: true, user: localUser };
        return { ok: false, error: error.message };
      }
    }
  }

  const localUser = authenticateDemoAccount(clean, password);
  if (!localUser) {
    return { ok: false, error: "Invalid email/username or password." };
  }
  return { ok: true, user: localUser };
}

export async function loadSupabaseUsers(): Promise<UserProfile[]> {
  const local = getAllUsers();
  let remoteUsers: UserProfile[] = [];
  let remoteSynced = false;

  if (typeof window !== "undefined") {
    try {
      const resp = await fetch("/api/social/sync");
      if (resp.ok) {
        const payload = (await resp.json()) as { users?: Record<string, unknown>[] };
        if (Array.isArray(payload.users)) {
          remoteUsers = payload.users.map((r) => mapSupabaseRowToUserProfile(r));
          remoteSynced = true;
        }
      }
    } catch {
      // Offline fallback
    }
  }

  if (!remoteSynced) {
    const sb = getSupabaseClient();
    if (sb) {
      try {
        const { data, error } = await sb.from("users").select("*").limit(100);
        if (!error && data) {
          remoteUsers = data.map((r) => mapSupabaseRowToUserProfile(r as Record<string, unknown>));
          remoteSynced = true;
        }
      } catch {
        // Offline fallback
      }
    }
  }

  if (remoteSynced) {
    // Prune localStorage registeredAccounts of users deleted from Supabase, while preserving DEMO_USERS
    const remoteIds = new Set(remoteUsers.map((u) => u.id));
    const prunedLocal = getRegisteredAccounts().filter((acc) => remoteIds.has(acc.user.id));
    safeWrite(LS_KEYS.registeredAccounts, prunedLocal);

    const byKey = new Map<string, UserProfile>();
    for (const u of [...DEMO_USERS, ...remoteUsers]) {
      const key = u.email ? `email:${u.email.toLowerCase()}` : `id:${u.id}`;
      byKey.set(key, withSavedAvatar(u));
    }
    return Array.from(byKey.values());
  }

  // Offline fallback: return local accounts
  const byKey = new Map<string, UserProfile>();
  for (const u of local) {
    const key = u.email ? `email:${u.email.toLowerCase()}` : `id:${u.id}`;
    byKey.set(key, withSavedAvatar(u));
  }
  return Array.from(byKey.values());
}

export async function sendFriendRequestByEmailAsync(
  sender: UserProfile,
  emailOrUsername: string,
): Promise<{ ok: boolean; friendships?: Friendship[]; targetUser?: UserProfile; error?: string; autoAccepted?: boolean }> {
  const localRes = sendFriendRequestByEmail(sender, emailOrUsername);
  if (localRes.ok) return localRes;

  const clean = emailOrUsername.trim().toLowerCase();
  if (!clean) return localRes;

  const sb = getSupabaseClient();
  if (sb) {
    try {
      const { data: byEmail } = await sb
        .from("users")
        .select("*")
        .ilike("email", clean)
        .maybeSingle();

      if (byEmail) {
        return sendFriendRequestToTarget(sender, mapSupabaseRowToUserProfile(byEmail as Record<string, unknown>));
      }

      const { data: byUsername, error: usernameErr } = await sb
        .from("users")
        .select("*")
        .ilike("username", clean)
        .maybeSingle();

      if (!usernameErr && byUsername) {
        return sendFriendRequestToTarget(sender, mapSupabaseRowToUserProfile(byUsername as Record<string, unknown>));
      }
    } catch {
      // Fall through to server lookup
    }
  }

  try {
    const resp = await fetch(`/api/users/lookup?q=${encodeURIComponent(clean)}`);
    if (resp.ok) {
      const payload = (await resp.json()) as { user?: Record<string, unknown> | null };
      if (payload.user) {
        return sendFriendRequestToTarget(sender, mapSupabaseRowToUserProfile(payload.user));
      }
    }
  } catch {
    // Offline fallback
  }

  return localRes;
}

export async function loadRemoteSocialState(
  userId: string,
): Promise<{
  friendships: Friendship[];
  notifications: UserNotification[];
  groups: CommunityGroup[];
  boards: EventBoard[];
  messages: DirectMessage[];
  userEvents: UserEventState[];
}> {
  const localFriendships = getFriendships();
  const localNotifs = getUserNotifications(userId);
  const localGroups = getGroups();
  const localBoards = getBoards();
  const localMessages = getMessages();
  const localUserEvents = getAllUserEvents();

  if (!isUuid(userId) || typeof window === "undefined") {
    return {
      friendships: localFriendships,
      notifications: localNotifs,
      groups: localGroups,
      boards: localBoards,
      messages: localMessages,
      userEvents: localUserEvents,
    };
  }

  try {
    const resp = await fetch(`/api/social/sync?userId=${encodeURIComponent(userId)}`);
    if (!resp.ok) {
      return {
        friendships: localFriendships,
        notifications: localNotifs,
        groups: localGroups,
        boards: localBoards,
        messages: localMessages,
        userEvents: localUserEvents,
      };
    }
    const data = (await resp.json()) as {
      friendships?: Friendship[];
      notifications?: UserNotification[];
      groups?: CommunityGroup[];
      boards?: EventBoard[];
      messages?: DirectMessage[];
      userEvents?: UserEventState[];
    };

    // Trust remote friendships from Supabase so unfriending on one side removes it on the other side
    const otherUserFriendships = localFriendships.filter(
      (f) => f.user_a !== userId && f.user_b !== userId,
    );
    const remoteFriendships = data.friendships ?? [];
    const mergedFriendships = [...otherUserFriendships, ...remoteFriendships];
    safeWrite(LS_KEYS.friendships, mergedFriendships);

    // Trust remote notifications from Supabase so dismissed/accepted notifications don't reappear on refresh
    const dismissedIds = getDismissedNotifIdSet(userId);
    const remoteNotifs = (data.notifications ?? [])
      .map((n) => (dismissedIds.has(n.id) ? { ...n, dismissed: true, read: true } : n))
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    const allStoredNotifs = safeRead<UserNotification[]>(LS_KEYS.notifications, []);
    const otherNotifs = allStoredNotifs.filter((n) => n.recipient_user_id !== userId);
    safeWrite(LS_KEYS.notifications, [...remoteNotifs, ...otherNotifs]);

    const remoteGroups = data.groups ?? [];
    const groupMap = new Map<string, CommunityGroup>();
    for (const g of localGroups.length > 0 ? localGroups : DEMO_GROUPS) groupMap.set(g.id, g);
    for (const g of remoteGroups) groupMap.set(g.id, g);
    const mergedGroups = Array.from(groupMap.values());
    safeWrite(LS_KEYS.groups, mergedGroups);

    const remoteBoards = data.boards ?? [];
    const boardMap = new Map<string, EventBoard>();
    for (const b of localBoards.length > 0 ? localBoards : DEMO_BOARDS) boardMap.set(b.id, b);
    for (const b of remoteBoards) boardMap.set(b.id, b);
    const mergedBoards = Array.from(boardMap.values());
    safeWrite(LS_KEYS.boards, mergedBoards);

    const remoteMessages = data.messages ?? [];
    const msgMap = new Map<string, DirectMessage>();
    for (const m of localMessages.length > 0 ? localMessages : DEMO_MESSAGES) msgMap.set(m.id, m);
    for (const m of remoteMessages) msgMap.set(m.id, m);
    const mergedMessages = Array.from(msgMap.values()).sort(
      (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
    );
    safeWrite(LS_KEYS.messages, mergedMessages);

    const ueMap = new Map<string, UserEventState>();
    for (const ue of localUserEvents) ueMap.set(`${ue.user_id}|${ue.event_id}`, ue);
    for (const ue of data.userEvents ?? []) ueMap.set(`${ue.user_id}|${ue.event_id}`, ue);
    const mergedUserEvents = Array.from(ueMap.values());
    safeWrite(LS_KEYS.userEvents, mergedUserEvents);

    return {
      friendships: mergedFriendships,
      notifications: remoteNotifs,
      groups: mergedGroups,
      boards: mergedBoards,
      messages: mergedMessages,
      userEvents: mergedUserEvents,
    };
  } catch {
    return {
      friendships: localFriendships,
      notifications: localNotifs,
      groups: localGroups,
      boards: localBoards,
      messages: localMessages,
      userEvents: localUserEvents,
    };
  }
}

export async function signOutSupabase(): Promise<void> {
  const sb = getSupabaseClient();
  if (!sb) return;
  try {
    await sb.auth.signOut();
  } catch {
    // Ignore sign-out errors offline
  }
}

export type { EventVisibility };
