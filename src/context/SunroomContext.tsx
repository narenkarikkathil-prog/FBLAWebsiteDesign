"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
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
import {
  acceptFriendRequest,
  addEventToBoard,
  authenticateDemoAccount,
  countVisibleFriendsGoing,
  createBoard,
  createGroup,
  declineFriendRequest,
  deleteBoard,
  deleteGroup,
  dismissAlert,
  dismissUserNotification as dismissUserNotifStore,
  getActiveUser,
  getAllUserEvents,
  getAllUsers,
  getBoards,
  getDemoUsers,
  getDismissedAlerts,
  getFriendships,
  getGroups,
  getMessages,
  getSnapshotEvents,
  getSupabaseClient,
  getUserNotifications,
  isSessionLoggedOut,
  loadEvents,
  markNotificationRead,
  registerAccount,
  saveActiveUser,
  sendFriendRequestByEmail,
  sendFriendRequestById,
  sendMessage,
  setSessionLoggedOut,
  switchDemoUser,
  undismissAlert,
  unfriendUser,
  upsertUserEvent,
} from "@/lib/data-client";
import { initSessionTimer, trackMetric } from "@/lib/analytics";

interface SunroomContextValue {
  events: CommunityEvent[];
  dataMode: "supabase" | "offline_snapshot";
  syncedAt: string;
  activeUser: UserProfile;
  isAuthenticated: boolean;
  demoUsers: UserProfile[];
  userEvents: UserEventState[];
  dismissedAlerts: DismissedAlert[];
  userNotifications: UserNotification[];
  friendships: Friendship[];
  groups: CommunityGroup[];
  boards: EventBoard[];
  messages: DirectMessage[];
  activeModalEvent: CommunityEvent | null;
  onboardingOpen: boolean;
  setOnboardingOpen: (open: boolean) => void;
  openEventModal: (event: CommunityEvent) => void;
  closeEventModal: () => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  selectDemoUser: (userId: string) => void;
  loginWithCredentials: (identifier: string, password: string) => { ok: boolean; error?: string };
  registerUser: (input: {
    name: string;
    email: string;
    password: string;
    age_range?: string;
    interests?: UserProfile["interests"];
  }) => { ok: boolean; error?: string };
  logout: () => void;
  toggleStar: (eventId: string) => void;
  toggleBookmark: (eventId: string) => void;
  setSignedUp: (eventId: string, signedUp: boolean) => void;
  setVisibility: (eventId: string, visibility: EventVisibility, groupId?: string | null) => void;
  dismissStatusAlert: (event: CommunityEvent) => void;
  restoreStatusAlert: (event: CommunityEvent) => void;
  markUserNotificationRead: (notifId: string) => void;
  dismissUserNotification: (notifId: string) => void;
  getUserEventState: (eventId: string) => UserEventState | undefined;
  getFriendsGoingCount: (eventId: string) => number;
  addFriend: (targetUserId: string) => { ok: boolean; message?: string; error?: string };
  sendFriendRequest: (email: string) => { ok: boolean; message?: string; error?: string };
  acceptFriend: (friendshipId: string) => void;
  declineFriend: (friendshipId: string) => void;
  unfriend: (targetUserId: string) => void;
  addGroup: (name: string, description: string, memberIds?: string[]) => void;
  removeGroup: (groupId: string) => void;
  addBoard: (groupId: string, name: string, description: string) => void;
  removeBoard: (boardId: string) => void;
  pinToBoard: (boardId: string, eventId: string, note?: string) => void;
  sendDirectMessage: (toUser: string, text: string, sharedEventId?: string | null) => Promise<void>;
}

const SunroomContext = createContext<SunroomContextValue | null>(null);

