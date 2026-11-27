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
  UserProfile,
} from "@/types/sunroom";
import {
  acceptOrAddFriend,
  addEventToBoard,
  authenticateDemoAccount,
  countVisibleFriendsGoing,
  createBoard,
  createGroup,
  dismissAlert,
  getActiveUser,
  getAllUserEvents,
  getBoards,
  getDemoUsers,
  getDismissedAlerts,
  getFriendships,
  getGroups,
  getMessages,
  getSnapshotEvents,
  getSupabaseClient,
  isSessionLoggedOut,
  loadEvents,
  saveActiveUser,
  sendMessage,
  setSessionLoggedOut,
  switchDemoUser,
  undismissAlert,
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
  logout: () => void;
  toggleStar: (eventId: string) => void;
  toggleBookmark: (eventId: string) => void;
  setSignedUp: (eventId: string, signedUp: boolean) => void;
  setVisibility: (eventId: string, visibility: EventVisibility, groupId?: string | null) => void;
  dismissStatusAlert: (event: CommunityEvent) => void;
  restoreStatusAlert: (event: CommunityEvent) => void;
  getUserEventState: (eventId: string) => UserEventState | undefined;
  getFriendsGoingCount: (eventId: string) => number;
  addFriend: (targetUserId: string) => void;
  addGroup: (name: string, description: string) => void;
  addBoard: (groupId: string, name: string, description: string) => void;
  pinToBoard: (boardId: string, eventId: string, note?: string) => void;
  sendDirectMessage: (toUser: string, text: string, sharedEventId?: string | null) => Promise<void>;
}

const SunroomContext = createContext<SunroomContextValue | null>(null);

export function SunroomProvider({ children }: { children: React.ReactNode }) {
  const initialSnap = useMemo(() => getSnapshotEvents(), []);
  const [events, setEvents] = useState<CommunityEvent[]>(initialSnap.events);
  const [dataMode, setDataMode] = useState<"supabase" | "offline_snapshot">("offline_snapshot");
  const [syncedAt, setSyncedAt] = useState<string>(initialSnap.syncedAt);

  const [demoUsers] = useState<UserProfile[]>(() => getDemoUsers());
  const [activeUser, setActiveUser] = useState<UserProfile>(() => getDemoUsers()[0]);
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [userEvents, setUserEvents] = useState<UserEventState[]>([]);
  const [dismissedAlerts, setDismissedAlerts] = useState<DismissedAlert[]>([]);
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
    setIsAuthenticated(!loggedOut);
    setActiveUser(user);
    setUserEvents(getAllUserEvents());
    setDismissedAlerts(getDismissedAlerts(user.id));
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

  // Optional Supabase Realtime subscription for DMs
  useEffect(() => {
    const sb = getSupabaseClient();
    if (!sb) return;
    const channel = sb
      .channel("sunroom-messages")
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
      .subscribe();

    return () => {
      void sb.removeChannel(channel);
    };
  }, []);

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
  }, []);

  const loginWithCredentials = useCallback((identifier: string, password: string) => {
    const user = authenticateDemoAccount(identifier, password);
    if (!user) {
      return { ok: false, error: "Invalid username/email or password. Check the demo credentials below." };
    }
    setIsAuthenticated(true);
    setActiveUser(user);
    setDismissedAlerts(getDismissedAlerts(user.id));
    return { ok: true };
  }, []);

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
      setFriendships(acceptOrAddFriend(activeUser.id, targetUserId));
    },
    [activeUser.id],
  );

  const addGroup = useCallback(
    (name: string, description: string) => {
      setGroups(createGroup(name, description, activeUser.id));
    },
    [activeUser.id],
  );

  const addBoard = useCallback((groupId: string, name: string, description: string) => {
    setBoards(createBoard(groupId, name, description));
  }, []);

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
    logout,
    toggleStar,
    toggleBookmark,
    setSignedUp,
    setVisibility,
    dismissStatusAlert,
    restoreStatusAlert,
    getUserEventState,
    getFriendsGoingCount,
    addFriend,
    addGroup,
    addBoard,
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
