"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { MotionConfig } from "framer-motion";
import type {
  CommunityEvent,
  CommunityGroup,
  CommunityService,
  CountyRegion,
  DirectMessage,
  DismissedAlert,
  EventBoard,
  EventVisibility,
  Friendship,
  LocaleCode,
  ResourceSubmission,
  TextScaleOption,
  UserEventState,
  UserNotification,
  UserProfile,
} from "@/types/sunroom";
import { COMMUNITY_SERVICES_SNAPSHOT } from "@/data/services.snapshot";
import { GUEST_PROFILE } from "@/data/demo-seed";
import { getTranslator, type TranslationKey } from "@/lib/i18n";
import {
  acceptFriendRequest,
  addEventToBoard,
  addUserNotification,
  authenticateAccountAsync,
  authenticateDemoAccount,
  countVisibleFriendsGoing,
  createBoard,
  createGroup,
  declineFriendRequest,
  deleteBoard,
  deleteGroup,
  dismissAlert,
  dismissAllAlerts,
  dismissAllUserNotifications,
  dismissUserNotification as dismissUserNotifStore,
  ensureDemoSeedHydrated,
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
  loadRemoteSocialState,
  loadSupabaseUsers,
  markNotificationRead,
  registerAccount,
  registerAccountAsync,
  removeEventFromBoard,
  saveActiveUser,
  withSavedAvatar,
  sendFriendRequestByEmail,
  sendFriendRequestByEmailAsync,
  sendFriendRequestById,
  sendMessage,
  setSessionLoggedOut,
  signOutSupabase,
  switchDemoUser,
  undismissAlert,
  undismissUserNotification as undismissUserNotifStore,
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
  isAdmin: boolean;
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
  loginWithCredentials: (identifier: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  registerUser: (input: {
    name: string;
    email: string;
    password: string;
    username?: string;
    bio?: string;
    age_range?: string;
    interests?: UserProfile["interests"];
    audience_tags?: string[];
    access_needs?: string[];
  }) => Promise<{ ok: boolean; error?: string; needsEmailConfirm?: boolean }>;
  signupFlowActive: boolean;
  setSignupFlowActive: (active: boolean) => void;
  welcomeWipeName: string | null;
  triggerWelcomeWipe: (displayName: string, onCovered?: () => void) => void;
  logout: () => void;
  toggleStar: (eventId: string) => void;
  toggleBookmark: (eventId: string) => void;
  setSignedUp: (eventId: string, signedUp: boolean) => void;
  setVisibility: (eventId: string, visibility: EventVisibility, groupId?: string | null) => void;
  dismissStatusAlert: (event: CommunityEvent) => void;
  restoreStatusAlert: (event: CommunityEvent) => void;
  markUserNotificationRead: (notifId: string) => void;
  dismissUserNotification: (notifId: string) => void;
  undismissUserNotification: (notifId: string) => void;
  clearAllNotifications: () => void;
  getUserEventState: (eventId: string) => UserEventState | undefined;
  getFriendsGoingCount: (eventId: string) => number;
  addFriend: (targetUserId: string) => { ok: boolean; message?: string; error?: string };
  sendFriendRequest: (email: string) => Promise<{ ok: boolean; message?: string; error?: string }>;
  acceptFriend: (friendshipId: string) => void;
  declineFriend: (friendshipId: string) => void;
  unfriend: (targetUserId: string) => void;
  addGroup: (name: string, description: string, memberIds?: string[]) => void;
  removeGroup: (groupId: string) => void;
  addBoard: (groupId: string, name: string, description: string) => void;
  removeBoard: (boardId: string) => void;
  pinToBoard: (boardId: string, eventId: string, note?: string) => void;
  addEventToGroup: (groupId: string, eventId: string, note?: string) => void;
  removeEventFromGroup: (groupId: string, eventId: string) => void;
  guestBrowsing: boolean;
  setGuestBrowsing: (browsing: boolean) => void;
  sendDirectMessage: (toUser: string, text: string, sharedEventId?: string | null) => Promise<void>;
  refreshSocialState: () => Promise<void>;
  services: CommunityService[];
  submissions: ResourceSubmission[];
  suggestModalOpen: boolean;
  setSuggestModalOpen: (open: boolean) => void;
  addResourceSubmission: (
    input: Omit<ResourceSubmission, "id" | "status" | "created_at" | "submitted_by">,
  ) => ResourceSubmission;
  toggleSubmissionStatus: (submissionId: string) => void;
  removeResourceSubmission: (submissionId: string) => void;
  locale: LocaleCode;
  setLocale: (locale: LocaleCode) => void;
  textSize: TextScaleOption;
  setTextSize: (size: TextScaleOption) => void;
  highContrast: boolean;
  setHighContrast: (enabled: boolean) => void;
  dyslexiaSpacing: boolean;
  setDyslexiaSpacing: (enabled: boolean) => void;
  limitMotion: boolean;
  setLimitMotion: (enabled: boolean) => void;
  resetA11ySettings: () => void;
  globalSearchQuery: string;
  setGlobalSearchQuery: (q: string) => void;
  globalCountyFilter: "all" | CountyRegion;
  setGlobalCountyFilter: (c: "all" | CountyRegion) => void;
  t: (key: TranslationKey) => string;
}

const SUBMISSIONS_STORAGE_KEY = "sunroom_submitted_resources_v1";
const A11Y_STORAGE_KEY = "sunroom_a11y_prefs_v1";

const SunroomContext = createContext<SunroomContextValue | null>(null);

export function SunroomProvider({ children }: { children: React.ReactNode }) {
  const initialSnap = useMemo(() => getSnapshotEvents(), []);
  const [events, setEvents] = useState<CommunityEvent[]>(initialSnap.events);
  const [dataMode, setDataMode] = useState<"supabase" | "offline_snapshot">("offline_snapshot");
  const [syncedAt, setSyncedAt] = useState<string>(initialSnap.syncedAt);

  const [demoUsers, setDemoUsers] = useState<UserProfile[]>([]);
  const [activeUser, setActiveUser] = useState<UserProfile>(GUEST_PROFILE);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEvents, setUserEvents] = useState<UserEventState[]>([]);
  const [dismissedAlerts, setDismissedAlerts] = useState<DismissedAlert[]>([]);
  const [userNotifications, setUserNotifications] = useState<UserNotification[]>([]);
  const [friendships, setFriendships] = useState<Friendship[]>([]);
  const [groups, setGroups] = useState<CommunityGroup[]>([]);
  const [boards, setBoards] = useState<EventBoard[]>([]);
  const [messages, setMessages] = useState<DirectMessage[]>([]);

  const [activeModalEvent, setActiveModalEvent] = useState<CommunityEvent | null>(null);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [suggestModalOpen, setSuggestModalOpen] = useState(false);
  const [submissions, setSubmissions] = useState<ResourceSubmission[]>([]);
  const [locale, setLocaleState] = useState<LocaleCode>("en");
  const [textSize, setTextSizeState] = useState<TextScaleOption>("default");
  const [highContrast, setHighContrastState] = useState(false);
  const [dyslexiaSpacing, setDyslexiaSpacingState] = useState(false);
  const [limitMotion, setLimitMotionState] = useState(false);
  const [globalSearchQuery, setGlobalSearchQuery] = useState("");
  const [globalCountyFilter, setGlobalCountyFilter] = useState<"all" | CountyRegion>("all");
  const [guestBrowsing, setGuestBrowsing] = useState(false);
  const [signupFlowActive, setSignupFlowActive] = useState(false);
  const [welcomeWipeName, setWelcomeWipeName] = useState<string | null>(null);
  const a11yHydratedRef = React.useRef(false);

  // Hydrate client local state & Supabase live feed if configured
  useEffect(() => {
    initSessionTimer();
    ensureDemoSeedHydrated();
    const loggedOut = isSessionLoggedOut();
    const user = loggedOut ? GUEST_PROFILE : getActiveUser();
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

    try {
      const rawSubs = window.localStorage.getItem(SUBMISSIONS_STORAGE_KEY);
      if (rawSubs) {
        setSubmissions(JSON.parse(rawSubs) as ResourceSubmission[]);
      }
      const rawA11y = window.localStorage.getItem(A11Y_STORAGE_KEY);
      if (rawA11y) {
        const parsed = JSON.parse(rawA11y) as Partial<{
          locale: LocaleCode;
          textSize: TextScaleOption;
          highContrast: boolean;
          dyslexiaSpacing: boolean;
          limitMotion: boolean;
        }>;
        if (parsed.locale === "en" || parsed.locale === "es") setLocaleState(parsed.locale);
        if (parsed.textSize === "default" || parsed.textSize === "large" || parsed.textSize === "xl") {
          setTextSizeState(parsed.textSize);
        }
        if (typeof parsed.highContrast === "boolean") setHighContrastState(parsed.highContrast);
        if (typeof parsed.dyslexiaSpacing === "boolean") setDyslexiaSpacingState(parsed.dyslexiaSpacing);
        if (typeof parsed.limitMotion === "boolean") setLimitMotionState(parsed.limitMotion);
      }
    } catch {
      // Ignore malformed local storage
    } finally {
      a11yHydratedRef.current = true;
    }

    void loadEvents().then((res) => {
      setEvents(res.events);
      setDataMode(res.mode);
      setSyncedAt(res.syncedAt);
    });
    void loadSupabaseUsers().then((users) => {
      setDemoUsers(users);
    });
    if (!loggedOut && user.id !== "guest") {
      const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRe.test(user.id) && user.email) {
        void fetch(`/api/users/lookup?q=${encodeURIComponent(user.email)}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((payload: { user?: { id?: string } | null } | null) => {
            const realId = payload?.user?.id;
            if (realId && uuidRe.test(realId)) {
              const upgraded = saveActiveUser({ ...user, id: realId });
              setActiveUser(upgraded);
              void loadRemoteSocialState(realId).then((social) => {
                setFriendships(social.friendships);
                setUserNotifications(social.notifications);
                setGroups(social.groups);
                setBoards(social.boards);
                setMessages(social.messages);
                setUserEvents(social.userEvents);
              });
            }
          })
          .catch(() => {});
      } else {
        void loadRemoteSocialState(user.id).then((social) => {
          setFriendships(social.friendships);
          setUserNotifications(social.notifications);
          setGroups(social.groups);
          setBoards(social.boards);
          setMessages(social.messages);
          setUserEvents(social.userEvents);
        });
      }
    }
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

  // Sync accessibility & language preferences to <html>
  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    root.lang = locale;
    root.dataset.textScale = textSize;
    root.dataset.contrast = highContrast ? "high" : "default";
    root.dataset.spacing = dyslexiaSpacing ? "dyslexia" : "default";
    root.dataset.motion = limitMotion ? "reduced" : "default";
  }, [locale, textSize, highContrast, dyslexiaSpacing, limitMotion]);

  const persistA11y = useCallback(
    (
      patch: Partial<{
        locale: LocaleCode;
        textSize: TextScaleOption;
        highContrast: boolean;
        dyslexiaSpacing: boolean;
        limitMotion: boolean;
      }>,
    ) => {
      try {
        const next = { locale, textSize, highContrast, dyslexiaSpacing, limitMotion, ...patch };
        window.localStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
    },
    [locale, textSize, highContrast, dyslexiaSpacing, limitMotion],
  );

  const setLocale = useCallback(
    (next: LocaleCode) => {
      setLocaleState(next);
      persistA11y({ locale: next });
    },
    [persistA11y],
  );
  const setTextSize = useCallback(
    (next: TextScaleOption) => {
      setTextSizeState(next);
      persistA11y({ textSize: next });
    },
    [persistA11y],
  );
  const setHighContrast = useCallback(
    (next: boolean) => {
      setHighContrastState(next);
      persistA11y({ highContrast: next });
    },
    [persistA11y],
  );
  const setDyslexiaSpacing = useCallback(
    (next: boolean) => {
      setDyslexiaSpacingState(next);
      persistA11y({ dyslexiaSpacing: next });
    },
    [persistA11y],
  );
  const setLimitMotion = useCallback(
    (next: boolean) => {
      setLimitMotionState(next);
      persistA11y({ limitMotion: next });
    },
    [persistA11y],
  );
  const resetA11ySettings = useCallback(() => {
    setLocaleState("en");
    setTextSizeState("default");
    setHighContrastState(false);
    setDyslexiaSpacingState(false);
    setLimitMotionState(false);
    try {
      window.localStorage.setItem(
        A11Y_STORAGE_KEY,
        JSON.stringify({ locale: "en", textSize: "default", highContrast: false, dyslexiaSpacing: false }),
      );
    } catch {
      // Ignore storage errors
    }
  }, []);

  const t = useMemo(() => getTranslator(locale), [locale]);

  const addResourceSubmission = useCallback(
    (input: Omit<ResourceSubmission, "id" | "status" | "created_at" | "submitted_by">) => {
      const created: ResourceSubmission = {
        ...input,
        id: `sub-${Date.now()}`,
        submitted_by: activeUser.name,
        status: "pending_review",
        created_at: new Date().toISOString(),
      };
      setSubmissions((prev) => {
        const next = [created, ...prev];
        try {
          window.localStorage.setItem(SUBMISSIONS_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota
        }
        return next;
      });
      return created;
    },
    [activeUser.name],
  );

  const isAdmin = isAuthenticated && activeUser.role === "admin";

  const toggleSubmissionStatus = useCallback(
    (submissionId: string) => {
      if (!isAdmin) return;
      setSubmissions((prev) => {
        const next = prev.map((sub) =>
          sub.id === submissionId
            ? {
                ...sub,
                status:
                  sub.status === "pending_review"
                    ? ("verified" as const)
                    : ("pending_review" as const),
              }
            : sub,
        );
        try {
          window.localStorage.setItem(SUBMISSIONS_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota
        }
        return next;
      });
    },
    [isAdmin],
  );

  const removeResourceSubmission = useCallback(
    (submissionId: string) => {
      if (!isAdmin) return;
      setSubmissions((prev) => {
        const next = prev.filter((sub) => sub.id !== submissionId);
        try {
          window.localStorage.setItem(SUBMISSIONS_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota
        }
        return next;
      });
    },
    [isAdmin],
  );

  const COUNTY_CENTROIDS: Record<string, { lat: number; lng: number }> = {
    Pasco: { lat: 28.29, lng: -82.43 },
    Hillsborough: { lat: 27.95, lng: -82.46 },
    Pinellas: { lat: 27.87, lng: -82.73 },
    Hernando: { lat: 28.55, lng: -82.46 },
    Polk: { lat: 28.04, lng: -81.95 },
    Manatee: { lat: 27.49, lng: -82.56 },
  };

  const services = useMemo<CommunityService[]>(() => {
    const approvedSubs: CommunityService[] = submissions
      .filter((s) => s.kind === "service" && s.status === "verified")
      .map((s) => {
        const coords = COUNTY_CENTROIDS[s.county] ?? { lat: 28.12, lng: -82.46 };
        return {
          id: s.id,
          name: s.title,
          org: s.org,
          service_category: "youth_family",
          description: s.description,
          eligibility: s.eligibility || "Open to local residents",
          hours: s.hours_or_date,
          phone: s.phone_or_url,
          address: s.address,
          county: s.county,
          lat: coords.lat,
          lng: coords.lng,
          access_needs: s.access_needs.length > 0 ? s.access_needs : ["Community Submitted"],
          languages: ["English"],
          source_url: s.phone_or_url.startsWith("http") ? s.phone_or_url : "https://211tampabay.org/",
          last_verified: s.created_at.slice(0, 10),
          status: "verified",
        };
      });
    return [...approvedSubs, ...COMMUNITY_SERVICES_SNAPSHOT];
  }, [submissions]);

  const mergedEvents = useMemo<CommunityEvent[]>(() => {
    const approvedEvents: CommunityEvent[] = submissions
      .filter((s) => s.kind === "event" && s.status === "verified")
      .map((s) => {
        const coords = COUNTY_CENTROIDS[s.county] ?? { lat: 28.12, lng: -82.46 };
        return {
          id: s.id,
          title: s.title,
          org: s.org,
          description: s.description,
          category: ["volunteering", "learning"],
          audience_tags: ["Families", "Community"],
          access_needs: s.access_needs.length > 0 ? s.access_needs : ["Community Submitted"],
          start_time: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
          price: 0,
          price_label: s.eligibility || "Free",
          location: s.org,
          address: s.address,
          county: s.county,
          lat: coords.lat,
          lng: coords.lng,
          image_url: null,
          image_credit: "Community Submitted",
          source_url: s.phone_or_url.startsWith("http") ? s.phone_or_url : "https://211tampabay.org/",
          signup_url: s.phone_or_url.startsWith("http") ? s.phone_or_url : "https://211tampabay.org/",
          source_type: "hand_curated",
          status: "active",
          status_updated_at: s.created_at,
        };
      });
    return [...approvedEvents, ...events];
  }, [events, submissions]);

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
      setDemoUsers((users) =>
        users.map((u) =>
          u.id === next.id || (u.username && next.username && u.username === next.username)
            ? { ...u, ...patch }
            : u,
        ),
      );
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

  const loginWithCredentials = useCallback(async (identifier: string, password: string) => {
    const res = await authenticateAccountAsync(identifier, password);
    if (!res.ok || !res.user) {
      return { ok: false, error: res.error ?? "Invalid email/username or password." };
    }
    const hydratedUser = withSavedAvatar(res.user);
    saveActiveUser(hydratedUser);
    setIsAuthenticated(true);
    setActiveUser(hydratedUser);
    setDismissedAlerts(getDismissedAlerts(hydratedUser.id));
    setUserNotifications(getUserNotifications(hydratedUser.id));
    void loadSupabaseUsers().then((users) => setDemoUsers(users.map(withSavedAvatar)));
    void loadRemoteSocialState(hydratedUser.id).then((social) => {
      applyRemoteSocial(social);
    });
    return { ok: true };
  }, []);

  const registerUser = useCallback(
    async (input: {
      name: string;
      email: string;
      password: string;
      username?: string;
      bio?: string;
      age_range?: string;
      interests?: UserProfile["interests"];
      audience_tags?: string[];
      access_needs?: string[];
    }) => {
      const res = await registerAccountAsync(input);
      if (!res.ok || !res.user) {
        return { ok: false, error: res.error ?? "Sign-up failed." };
      }
      setDemoUsers(getAllUsers());
      setIsAuthenticated(true);
      setActiveUser(res.user);
      setDismissedAlerts(getDismissedAlerts(res.user.id));
      setUserNotifications(getUserNotifications(res.user.id));
      void loadSupabaseUsers().then((users) => setDemoUsers(users));
      void loadRemoteSocialState(res.user.id).then((social) => {
        applyRemoteSocial(social);
      });
      return { ok: true, needsEmailConfirm: res.needsEmailConfirm };
    },
    [],
  );

  const triggerWelcomeWipe = useCallback((displayName: string, onCovered?: () => void) => {
    setWelcomeWipeName(displayName);
    window.setTimeout(() => {
      onCovered?.();
    }, 680);
    window.setTimeout(() => {
      setWelcomeWipeName(null);
    }, 1550);
  }, []);

  const logout = useCallback(() => {
    setSessionLoggedOut(true);
    saveActiveUser(GUEST_PROFILE);
    setIsAuthenticated(false);
    setActiveUser(GUEST_PROFILE);
    void signOutSupabase();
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

  const undismissUserNotification = useCallback(
    (notifId: string) => {
      setUserNotifications(undismissUserNotifStore(activeUser.id, notifId));
    },
    [activeUser.id],
  );

  const clearAllNotifications = useCallback(() => {
    const scheduleEvents = events.filter((ev) => ev.status !== "active");
    setDismissedAlerts(dismissAllAlerts(activeUser.id, scheduleEvents));
    setUserNotifications(dismissAllUserNotifications(activeUser.id));
  }, [activeUser.id, events]);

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

  const applyRemoteSocial = useCallback(
    (social: Awaited<ReturnType<typeof loadRemoteSocialState>>) => {
      setFriendships(social.friendships);
      setUserNotifications(social.notifications);
      setGroups(social.groups);
      setBoards(social.boards);
      setMessages(social.messages);
      setUserEvents(social.userEvents);
    },
    [],
  );

  const refreshSocialState = useCallback(async () => {
    const users = await loadSupabaseUsers();
    setDemoUsers(users);
    if (isAuthenticated && activeUser.id !== "guest") {
      const social = await loadRemoteSocialState(activeUser.id);
      applyRemoteSocial(social);
    }
  }, [isAuthenticated, activeUser.id, applyRemoteSocial]);

  // Auto-refresh DMs, groups, boards, friend requests & notifications while tab is visible
  useEffect(() => {
    if (!isAuthenticated || activeUser.id === "guest") return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadRemoteSocialState(activeUser.id).then((social) => {
          applyRemoteSocial(social);
        });
      }
    }, 5000);
    return () => window.clearInterval(id);
  }, [isAuthenticated, activeUser.id, applyRemoteSocial]);

  const addFriend = useCallback(
    (targetUserId: string) => {
      const res = sendFriendRequestById(activeUser, targetUserId, demoUsers);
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
    [activeUser, demoUsers],
  );

  const sendFriendRequest = useCallback(
    async (email: string) => {
      const res = await sendFriendRequestByEmailAsync(activeUser, email);
      if (!res.ok || !res.friendships || !res.targetUser) {
        return { ok: false, error: res.error ?? "Could not send friend request." };
      }
      setFriendships(res.friendships);
      return {
        ok: true,
        message: res.autoAccepted
          ? `${res.targetUser.name} also sent you a request — you are now friends!`
          : `Friend request sent to ${res.targetUser.name} (${res.targetUser.email ?? res.targetUser.username ?? "neighbor"}). They received a notification!`,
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
      const nextGroups = createGroup(name, description, activeUser.id, memberIds, activeUser.name);
      setGroups(nextGroups);
      const created = nextGroups[nextGroups.length - 1];
      if (created) {
        setBoards(createBoard(created.id, created.name, created.description, activeUser.id));
      }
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

  const addEventToGroup = useCallback(
    (groupId: string, eventId: string, note?: string) => {
      const existingBoard = boards.find((b) => b.group_id === groupId);
      if (existingBoard) {
        const next = addEventToBoard(existingBoard.id, eventId, activeUser.id, note);
        const hasPinnedItem = next.some(
          (b) => b.id === existingBoard.id && b.items.some((it) => it.event_id === eventId),
        );
        if (hasPinnedItem) {
          setBoards(next);
        } else {
          const now = new Date().toISOString();
          setBoards((prev) =>
            prev.map((b) =>
              b.id === existingBoard.id && !b.items.some((it) => it.event_id === eventId)
                ? {
                    ...b,
                    items: [...b.items, { event_id: eventId, added_by: activeUser.id, note, created_at: now }],
                  }
                : b,
            ),
          );
        }
        return;
      }
      const grp = groups.find((g) => g.id === groupId);
      const createdBoards = createBoard(
        groupId,
        grp?.name ?? "Event Group",
        grp?.description ?? "Shared event group",
        activeUser.id,
      );
      const newBoard = createdBoards.find((b) => b.group_id === groupId);
      if (newBoard) {
        setBoards(addEventToBoard(newBoard.id, eventId, activeUser.id, note));
      } else {
        setBoards(createdBoards);
      }
    },
    [boards, groups, activeUser.id],
  );

  const removeEventFromGroup = useCallback(
    (groupId: string, eventId: string) => {
      const groupBoards = boards.filter((b) => b.group_id === groupId);
      let latest = boards;
      for (const b of groupBoards) {
        latest = removeEventFromBoard(b.id, eventId);
      }
      setBoards(latest);
    },
    [boards],
  );

  const sendDirectMessage = useCallback(
    async (toUser: string, text: string, sharedEventId?: string | null) => {
      const next = await sendMessage(activeUser.id, toUser, text, sharedEventId);
      setMessages(next);
      const preview = text.length > 60 ? `${text.slice(0, 57)}...` : text;
      addUserNotification({
        recipient_user_id: toUser,
        sender_user_id: activeUser.id,
        sender_name: activeUser.name,
        sender_email: activeUser.email,
        type: "direct_message",
        message: sharedEventId
          ? `${activeUser.name} shared an event with you: "${preview}"`
          : `${activeUser.name} sent you a message: "${preview}"`,
        related_id: activeUser.id,
      });
    },
    [activeUser.id, activeUser.name, activeUser.email],
  );

  const value: SunroomContextValue = {
    events: mergedEvents,
    dataMode,
    syncedAt,
    activeUser,
    isAuthenticated,
    isAdmin,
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
    undismissUserNotification,
    clearAllNotifications,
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
    addEventToGroup,
    removeEventFromGroup,
    guestBrowsing,
    setGuestBrowsing,
    signupFlowActive,
    setSignupFlowActive,
    welcomeWipeName,
    triggerWelcomeWipe,
    sendDirectMessage,
    refreshSocialState,
    services,
    submissions,
    suggestModalOpen,
    setSuggestModalOpen,
    addResourceSubmission,
    toggleSubmissionStatus,
    removeResourceSubmission,
    locale,
    setLocale,
    textSize,
    setTextSize,
    highContrast,
    setHighContrast,
    dyslexiaSpacing,
    setDyslexiaSpacing,
    limitMotion,
    setLimitMotion,
    resetA11ySettings,
    globalSearchQuery,
    setGlobalSearchQuery,
    globalCountyFilter,
    setGlobalCountyFilter,
    t,
  };

  return (
    <MotionConfig reducedMotion={limitMotion ? "always" : "user"}>
      <SunroomContext.Provider value={value}>{children}</SunroomContext.Provider>
    </MotionConfig>
  );
}

export function useSunroom() {
  const ctx = useContext(SunroomContext);
  if (!ctx) throw new Error("useSunroom must be used inside SunroomProvider");
  return ctx;
}
