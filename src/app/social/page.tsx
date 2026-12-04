"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bell,
  Calendar,
  Check,
  Lock,
  LogIn,
  Mail,
  MessageCircle,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Search,
  Send,
  Trash2,
  UserMinus,
  X,
} from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";
import { filterVisibleUserEventsForViewer } from "@/lib/data-client";
import { DEMO_ACCOUNTS } from "@/data/demo-seed";
import { UserAvatar } from "@/components/brand/UserAvatar";
import { EventMedia } from "@/components/pins/EventMedia";
import { EventChooserModal } from "@/components/pins/EventChooserModal";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatEventDate, formatEventTime } from "@/lib/time";

export default function SocialPage() {
  const {
    events,
    activeUser,
    isAuthenticated,
    demoUsers,
    userEvents,
    friendships,
    groups,
    boards,
    messages,
    userNotifications,
    openEventModal,
    addFriend,
    sendFriendRequest,
    acceptFriend,
    declineFriend,
    unfriend,
    dismissUserNotification,
    addGroup,
    removeGroup,
    addEventToGroup,
    removeEventFromGroup,
    sendDirectMessage,
    refreshSocialState,
    locale,
  } = useSunroom();
  const es = locale === "es";

  const [refreshing, setRefreshing] = useState(false);
  const [showAllNeighbors, setShowAllNeighbors] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [mobileSocialTab, setMobileSocialTab] = useState<"messages" | "shared">("messages");
  const [mobileChatThreadOpen, setMobileChatThreadOpen] = useState(false);
  const [dmChooserOpen, setDmChooserOpen] = useState(false);
  const messagesSectionRef = useRef<HTMLElement>(null);
  const dmScrollRef = useRef<HTMLDivElement>(null);
  const prevThreadCountRef = useRef(0);

  useEffect(() => {
    void refreshSocialState();
    const onFocus = () => {
      void refreshSocialState();
    };
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void refreshSocialState();
      }
    }, 4000);
    window.addEventListener("focus", onFocus);
    return () => {
      window.removeEventListener("focus", onFocus);
      window.clearInterval(interval);
    };
  }, [refreshSocialState]);

  const otherNeighbors = useMemo(
    () =>
      demoUsers.filter(
        (u) =>
          u.id !== activeUser.id &&
          !(u.email && activeUser.email && u.email.toLowerCase() === activeUser.email.toLowerCase()),
      ),
    [demoUsers, activeUser.id, activeUser.email],
  );

  const activeUserIds = useMemo(() => {
    const ids = new Set<string>([activeUser.id]);
    const demo = DEMO_ACCOUNTS.find(
      (a) => a.username.toLowerCase() === (activeUser.username ?? "").toLowerCase(),
    );
    if (demo) ids.add(demo.user.id);
    return ids;
  }, [activeUser.id, activeUser.username]);

  const getIdsForUser = (u: { id: string; username?: string }) => {
    const ids = new Set<string>([u.id]);
    const demo = DEMO_ACCOUNTS.find(
      (a) => a.username.toLowerCase() === (u.username ?? "").toLowerCase(),
    );
    if (demo) ids.add(demo.user.id);
    return ids;
  };

  const getFriendship = (peer: { id: string; username?: string }) => {
    const peerIds = getIdsForUser(peer);
    return friendships.find(
      (f) =>
        (activeUserIds.has(f.user_a) && peerIds.has(f.user_b)) ||
        (peerIds.has(f.user_a) && activeUserIds.has(f.user_b)),
    );
  };

  const acceptedFriends = useMemo(
    () =>
      otherNeighbors.filter((u) => {
        const peerIds = getIdsForUser(u);
        const rel = friendships.find(
          (f) =>
            f.status === "accepted" &&
            ((activeUserIds.has(f.user_a) && peerIds.has(f.user_b)) ||
              (peerIds.has(f.user_a) && activeUserIds.has(f.user_b))),
        );
        return Boolean(rel);
      }),
    [otherNeighbors, friendships, activeUserIds],
  );

  const [dmSearchQuery, setDmSearchQuery] = useState("");

  const sortedFriendedConversations = useMemo(() => {
    const q = dmSearchQuery.trim().toLowerCase();
    const withLatest = acceptedFriends
      .filter((peer) => {
        if (!q) return true;
        return peer.name.toLowerCase().includes(q) || (peer.bio ?? "").toLowerCase().includes(q);
      })
      .map((peer) => {
        const peerIds = getIdsForUser(peer);
        let latestTs = 0;
        let lastPreview = "";
        let lastFromPeer = false;
        for (const m of messages) {
          if (
            (activeUserIds.has(m.from_user) && peerIds.has(m.to_user)) ||
            (peerIds.has(m.from_user) && activeUserIds.has(m.to_user))
          ) {
            const ts = new Date(m.created_at).getTime();
            if (ts >= latestTs) {
              latestTs = ts;
              lastPreview = m.text;
              lastFromPeer = peerIds.has(m.from_user);
            }
          }
        }
        return { peer, latestTs, lastPreview, lastFromPeer };
      });

    withLatest.sort((a, b) => b.latestTs - a.latestTs);
    return withLatest;
  }, [acceptedFriends, messages, activeUserIds, dmSearchQuery]);

  const [selectedFriendId, setSelectedFriendId] = useState<string>("");
  const [dmText, setDmText] = useState("");
  const [sharedEventId, setSharedEventId] = useState("");
  const [friendEmail, setFriendEmail] = useState("");
  const [friendFeedback, setFriendFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [newGroupName, setNewGroupName] = useState("");
  const [groupInviteIds, setGroupInviteIds] = useState<string[]>([]);
  const [groupAddEventId, setGroupAddEventId] = useState<Record<string, string>>({});

  const activeChatPeerId = sortedFriendedConversations.some((c) => c.peer.id === selectedFriendId)
    ? selectedFriendId
    : (sortedFriendedConversations[0]?.peer.id ?? "");

  const activeChatPeer = acceptedFriends.find((f) => f.id === activeChatPeerId) ?? null;

  const eventMap = useMemo(() => new Map(events.map((e) => [e.id, e])), [events]);
  const userMap = useMemo(() => new Map(demoUsers.map((u) => [u.id, u])), [demoUsers]);

  const eventsByGroupId = useMemo(() => {
    const map = new Map<
      string,
      { event_id: string; added_by: string; note?: string; created_at: string }[]
    >();
    for (const board of boards) {
      const existing = map.get(board.group_id) ?? [];
      for (const item of board.items) {
        if (!existing.some((x) => x.event_id === item.event_id)) {
          existing.push(item);
        }
      }
      map.set(board.group_id, existing);
    }
    return map;
  }, [boards]);

  const incomingFriendRequests = useMemo(
    () => friendships.filter((f) => f.status === "pending" && f.user_b === activeUser.id),
    [friendships, activeUser.id],
  );

  const friendAcceptedNotifs = useMemo(
    () => userNotifications.filter((n) => n.type === "friend_accepted" && !n.dismissed),
    [userNotifications],
  );

  const visibleFriendActivity = useMemo(() => {
    return filterVisibleUserEventsForViewer(activeUser.id, userEvents, friendships, groups).filter(
      (ue) => ue.user_id !== activeUser.id && (ue.signed_up || ue.starred || ue.bookmarked),
    );
  }, [activeUser.id, userEvents, friendships, groups]);

  const sharedEventsCountByUser = useMemo(() => {
    const counts = new Map<string, number>();
    for (const ue of visibleFriendActivity) {
      counts.set(ue.user_id, (counts.get(ue.user_id) ?? 0) + 1);
    }
    return counts;
  }, [visibleFriendActivity]);

  const threadMessages = useMemo(() => {
    if (!activeChatPeer) return [];
    const peerIds = getIdsForUser(activeChatPeer);
    return messages.filter(
      (m) =>
        (activeUserIds.has(m.from_user) && peerIds.has(m.to_user)) ||
        (peerIds.has(m.from_user) && activeUserIds.has(m.to_user)),
    );
  }, [messages, activeUserIds, activeChatPeer]);

  useEffect(() => {
    const el = dmScrollRef.current;
    if (!el) return;
    const isNewMessage = threadMessages.length > prevThreadCountRef.current;
    prevThreadCountRef.current = threadMessages.length;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: isNewMessage ? "smooth" : "auto",
    });
  }, [threadMessages.length, activeChatPeerId]);

  async function handleSendFriendEmail(e: React.FormEvent) {
    e.preventDefault();
    const res = await sendFriendRequest(friendEmail);
    if (res.ok) {
      setFriendFeedback({ ok: true, text: res.message ?? "Invite sent!" });
      setFriendEmail("");
    } else {
      setFriendFeedback({ ok: false, text: res.error ?? "Could not send invite." });
    }
  }

  function toggleInviteMember(userId: string) {
    setGroupInviteIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId],
    );
  }

  async function handleSendDM(e: React.FormEvent) {
    e.preventDefault();
    if (!activeChatPeerId || (!dmText.trim() && !sharedEventId)) return;
    await sendDirectMessage(
      activeChatPeerId,
      dmText.trim() || "Sharing a local event with you!",
      sharedEventId || null,
    );
    setDmText("");
    setSharedEventId("");
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF0EB] text-[#D1410C]">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="font-display mt-4 text-3xl font-extrabold tracking-[-0.02em] text-[#1E0A3C]">
          {es ? "Inicia sesión para conectar con vecinos" : "Sign in to connect with neighbors"}
        </h1>
        <p className="mt-2 text-sm text-[#585163]">
          {es
            ? "Las cuentas de invitado pueden explorar eventos y recursos. Inicia sesión para agregar amigos, crear grupos y enviar mensajes."
            : "Guest browsing is read-only. Sign in or create an account to connect with neighbors, share event boards, and message friends."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/account?mode=signin"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D2D0D7] bg-[#FFFFFF] px-5 text-sm font-semibold text-[#1E0A3C] hover:bg-[#F8F7FA]"
          >
            <LogIn className="h-4 w-4 text-[#D1410C]" aria-hidden="true" />
            <span>{es ? "Iniciar sesión" : "Sign in"}</span>
          </Link>
          <Link
            href="/account?mode=signup"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#D1410C] px-5 text-sm font-semibold text-white hover:bg-[#B8380A]"
          >
            <span>{es ? "Crear cuenta" : "Create account"}</span>
          </Link>
        </div>
      </div>
    );
  }

  const displayedNeighbors = showAllNeighbors ? otherNeighbors : otherNeighbors.slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-7 sm:px-6 sm:py-9">
      {/* Warm Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#EEEDF2] pb-5">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-[-0.02em] text-[#1E0A3C] sm:text-4xl">
            {es ? "Vecinos y mensajes" : "Neighbors & messages"}
          </h1>
          <p className="mt-1 text-sm text-[#585163]">
            {es
              ? "Comparte eventos y charla con amigos cercanos."
              : "Swap local picks and message friends nearby."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/groups"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#FFF0EB] px-3.5 text-xs font-semibold text-[#D1410C] hover:bg-[#FFDE96]/50"
          >
            <span>{es ? "Ver grupos de eventos →" : "Open event groups →"}</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              setRefreshing(true);
              void refreshSocialState().finally(() => setRefreshing(false));
            }}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full bg-[#F8F7FA] px-3.5 text-xs font-semibold text-[#1E0A3C] hover:bg-[#FFF0EB] hover:text-[#D1410C]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} aria-hidden="true" />
            <span>{es ? "Actualizar" : "Refresh"}</span>
          </button>
        </div>
      </div>

      {/* Phone-mode 2-tab switcher: Conversations vs Shared with you */}
      <div
        role="tablist"
        aria-label={es ? "Secciones de comunidad" : "Social views"}
        className="flex items-center gap-2 rounded-full bg-[#F8F7FA] p-1 lg:hidden"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobileSocialTab === "messages"}
          onClick={() => setMobileSocialTab("messages")}
          className={`min-h-[38px] flex-1 cursor-pointer rounded-full px-3 text-xs font-semibold transition-colors ${
            mobileSocialTab === "messages"
              ? "bg-[#FFFFFF] text-[#1E0A3C] shadow-xs"
              : "text-[#585163]"
          }`}
        >
          {es ? "Conversaciones" : "Conversations"}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileSocialTab === "shared"}
          onClick={() => setMobileSocialTab("shared")}
          className={`min-h-[38px] flex-1 cursor-pointer rounded-full px-3 text-xs font-semibold transition-colors ${
            mobileSocialTab === "shared"
              ? "bg-[#FFFFFF] text-[#1E0A3C] shadow-xs"
              : "text-[#585163]"
          }`}
        >
          {es ? "Compartido contigo" : "Shared with you"}
        </button>
      </div>

      {/* Elevated: What Friends Shared With You (Pin Row/Grid) */}
      <section
        aria-label={es ? "Lo que compartieron tus amigos" : "What friends shared with you"}
        className={mobileSocialTab === "shared" ? "block" : "hidden lg:block"}
      >
        <div className="mb-3 flex items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-[#1E0A3C]">
            {es ? "Lo que compartieron tus amigos" : "What friends shared with you"}
          </h2>
        </div>

        {visibleFriendActivity.length === 0 ? (
          <div className="rounded-2xl bg-[#FFF0EB]/45 px-5 py-4 text-sm text-[#585163]">
            {es
              ? "Aún no hay pines compartidos. Cambia la visibilidad a Amigos en Mis Guardados para compartir."
              : "No friend-visible pins yet. Switch visibility to Friends on any saved event in My Stuff to share."}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {visibleFriendActivity.slice(0, 4).map((ue) => {
              const ev = eventMap.get(ue.event_id);
              const who = userMap.get(ue.user_id);
              if (!ev || !who) return null;
              return (
                <button
                  key={`${ue.user_id}-${ue.event_id}`}
                  type="button"
                  onClick={() => openEventModal(ev)}
                  className="editorial-card group flex cursor-pointer flex-col overflow-hidden bg-[#FFFFFF] text-left"
                >
                  <div className="relative w-full">
                    <EventMedia
                      title={ev.title}
                      imageUrl={ev.image_url}
                      imageCredit={ev.image_credit}
                      primaryCategory={ev.category[0]}
                      heightClass="aspect-[16/10]"
                      roundedClass="rounded-t-2xl"
                    />
                    <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#FFFFFF]/95 py-0.5 pl-1 pr-2.5 text-[11px] font-semibold text-[#1E0A3C] shadow-xs">
                      <UserAvatar
                        name={who.name}
                        userId={who.id}
                        username={who.username}
                        avatarPreset={who.avatar_preset}
                        avatarUrl={who.avatar_url}
                        size="xs"
                      />
                      <span>{who.name.split(" ")[0]}</span>
                    </span>
                  </div>
                  <div className="p-3.5">
                    <h3 className="font-display line-clamp-2 text-sm font-bold text-[#1E0A3C] group-hover:text-[#D1410C]">
                      {ev.title}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#D1410C]">
                      {formatEventDate(ev.start_time, locale)} · {formatEventTime(ev.start_time, locale)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Real Two-Pane Chat Layout */}
      <section
        ref={messagesSectionRef}
        aria-label={es ? "Mensajes" : "Messages"}
        className={`scroll-mt-20 ${mobileSocialTab === "messages" ? "block" : "hidden lg:block"}`}
      >
        <h2 className="font-display mb-3 text-xl font-bold text-[#1E0A3C]">
          {es ? "Mensajes" : "Messages"}
        </h2>

        {sortedFriendedConversations.length === 0 ? (
          <div className="rounded-2xl bg-[#FFFFFF] p-4 shadow-[0_2px_10px_rgba(30,10,60,0.06)]">
            <EmptyState
              variant="chat"
              title={es ? "Aún no hay conversaciones" : "No conversations yet"}
              description={
                es
                  ? "Conecta con un vecino abajo para empezar a compartir eventos y mensajes."
                  : "Connect with a neighbor below to start sharing events and messages."
              }
            />
          </div>
        ) : (
          <div className="grid overflow-hidden rounded-2xl bg-[#FFFFFF] shadow-[0_2px_14px_rgba(30,10,60,0.07)] lg:h-[540px] lg:grid-cols-[300px_1fr]">
            {/* Left Pane: Conversation List */}
            <div
              className={`flex flex-col border-b border-[#EEEDF2] lg:border-b-0 lg:border-r ${
                mobileChatThreadOpen ? "hidden lg:flex" : "flex"
              }`}
            >
              <div className="border-b border-[#EEEDF2] p-3">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#585163]"
                    aria-hidden="true"
                  />
                  <label htmlFor="dm-friend-search" className="visually-hidden">
                    Search conversations
                  </label>
                  <input
                    id="dm-friend-search"
                    type="search"
                    value={dmSearchQuery}
                    onChange={(e) => setDmSearchQuery(e.target.value)}
                    placeholder={es ? "Buscar vecinos..." : "Search chats..."}
                    className="h-9 w-full rounded-full bg-[#F8F7FA] pl-8 pr-3 text-xs text-[#1E0A3C] placeholder:text-[#585163] focus:bg-[#FFFFFF] focus:outline-none focus:ring-1 focus:ring-[#D1410C]"
                  />
                </div>
              </div>

              <div className="flex-1 divide-y divide-[#EEEDF2] overflow-y-auto">
                {sortedFriendedConversations.map(({ peer, latestTs, lastPreview, lastFromPeer }) => {
                  const active = activeChatPeerId === peer.id;
                  return (
                    <button
                      key={peer.id}
                      type="button"
                      onClick={() => {
                        setSelectedFriendId(peer.id);
                        setMobileChatThreadOpen(true);
                      }}
                      className={`flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left transition-colors ${
                        active ? "bg-[#FFF0EB]/80" : "hover:bg-[#F8F7FA]"
                      }`}
                    >
                      <UserAvatar
                        name={peer.name}
                        userId={peer.id}
                        username={peer.username}
                        avatarPreset={peer.avatar_preset}
                        avatarUrl={peer.avatar_url}
                        size="md"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-bold text-[#1E0A3C]">
                            {peer.name}
                          </span>
                          {latestTs > 0 && (
                            <span className="shrink-0 text-[11px] text-[#585163]">
                              {formatEventDate(new Date(latestTs).toISOString(), locale)}
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 flex items-center justify-between gap-2">
                          <p className="truncate text-xs text-[#585163]">
                            {lastPreview || (es ? "Di hola..." : "Say hello...")}
                          </p>
                          {lastFromPeer && !active && (
                            <span
                              className="h-2 w-2 shrink-0 rounded-full bg-[#D1410C]"
                              aria-label="Unread message"
                            />
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Pane: Active Thread */}
            <div
              className={`flex min-h-[420px] flex-col bg-[#FFF0EB]/20 lg:min-h-0 ${
                mobileChatThreadOpen ? "flex" : "hidden lg:flex"
              }`}
            >
              {activeChatPeer && (
                <div className="flex items-center gap-3 border-b border-[#EEEDF2] bg-[#FFFFFF] px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setMobileChatThreadOpen(false)}
                    aria-label="Back to conversations"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#1E0A3C] hover:bg-[#F8F7FA] lg:hidden"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <UserAvatar
                    name={activeChatPeer.name}
                    userId={activeChatPeer.id}
                    username={activeChatPeer.username}
                    avatarPreset={activeChatPeer.avatar_preset}
                    avatarUrl={activeChatPeer.avatar_url}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#1E0A3C]">{activeChatPeer.name}</p>
                    <p className="truncate text-xs text-[#585163]">
                      {activeChatPeer.bio?.split("·")[0]?.trim() || "Tampa Bay"}
                    </p>
                  </div>
                </div>
              )}

              <div ref={dmScrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
                {threadMessages.length === 0 ? (
                  <p className="text-center text-xs text-[#585163]">
                    {es
                      ? "Envía un mensaje o comparte un evento cercano."
                      : "Send a note or share a local event pin below."}
                  </p>
                ) : (
                  threadMessages.map((msg) => {
                    const isMine = activeUserIds.has(msg.from_user);
                    const sharedEv = msg.shared_event_id ? eventMap.get(msg.shared_event_id) : null;
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
                      >
                        <div
                          className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm shadow-[0_1px_4px_rgba(30,10,60,0.06)] ${
                            isMine
                              ? "bg-[#1E0A3C] text-white"
                              : "bg-[#FFFFFF] text-[#3A3247]"
                          }`}
                        >
                          <p>{msg.text}</p>
                          {sharedEv && (
                            <button
                              type="button"
                              onClick={() => openEventModal(sharedEv)}
                              className="mt-2.5 flex w-full cursor-pointer items-center gap-3 rounded-xl bg-[#FFF0EB]/70 p-2 text-left text-[#1E0A3C] transition-colors hover:bg-[#FFDE96]/50"
                            >
                              <div className="h-12 w-14 shrink-0 overflow-hidden rounded-lg">
                                <EventMedia
                                  title={sharedEv.title}
                                  imageUrl={sharedEv.image_url}
                                  imageCredit={sharedEv.image_credit}
                                  primaryCategory={sharedEv.category[0]}
                                  heightClass="h-12"
                                  roundedClass="rounded-lg"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="font-display line-clamp-1 text-xs font-bold text-[#1E0A3C]">
                                  {sharedEv.title}
                                </p>
                                <p className="text-[11px] font-medium text-[#D1410C]">
                                  {formatEventDate(sharedEv.start_time, locale)} · {sharedEv.price_label}
                                </p>
                              </div>
                            </button>
                          )}
                        </div>
                        <span className="mt-1 px-1 text-[10px] text-[#585163]">
                          {formatEventTime(msg.created_at, locale)}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Pinned Message Composer */}
              <form
                onSubmit={handleSendDM}
                className="border-t border-[#EEEDF2] bg-[#FFFFFF] p-3"
              >
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  {sharedEventId && eventMap.get(sharedEventId) ? (
                    <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-[#FFF0EB] px-3 py-1 text-xs font-semibold text-[#D1410C]">
                      <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{eventMap.get(sharedEventId)!.title}</span>
                      <button
                        type="button"
                        onClick={() => setSharedEventId("")}
                        aria-label="Remove attached event"
                        className="ml-0.5 inline-flex h-4 w-4 cursor-pointer items-center justify-center rounded-full hover:bg-[#D1410C]/15"
                      >
                        <X className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setDmChooserOpen(true)}
                      className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-full bg-[#F8F7FA] px-3 text-xs font-semibold text-[#585163] transition-colors hover:bg-[#FFF0EB] hover:text-[#D1410C]"
                    >
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{es ? "Adjuntar un evento..." : "Attach an event..."}</span>
                    </button>
                  )}
                </div>
                <div className="flex gap-2">
                  <label htmlFor="dm-message-input" className="visually-hidden">
                    Write a message
                  </label>
                  <input
                    id="dm-message-input"
                    type="text"
                    value={dmText}
                    onChange={(e) => setDmText(e.target.value)}
                    placeholder={es ? "Escribe un mensaje..." : "Write a message..."}
                    className="h-10 min-w-0 flex-1 rounded-full bg-[#F8F7FA] px-4 text-sm text-[#1E0A3C] placeholder:text-[#585163] focus:bg-[#FFFFFF] focus:outline-none focus:ring-1 focus:ring-[#D1410C]"
                  />
                  <button
                    type="submit"
                    aria-label={es ? "Enviar mensaje" : "Send message"}
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-[#D1410C] px-4 text-xs font-semibold text-white hover:bg-[#B8380A]"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">{es ? "Enviar" : "Send"}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </section>

      {/* Neighbors + Friendly Invite */}
      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <section className="min-w-0 space-y-5 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-[#1E0A3C]">
              {es ? "Vecinos" : "Neighbors"}
            </h2>
            {incomingFriendRequests.length > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#D1410C] px-2.5 py-0.5 text-xs font-semibold text-white">
                <Bell className="h-3 w-3" aria-hidden="true" />
                <span>{incomingFriendRequests.length}</span>
              </span>
            )}
          </div>

          {(incomingFriendRequests.length > 0 || friendAcceptedNotifs.length > 0) && (
            <div className="space-y-2 rounded-2xl bg-[#FFF0EB]/65 p-3.5">
              {incomingFriendRequests.map((req) => {
                const sender = userMap.get(req.user_a);
                return (
                  <div
                    key={req.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFFFFF] px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <UserAvatar
                        name={sender?.name ?? "Neighbor"}
                        userId={sender?.id}
                        username={sender?.username}
                        avatarPreset={sender?.avatar_preset}
                        avatarUrl={sender?.avatar_url}
                        size="sm"
                      />
                      <p className="text-xs font-semibold text-[#1E0A3C]">
                        {sender?.name ?? (es ? "Un vecino" : "A neighbor")}{" "}
                        {es ? "quiere conectar" : "wants to connect"}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => acceptFriend(req.id)}
                        className="cursor-pointer rounded-full bg-[#D1410C] px-3 py-1 text-xs font-semibold text-white hover:bg-[#B8380A]"
                      >
                        {es ? "Aceptar" : "Accept"}
                      </button>
                      <button
                        type="button"
                        onClick={() => declineFriend(req.id)}
                        className="cursor-pointer rounded-full bg-[#F8F7FA] px-3 py-1 text-xs font-semibold text-[#3A3247]"
                      >
                        {es ? "Rechazar" : "Decline"}
                      </button>
                    </div>
                  </div>
                );
              })}
              {friendAcceptedNotifs.map((notif) => (
                <div
                  key={notif.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-[#FFFFFF] px-3.5 py-2.5"
                >
                  <p className="text-xs font-semibold text-[#1E0A3C]">{notif.message}</p>
                  <button
                    type="button"
                    onClick={() => dismissUserNotification(notif.id)}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#585163] hover:text-[#1E0A3C]"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{es ? "Listo" : "Dismiss"}</span>
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Clean Neighbor Rows */}
          <div className="divide-y divide-[#EEEDF2] rounded-2xl bg-[#FFFFFF] px-4 shadow-[0_2px_10px_rgba(30,10,60,0.05)]">
            {displayedNeighbors.map((neighbor) => {
              const rel = getFriendship(neighbor);
              const connected = rel?.status === "accepted";
              const incomingPending = rel?.status === "pending" && rel.user_b === activeUser.id;
              const outgoingPending = rel?.status === "pending" && rel.user_a === activeUser.id;
              const town = neighbor.bio?.split("·")[0]?.trim() || "Tampa Bay";
              const sharedCount = sharedEventsCountByUser.get(neighbor.id) ?? 0;

              return (
                <div key={neighbor.id} className="flex items-center justify-between gap-3 py-3.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <UserAvatar
                      name={neighbor.name}
                      userId={neighbor.id}
                      username={neighbor.username}
                      avatarPreset={neighbor.avatar_preset}
                      avatarUrl={neighbor.avatar_url}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#1E0A3C]">{neighbor.name}</p>
                      <p className="truncate text-xs text-[#585163]">
                        {town}
                        {sharedCount > 0 ? ` · ${sharedCount} shared` : ""}
                      </p>
                    </div>
                  </div>

                  {connected ? (
                    <div className="relative flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFriendId(neighbor.id);
                          setMobileSocialTab("messages");
                          setMobileChatThreadOpen(true);
                          window.requestAnimationFrame(() => {
                            messagesSectionRef.current?.scrollIntoView({
                              behavior: "smooth",
                              block: "start",
                            });
                          });
                        }}
                        className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full bg-[#FFF0EB] px-3 text-xs font-semibold text-[#D1410C] hover:bg-[#FFDE96]/50"
                      >
                        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{es ? "Mensaje" : "Message"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setOpenMenuId((cur) => (cur === neighbor.id ? null : neighbor.id))
                        }
                        aria-label={`More options for ${neighbor.name}`}
                        aria-expanded={openMenuId === neighbor.id}
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#585163] hover:bg-[#F8F7FA]"
                      >
                        <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                      </button>

                      {openMenuId === neighbor.id && (
                        <div className="absolute right-0 top-10 z-20 w-36 rounded-xl border border-[#EEEDF2] bg-[#FFFFFF] p-1.5 shadow-lg">
                          <button
                            type="button"
                            onClick={() => {
                              unfriend(neighbor.id);
                              setOpenMenuId(null);
                            }}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#C93638] hover:bg-[#FEF2F2]"
                          >
                            <UserMinus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{es ? "Eliminar amigo" : "Unfriend"}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ) : incomingPending && rel ? (
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => acceptFriend(rel.id)}
                        className="cursor-pointer rounded-full bg-[#D1410C] px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => declineFriend(rel.id)}
                        className="cursor-pointer rounded-full bg-[#F8F7FA] px-3 py-1.5 text-xs font-semibold text-[#3A3247]"
                      >
                        Decline
                      </button>
                    </div>
                  ) : outgoingPending ? (
                    <span className="shrink-0 rounded-full bg-[#FFDE96]/55 px-3 py-1 text-xs font-semibold text-[#1E0A3C]">
                      Sent
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        const res = addFriend(neighbor.id);
                        setFriendFeedback({
                          ok: res.ok,
                          text: res.ok
                            ? (res.message ?? "Request sent!")
                            : (res.error ?? "Could not send request."),
                        });
                      }}
                      className="shrink-0 cursor-pointer rounded-full bg-[#F8F7FA] px-3.5 py-1.5 text-xs font-semibold text-[#1E0A3C] hover:bg-[#FFF0EB] hover:text-[#D1410C]"
                    >
                      Add
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {otherNeighbors.length > 4 && (
            <button
              type="button"
              onClick={() => setShowAllNeighbors((p) => !p)}
              className="cursor-pointer text-xs font-semibold text-[#D1410C] hover:underline"
            >
              {showAllNeighbors
                ? es
                  ? "Mostrar menos"
                  : "Show fewer"
                : es
                  ? `Ver los ${otherNeighbors.length} vecinos`
                  : `Show all ${otherNeighbors.length} neighbors`}
            </button>
          )}

          {/* Friendly Invite Card (moved to right column on desktop) */}
        </section>

        <aside className="min-w-0 space-y-4 lg:col-span-5">
          <form
            onSubmit={handleSendFriendEmail}
            className="rounded-2xl bg-[#FFF0EB]/70 p-5"
          >
            <h3 className="font-display text-base font-bold text-[#1E0A3C]">
              {es ? "¿Conoces a alguien a quien le gustaría?" : "Know someone who'd love this?"}
            </h3>
            <p className="mt-1 text-xs text-[#585163]">
              {es
                ? "Invita a un vecino por correo para compartir eventos y grupos."
                : "Invite a neighbor by email so you can swap local picks and plan together."}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <label htmlFor="friend-email-input" className="visually-hidden">
                Friend email address
              </label>
              <div className="relative min-w-0 flex-1 basis-[180px]">
                <Mail
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#585163]"
                  aria-hidden="true"
                />
                <input
                  id="friend-email-input"
                  type="email"
                  required
                  value={friendEmail}
                  onChange={(e) => setFriendEmail(e.target.value)}
                  placeholder={es ? "vecino@ejemplo.com" : "neighbor@example.com"}
                  className="h-10 w-full rounded-full bg-[#FFFFFF] pl-9 pr-4 text-sm text-[#1E0A3C] placeholder:text-[#585163] focus:outline-none focus:ring-2 focus:ring-[#D1410C]"
                />
              </div>
              <button
                type="submit"
                className="h-10 cursor-pointer rounded-full bg-[#D1410C] px-4 text-xs font-semibold text-white hover:bg-[#B8380A]"
              >
                {es ? "Enviar invitación" : "Send invite"}
              </button>
            </div>
            {friendFeedback && (
              <p
                role="status"
                className={`mt-2.5 rounded-xl px-3 py-2 text-xs font-semibold ${
                  friendFeedback.ok
                    ? "bg-[#F6FFEA] text-[#0F766E]"
                    : "bg-[#FEF2F2] text-[#C93638]"
                }`}
              >
                {friendFeedback.text}
              </p>
            )}
          </form>
        </aside>
      </div>
      <EventChooserModal
        open={dmChooserOpen}
        onClose={() => setDmChooserOpen(false)}
        onSelect={(ev) => setSharedEventId(ev.id)}
        title={es ? "Adjuntar un evento al mensaje" : "Attach an event to your message"}
      />
    </div>
  );
}