export function SunroomProvider({ children }: { children: React.ReactNode }) {
  const initialSnap = useMemo(() => getSnapshotEvents(), []);
  const [events, setEvents] = useState<CommunityEvent[]>(initialSnap.events);
  const [dataMode, setDataMode] = useState<"supabase" | "offline_snapshot">("offline_snapshot");
  const [syncedAt, setSyncedAt] = useState<string>(initialSnap.syncedAt);

  const [demoUsers, setDemoUsers] = useState<UserProfile[]>(() => getDemoUsers());
  const [activeUser, setActiveUser] = useState<UserProfile>(() => getDemoUsers()[0]);
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [userEvents, setUserEvents] = useState<UserEventState[]>([]);
  const [dismissedAlerts, setDismissedAlerts] = useState<DismissedAlert[]>([]);
  const [userNotifications, setUserNotifications] = useState<UserNotification[]>([]);
  const [friendships, setFriendships] = useState<Friendship[]>([]);
  const [groups, setGroups] = useState<CommunityGroup[]>([]);
  const [boards, setBoards] = useState<EventBoard[]>([]);
  const [messages, setMessages] = useState<DirectMessage[]>([]);

  const [activeModalEvent, setActiveModalEvent] = useState<CommunityEvent | null>(null);
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  // Hydrate client local state & Supabase live feed if configured
  useEffect(() => {
    initSessionTimer();
    const loggedOut = isSessionLoggedOut();
    const user = getActiveUser();
    setDemoUsers(getAllUsers());
    setIsAuthenticated(!loggedOut);
    setActiveUser(user);
    setUserEvents(getAllUserEvents());
    setDismissedAlerts(getDismissedAlerts(user.id));
    setUserNotifications(getUserNotifications(user.id));
    setFriendships(getFriendships());
    setGroups(getGroups());
    setBoards(getBoards());
    setMessages(getMessages());

    void loadEvents().then((res) => {
      setEvents(res.events);
      setDataMode(res.mode);
      setSyncedAt(res.syncedAt);
    });
  }, []);

  // Optional Supabase Realtime subscription for DMs & Notifications
  useEffect(() => {
    const sb = getSupabaseClient();
    if (!sb) return;
    const channel = sb
      .channel("sunroom-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          const incoming = payload.new as DirectMessage;
          setMessages((prev) =>
            prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming],
          );
        },
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "user_notifications" },
        (payload) => {
          const incoming = payload.new as UserNotification;
          if (incoming.recipient_user_id === activeUser.id) {
            setUserNotifications((prev) =>
              prev.some((n) => n.id === incoming.id) ? prev : [incoming, ...prev],
            );
          }
        },
      )
      .subscribe();

    return () => {
      void sb.removeChannel(channel);
    };
  }, [activeUser.id]);

  const openEventModal = useCallback((event: CommunityEvent) => {
    trackMetric("pin_click");
    trackMetric("pin_flip");
    setActiveModalEvent(event);
  }, []);

  const closeEventModal = useCallback(() => {
    setActiveModalEvent(null);
  }, []);

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setActiveUser((prev) => {
      const next = saveActiveUser({ ...prev, ...patch });
      return next;
    });
  }, []);

  const selectDemoUser = useCallback((userId: string) => {
    const switched = switchDemoUser(userId);
    setSessionLoggedOut(false);
    setIsAuthenticated(true);
    setActiveUser(switched);
    setDismissedAlerts(getDismissedAlerts(switched.id));
    setUserNotifications(getUserNotifications(switched.id));
  }, []);

  const loginWithCredentials = useCallback((identifier: string, password: string) => {
    const user = authenticateDemoAccount(identifier, password);
    if (!user) {
      return { ok: false, error: "Invalid username/email or password. Check the demo credentials below." };
    }
    setIsAuthenticated(true);
    setActiveUser(user);
    setDismissedAlerts(getDismissedAlerts(user.id));
    setUserNotifications(getUserNotifications(user.id));
    return { ok: true };
  }, []);

  const registerUser = useCallback(
    (input: {
      name: string;
      email: string;
      password: string;
      age_range?: string;
      interests?: UserProfile["interests"];
    }) => {
      const res = registerAccount(input);
      if (!res.ok || !res.user) {
        return { ok: false, error: res.error ?? "Sign-up failed." };
      }
      setDemoUsers(getAllUsers());
      setIsAuthenticated(true);
      setActiveUser(res.user);
      setDismissedAlerts(getDismissedAlerts(res.user.id));
      setUserNotifications(getUserNotifications(res.user.id));
      return { ok: true };
    },
    [],
  );

  const logout = useCallback(() => {
    setSessionLoggedOut(true);
    setIsAuthenticated(false);
  }, []);

  const toggleStar = useCallback(
    (eventId: string) => {
      trackMetric("save_toggle");
      const cur = userEvents.find((it) => it.user_id === activeUser.id && it.event_id === eventId);
      const next = upsertUserEvent(activeUser.id, eventId, { starred: !(cur?.starred ?? false) });
      setUserEvents(next);
    },
    [activeUser.id, userEvents],
  );

  const toggleBookmark = useCallback(
    (eventId: string) => {
      trackMetric("save_toggle");
      const cur = userEvents.find((it) => it.user_id === activeUser.id && it.event_id === eventId);
      const next = upsertUserEvent(activeUser.id, eventId, { bookmarked: !(cur?.bookmarked ?? false) });
      setUserEvents(next);
    },
    [activeUser.id, userEvents],
  );

  const setSignedUp = useCallback(
    (eventId: string, signedUp: boolean) => {
      if (signedUp) trackMetric("signup_confirm");
      setUserEvents(upsertUserEvent(activeUser.id, eventId, { signed_up: signedUp }));
    },
    [activeUser.id],
  );

  const setVisibility = useCallback(
    (eventId: string, visibility: EventVisibility, groupId?: string | null) => {
      setUserEvents(
        upsertUserEvent(activeUser.id, eventId, {
          visibility,
          group_id: visibility === "group" ? (groupId ?? groups[0]?.id ?? null) : null,
        }),
      );
    },
    [activeUser.id, groups],
  );

  const dismissStatusAlert = useCallback(
    (event: CommunityEvent) => {
      setDismissedAlerts(dismissAlert(activeUser.id, event.id, event.status_updated_at));
    },
    [activeUser.id],
  );

  const restoreStatusAlert = useCallback(
    (event: CommunityEvent) => {
      setDismissedAlerts(undismissAlert(activeUser.id, event.id, event.status_updated_at));
    },
    [activeUser.id],
  );

  const markUserNotificationRead = useCallback(
    (notifId: string) => {
      setUserNotifications(markNotificationRead(activeUser.id, notifId));
    },
    [activeUser.id],
  );

  const dismissUserNotification = useCallback(
    (notifId: string) => {
      setUserNotifications(dismissUserNotifStore(activeUser.id, notifId));
    },
    [activeUser.id],
  );

  const getUserEventState = useCallback(
    (eventId: string) =>
      userEvents.find((it) => it.user_id === activeUser.id && it.event_id === eventId),
    [userEvents, activeUser.id],
  );

  const getFriendsGoingCount = useCallback(
    (eventId: string) =>
      countVisibleFriendsGoing(eventId, activeUser.id, userEvents, friendships, groups),
    [activeUser.id, userEvents, friendships, groups],
  );

  const addFriend = useCallback(
    (targetUserId: string) => {
      const res = sendFriendRequestById(activeUser, targetUserId);
      if (!res.ok || !res.friendships || !res.targetUser) {
        return { ok: false, error: res.error ?? "Could not send friend request." };
      }
      setFriendships(res.friendships);
      return {
        ok: true,
        message: res.autoAccepted
          ? `${res.targetUser.name} also sent you a request — you are now friends!`
          : `Friend request sent to ${res.targetUser.name}. They received a notification!`,
      };
    },
    [activeUser],
  );

  const sendFriendRequest = useCallback(
    (email: string) => {
      const res = sendFriendRequestByEmail(activeUser, email);
      if (!res.ok || !res.friendships || !res.targetUser) {
        return { ok: false, error: res.error ?? "Could not send friend request." };
      }
      setFriendships(res.friendships);
      return {
        ok: true,
        message: res.autoAccepted
          ? `${res.targetUser.name} also sent you a request — you are now friends!`
          : `Friend request sent to ${res.targetUser.name} (${res.targetUser.email}). They received a notification!`,
      };
    },
    [activeUser],
  );

  const acceptFriend = useCallback(
    (friendshipId: string) => {
      setFriendships(acceptFriendRequest(friendshipId, activeUser));
      setUserNotifications((prev) =>
        dismissUserNotifStore(
          activeUser.id,
          prev.find((n) => n.related_id === friendshipId)?.id ?? "",
        ),
      );
    },
    [activeUser],
  );

  const declineFriend = useCallback(
    (friendshipId: string) => {
      setFriendships(declineFriendRequest(friendshipId));
      setUserNotifications((prev) =>
        dismissUserNotifStore(
          activeUser.id,
          prev.find((n) => n.related_id === friendshipId)?.id ?? "",
        ),
      );
    },
    [activeUser.id],
  );

  const unfriend = useCallback(
    (targetUserId: string) => {
      setFriendships(unfriendUser(activeUser.id, targetUserId));
    },
    [activeUser.id],
  );

  const addGroup = useCallback(
    (name: string, description: string, memberIds: string[] = []) => {
      setGroups(createGroup(name, description, activeUser.id, memberIds, activeUser.name));
    },
    [activeUser.id, activeUser.name],
  );

  const removeGroup = useCallback((groupId: string) => {
    const res = deleteGroup(groupId);
    setGroups(res.groups);
    setBoards(res.boards);
    setUserEvents(res.userEvents);
  }, []);

  const addBoard = useCallback(
    (groupId: string, name: string, description: string) => {
      setBoards(createBoard(groupId, name, description, activeUser.id));
    },
    [activeUser.id],
  );

  const removeBoard = useCallback(
    (boardId: string) => {
      setBoards(deleteBoard(boardId, activeUser.id));
    },
    [activeUser.id],
  );

  const pinToBoard = useCallback(
    (boardId: string, eventId: string, note?: string) => {
      setBoards(addEventToBoard(boardId, eventId, activeUser.id, note));
    },
    [activeUser.id],
  );

  const sendDirectMessage = useCallback(
    async (toUser: string, text: string, sharedEventId?: string | null) => {
      const next = await sendMessage(activeUser.id, toUser, text, sharedEventId);
      setMessages(next);
    },
    [activeUser.id],
  );

  const value: SunroomContextValue = {
    events,
    dataMode,
    syncedAt,
    activeUser,
    isAuthenticated,
    demoUsers,
    userEvents,
    dismissedAlerts,
    friendships,
    groups,
    boards,
    messages,
    activeModalEvent,
    onboardingOpen,
    setOnboardingOpen,
    openEventModal,
    closeEventModal,
    updateProfile,
    selectDemoUser,
    loginWithCredentials,
    registerUser,
    logout,
    toggleStar,
    toggleBookmark,
    setSignedUp,
    setVisibility,
    dismissStatusAlert,
    restoreStatusAlert,
    userNotifications,
    markUserNotificationRead,
    dismissUserNotification,
    getUserEventState,
    getFriendsGoingCount,
    addFriend,
    sendFriendRequest,
    acceptFriend,
    declineFriend,
    unfriend,
    addGroup,
    removeGroup,
    addBoard,
    removeBoard,
    pinToBoard,
    sendDirectMessage,
  };

  return <SunroomContext.Provider value={value}>{children}</SunroomContext.Provider>;
}

export function useSunroom() {
  const ctx = useContext(SunroomContext);
  if (!ctx) throw new Error("useSunroom must be used inside SunroomProvider");
  return ctx;
}
