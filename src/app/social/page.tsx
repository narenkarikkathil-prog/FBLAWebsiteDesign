"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Bell,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Lock,
  LogIn,
  Mail,
  MessageCircle,
  Plus,
  RefreshCw,
  Search,
  Send,
  Trash2,
  UserCheck,
  UserMinus,
  Users,
  X,
} from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";
import { filterVisibleUserEventsForViewer } from "@/lib/data-client";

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
  const [friendsCollapsed, setFriendsCollapsed] = useState(false);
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

  const getFriendship = (peerId: string) =>
    friendships.find(
      (f) =>
        (f.user_a === activeUser.id && f.user_b === peerId) ||
        (f.user_b === activeUser.id && f.user_a === peerId),
    );

  // Only accepted friends can be invited to Event Groups or messaged in Conversations
  const acceptedFriends = useMemo(
    () =>
      otherNeighbors.filter((u) => {
        const rel = friendships.find(
          (f) =>
            f.status === "accepted" &&
            ((f.user_a === activeUser.id && f.user_b === u.id) ||
              (f.user_b === activeUser.id && f.user_a === u.id)),
        );
        return Boolean(rel);
      }),
    [otherNeighbors, friendships, activeUser.id],
  );

  const [dmSearchQuery, setDmSearchQuery] = useState("");

  // Sort friended conversations by most recent message timestamp (descending)
  const sortedFriendedConversations = useMemo(() => {
    const q = dmSearchQuery.trim().toLowerCase();
    const withLatest = acceptedFriends
      .filter((peer) => {
        if (!q) return true;
        return (
          peer.name.toLowerCase().includes(q) ||
          (peer.email ?? "").toLowerCase().includes(q)
        );
      })
      .map((peer) => {
        let latestTs = 0;
        let lastPreview = "";
        for (const m of messages) {
          if (
            (m.from_user === activeUser.id && m.to_user === peer.id) ||
            (m.from_user === peer.id && m.to_user === activeUser.id)
          ) {
            const ts = new Date(m.created_at).getTime();
            if (ts >= latestTs) {
              latestTs = ts;
              lastPreview = m.text;
            }
          }
        }
        return { peer, latestTs, lastPreview };
      });

    withLatest.sort((a, b) => b.latestTs - a.latestTs);
    return withLatest;
  }, [acceptedFriends, messages, activeUser.id, dmSearchQuery]);

  const [selectedFriendId, setSelectedFriendId] = useState<string>("");
  const [mobileSection, setMobileSection] = useState<"friends" | "groups" | "messages">("friends");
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

  const eventMap = useMemo(() => new Map(events.map((e) => [e.id, e])), [events]);
  const userMap = useMemo(() => new Map(demoUsers.map((u) => [u.id, u])), [demoUsers]);

  // Aggregate pinned events per group from underlying boards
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

  const threadMessages = useMemo(() => {
    if (!activeChatPeerId) return [];
    return messages.filter(
      (m) =>
        (m.from_user === activeUser.id && m.to_user === activeChatPeerId) ||
        (m.from_user === activeChatPeerId && m.to_user === activeUser.id),
    );
  }, [messages, activeUser.id, activeChatPeerId]);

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
      setFriendFeedback({ ok: true, text: res.message ?? "Friend request sent!" });
      setFriendEmail("");
    } else {
      setFriendFeedback({ ok: false, text: res.error ?? "Could not send request." });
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
      dmText.trim() || "Sharing this Sunroom event with you!",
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
          {es ? "Inicia sesión para usar Círculos Comunitarios" : "Sign in to access Community Circles"}
        </h1>
        <p className="mt-2 text-sm text-[#585163]">
          {es
            ? "Las cuentas de invitado solo pueden explorar eventos y recursos. Crea una cuenta o inicia sesión para agregar amigos, crear grupos de eventos y enviar mensajes."
            : "Guest browsing is read-only for events and resources. Sign in or create an account to add friends, create event groups, and send messages."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/account?mode=signin"
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] px-5 text-sm font-semibold text-[#1E0A3C] hover:bg-[#F8F7FA]"
          >
            <LogIn className="h-4 w-4 text-[#D1410C]" aria-hidden="true" />
            <span>{es ? "Iniciar Sesión" : "Sign In"}</span>
          </Link>
          <Link
            href="/account?mode=signup"
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#D1410C] px-5 text-sm font-semibold text-white hover:bg-[#B8380A]"
          >
            <span>{es ? "Crear Cuenta" : "Sign Up"}</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Clean Page Header */}
      <div className="border-b border-[#EEEDF2] pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#D1410C]">
          {es ? "Amigos, Grupos de Eventos y Mensajes" : "Friends, Event Groups & Realtime DMs"}
        </p>
        <h1 className="font-display mt-1 text-3xl font-extrabold tracking-[-0.02em] text-[#1E0A3C] sm:text-4xl">
          {es ? "Círculos Comunitarios" : "Community Circles"}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[#585163]">
          {es
            ? "Coordina voluntariado, picnics y eventos sociales en grupos compartidos y mensajes directos con tus amigos."
            : "Coordinate weekend volunteering, local outings, and senior socials together in shared event groups and direct messages with your friends."}
        </p>
      </div>

      {/* Mobile Section Tabs (< lg) so phone mode stays clean & uncluttered */}
      <div className="mt-4 border-b border-[#EEEDF2] lg:hidden">
        <div className="-mb-px flex gap-6" role="tablist" aria-label="Social sections">
          {(
            [
              { id: "friends", label: es ? "Amigos" : `Friends (${acceptedFriends.length})` },
              { id: "groups", label: es ? "Grupos" : `Groups (${groups.length})` },
              { id: "messages", label: es ? "Mensajes" : "Messages" },
            ] as const
          ).map((tab) => {
            const active = mobileSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMobileSection(tab.id)}
                className={`cursor-pointer border-b-2 pb-2.5 text-sm transition-colors ${
                  active
                    ? "border-[#D1410C] font-bold text-[#1E0A3C]"
                    : "border-transparent font-medium text-[#585163]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Two-Column Workspace Layout */}
      <div className="mt-6 grid gap-10 lg:mt-8 lg:grid-cols-12">
        {/* Left Column: Neighbors, Friends & Event Groups */}
        <div className={`min-w-0 space-y-10 lg:col-span-7 ${mobileSection === "messages" ? "hidden lg:block" : ""}`}>
          {/* Neighbors & Friends */}
          <section className={mobileSection === "groups" ? "hidden lg:block" : ""}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setFriendsCollapsed((prev) => !prev)}
                aria-expanded={!friendsCollapsed}
                aria-controls="friends-list-panel"
                className="group flex cursor-pointer items-center gap-2 text-left"
              >
                <Users className="h-5 w-5 text-[#D1410C]" aria-hidden="true" />
                <h2 className="font-display text-xl font-bold text-[#1E0A3C] group-hover:text-[#D1410C]">
                  {es ? "Vecinos y Amigos" : "Neighbors & Friends"}
                </h2>
                <span className="rounded-full bg-[#F8F7FA] px-2 py-0.5 text-xs font-semibold text-[#585163]">
                  {acceptedFriends.length}/{otherNeighbors.length}
                </span>
                {friendsCollapsed ? (
                  <ChevronDown className="h-4 w-4 text-[#585163]" aria-hidden="true" />
                ) : (
                  <ChevronUp className="h-4 w-4 text-[#585163]" aria-hidden="true" />
                )}
              </button>
              <div className="flex items-center gap-2">
                {incomingFriendRequests.length > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#D1410C] px-2.5 py-0.5 text-xs font-semibold text-white">
                    <Bell className="h-3 w-3" aria-hidden="true" />
                    <span>
                      {incomingFriendRequests.length} {incomingFriendRequests.length === 1 ? "Request" : "Requests"}
                    </span>
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setRefreshing(true);
                    void refreshSocialState().finally(() => setRefreshing(false));
                  }}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] px-3 text-xs font-semibold text-[#1E0A3C] hover:bg-[#F8F7FA]"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} aria-hidden="true" />
                  <span>{es ? "Actualizar" : "Refresh"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFriendsCollapsed((prev) => !prev)}
                  aria-expanded={!friendsCollapsed}
                  aria-controls="friends-list-panel"
                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[#EEEDF2] bg-[#F8F7FA] px-2.5 text-xs font-semibold text-[#585163] hover:text-[#1E0A3C]"
                >
                  <span>{friendsCollapsed ? (es ? "Mostrar" : "Expand") : es ? "Ocultar" : "Collapse"}</span>
                </button>
              </div>
            </div>

            {(incomingFriendRequests.length > 0 || friendAcceptedNotifs.length > 0) && (
              <div className="mt-4 space-y-2 rounded-xl bg-[#F8F7FA] p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D1410C]">
                  {es ? "Notificaciones de Solicitud de Amistad" : "Friend Request Notifications"}
                </p>
                {incomingFriendRequests.map((req) => {
                  const sender = userMap.get(req.user_a);
                  return (
                    <div
                      key={req.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#FFFFFF] px-3 py-2.5 shadow-2xs"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#1E0A3C]">
                          {sender?.name ?? (es ? "Un vecino" : "A neighbor")}{" "}
                          {es ? "te envió una solicitud de amistad" : "sent you a friend request"}
                        </p>
                        {sender?.email && (
                          <p className="text-[11px] text-[#585163]">{sender.email}</p>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => acceptFriend(req.id)}
                          className="cursor-pointer rounded-lg bg-[#D1410C] px-3 py-1 text-xs font-semibold text-white hover:bg-[#B8380A]"
                        >
                          {es ? "Aceptar" : "Accept"}
                        </button>
                        <button
                          type="button"
                          onClick={() => declineFriend(req.id)}
                          className="cursor-pointer rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#3A3247] hover:bg-[#F8F7FA]"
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
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#FFFFFF] px-3 py-2.5 shadow-2xs"
                  >
                    <p className="text-xs font-semibold text-[#1E0A3C]">{notif.message}</p>
                    <button
                      type="button"
                      onClick={() => dismissUserNotification(notif.id)}
                      className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#585163] hover:text-[#1E0A3C]"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{es ? "Descartar" : "Dismiss"}</span>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Clean Search / Invite Input with Inline Primary Button (always visible even when collapsed) */}
            <form onSubmit={handleSendFriendEmail} className="mt-4 flex flex-wrap gap-2">
              <label htmlFor="friend-email-input" className="visually-hidden">
                Friend email address
              </label>
              <div className="relative min-w-[200px] flex-1">
                <Mail
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#716B7A]"
                  aria-hidden="true"
                />
                <input
                  id="friend-email-input"
                  type="email"
                  required
                  value={friendEmail}
                  onChange={(e) => setFriendEmail(e.target.value)}
                  placeholder={es ? "Agregar amigo por correo..." : "Invite friend by email address..."}
                  className="h-11 w-full rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] pl-9 pr-4 text-sm text-[#1E0A3C] placeholder:text-[#716B7A]"
                />
              </div>
              <button
                type="submit"
                className="h-11 cursor-pointer rounded-lg bg-[#D1410C] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#B8380A]"
              >
                {es ? "Enviar Solicitud" : "Send Request"}
              </button>
            </form>

            {friendFeedback && (
              <p
                role="status"
                className={`mt-2.5 rounded-lg px-3 py-2 text-xs font-semibold ${
                  friendFeedback.ok
                    ? "bg-[#ECFDF5] text-[#0F766E]"
                    : "bg-[#FEF2F2] text-[#C93638]"
                }`}
              >
                {friendFeedback.text}
              </p>
            )}

            {/* Compact Borderless Friend Rows (folds at 4 entries, scrollable for more) */}
            {!friendsCollapsed && (
              <div id="friends-list-panel">
            <div className="mt-4 max-h-[248px] divide-y divide-[#EEEDF2] overflow-y-auto pr-1">
              {otherNeighbors.map((neighbor) => {
                const rel = getFriendship(neighbor.id);
                const connected = rel?.status === "accepted";
                const incomingPending = rel?.status === "pending" && rel.user_b === activeUser.id;
                const outgoingPending = rel?.status === "pending" && rel.user_a === activeUser.id;

                return (
                  <div
                    key={neighbor.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                        style={{
                          backgroundColor: neighbor.avatar_color,
                          color: neighbor.avatar_color === "#C93638" || neighbor.avatar_color === "#D1410C" ? "#FFFFFF" : "#1E0A3C",
                        }}
                        aria-hidden="true"
                      >
                        {neighbor.name[0]}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#1E0A3C]">{neighbor.name}</p>
                        <p className="truncate text-xs text-[#585163]">
                          {neighbor.email ?? neighbor.interests.slice(0, 2).join(", ")}
                        </p>
                      </div>
                    </div>

                    {connected ? (
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#ECFDF5] px-2 py-0.5 text-xs font-semibold text-[#0F766E]">
                          <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Friend</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => unfriend(neighbor.id)}
                          aria-label={`Unfriend ${neighbor.name}`}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#716B7A] hover:bg-[#FEF2F2] hover:text-[#C93638]"
                        >
                          <UserMinus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span className="hidden sm:inline">Unfriend</span>
                        </button>
                      </div>
                    ) : incomingPending && rel ? (
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => acceptFriend(rel.id)}
                          className="cursor-pointer rounded-lg bg-[#D1410C] px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => declineFriend(rel.id)}
                          className="cursor-pointer rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#3A3247]"
                        >
                          Decline
                        </button>
                      </div>
                    ) : outgoingPending ? (
                      <span className="shrink-0 rounded-md bg-[#FFF8E6] px-2.5 py-1 text-xs font-semibold text-[#7A4F01]">
                        Request Sent
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          const res = addFriend(neighbor.id);
                          setFriendFeedback({
                            ok: res.ok,
                            text: res.ok
                              ? (res.message ?? "Friend request sent!")
                              : (res.error ?? "Could not send request."),
                          });
                        }}
                        className="shrink-0 cursor-pointer rounded-lg bg-[#F8F7FA] px-3 py-1.5 text-xs font-semibold text-[#1E0A3C] transition-colors hover:bg-[#FFF0EB] hover:text-[#D1410C]"
                      >
                        Add Friend
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            {otherNeighbors.length > 4 && (
              <p className="mt-1.5 text-[11px] font-medium text-[#716B7A]">
                {es
                  ? `Mostrando hasta 4 de ${otherNeighbors.length} vecinos · desplázate para ver o agregar más`
                  : `Showing 4 of ${otherNeighbors.length} neighbors · scroll to add or manage more`}
              </p>
            )}
              </div>
            )}
          </section>

          {/* Event Groups (replaces separate boards; any member can add/delete events) */}
          <section className={`border-t border-[#EEEDF2] pt-8 lg:border-t lg:pt-8 ${mobileSection === "friends" ? "hidden lg:block" : "border-t-0 pt-0"}`}>
            <h2 className="font-display text-xl font-bold text-[#1E0A3C]">
              {es ? "Grupos de Eventos" : "Event Groups"}
            </h2>
            <p className="mt-1 text-xs text-[#585163]">
              {es
                ? "Crea un grupo con tus amigos para guardar y gestionar eventos juntos. Cualquier miembro puede agregar o quitar eventos."
                : "Create a group with your friends to collect and plan events together. Any member in a group can add or remove events."}
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (newGroupName.trim()) {
                  addGroup(
                    newGroupName.trim(),
                    "Shared Tampa Bay event group.",
                    groupInviteIds,
                  );
                  setNewGroupName("");
                  setGroupInviteIds([]);
                }
              }}
              className="mt-4 rounded-xl bg-[#F8F7FA] p-4"
            >
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="new-group-input" className="visually-hidden">
                  New event group name
                </label>
                <input
                  id="new-group-input"
                  type="text"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  placeholder="Create an event group (e.g. Weekend Crew)..."
                  className="h-10 min-w-[180px] flex-1 rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] px-3.5 text-xs text-[#1E0A3C]"
                />
                <button
                  type="submit"
                  className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-lg bg-[#D1410C] px-4 text-xs font-semibold text-white hover:bg-[#B8380A]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Create Group</span>
                </button>
              </div>
              <div className="mt-3">
                <p className="text-[11px] font-semibold text-[#585163]">
                  Add friends to this group:
                </p>
                {acceptedFriends.length === 0 ? (
                  <p className="mt-1 text-xs text-[#716B7A]">
                    Add and accept friends above to invite them to an event group.
                  </p>
                ) : (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {acceptedFriends.map((friend) => {
                      const checked = groupInviteIds.includes(friend.id);
                      return (
                        <button
                          key={friend.id}
                          type="button"
                          onClick={() => toggleInviteMember(friend.id)}
                          aria-pressed={checked}
                          className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                            checked
                              ? "bg-[#1E0A3C] text-white"
                              : "bg-[#FFFFFF] text-[#3A3247] hover:bg-[#EEEDF2]"
                          }`}
                        >
                          {checked ? "✓ " : "+ "}
                          {friend.name}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </form>

            {/* Event Groups List */}
            <div className="mt-5 space-y-4">
              {groups.map((grp) => {
                const isMember = grp.member_ids.includes(activeUser.id) || grp.created_by === activeUser.id;
                const isGroupOwner = grp.created_by === activeUser.id;
                const activeMembers = grp.member_ids.filter(
                  (id) => id === activeUser.id || userMap.has(id),
                );
                const otherActiveMembers = activeMembers.filter((id) => id !== grp.created_by);
                const isEmptyGroup = isGroupOwner && otherActiveMembers.length === 0;
                const groupEvents = eventsByGroupId.get(grp.id) ?? [];

                return (
                  <div key={grp.id} className="rounded-xl bg-[#F8F7FA] p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-display text-base font-bold text-[#1E0A3C]">{grp.name}</h3>
                          <span className="rounded-md bg-[#FFFFFF] px-2 py-0.5 text-[11px] font-semibold text-[#585163]">
                            {activeMembers.length} {activeMembers.length === 1 ? "member" : "members"}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#585163]">{grp.description}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {isMember && (
                          <>
                            <select
                              aria-label={`Select event to add to ${grp.name}`}
                              value={groupAddEventId[grp.id] ?? events[0]?.id ?? ""}
                              onChange={(e) =>
                                setGroupAddEventId((prev) => ({ ...prev, [grp.id]: e.target.value }))
                              }
                              className="h-8 max-w-[185px] cursor-pointer rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#1E0A3C]"
                            >
                              {events.slice(0, 20).map((ev) => (
                                <option key={ev.id} value={ev.id}>
                                  {ev.title}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => {
                                const targetId = groupAddEventId[grp.id] ?? events[0]?.id;
                                if (targetId) addEventToGroup(grp.id, targetId);
                              }}
                              className="h-8 cursor-pointer rounded-lg bg-[#D1410C] px-3 text-xs font-semibold text-white hover:bg-[#B8380A]"
                            >
                              Add Event
                            </button>
                          </>
                        )}

                        {isGroupOwner && (
                          <button
                            type="button"
                            onClick={() => removeGroup(grp.id)}
                            aria-label={`Delete group ${grp.name}`}
                            title={`Delete ${grp.name}`}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-[#FFFFFF] text-[#585163] hover:text-[#C93638]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>

                    {isEmptyGroup && (
                      <div
                        role="status"
                        className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#F3E5B8] bg-[#FFF8E6] px-3.5 py-2.5 text-xs text-[#1E0A3C]"
                      >
                        <span className="font-medium">
                          No other members are currently in this group. You can delete it anytime.
                        </span>
                        <button
                          type="button"
                          onClick={() => removeGroup(grp.id)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-[#C93638] px-3 py-1 text-xs font-semibold text-white hover:opacity-90"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          <span>Delete Group</span>
                        </button>
                      </div>
                    )}

                    {groupEvents.length === 0 ? (
                      <p className="mt-3 rounded-lg bg-[#FFFFFF] px-3 py-2.5 text-xs text-[#716B7A]">
                        No events added to this group yet. Any group member can add an event above.
                      </p>
                    ) : (
                      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                        {groupEvents.map((item) => {
                          const ev = eventMap.get(item.event_id);
                          if (!ev) return null;
                          return (
                            <div
                              key={item.event_id}
                              className="flex items-start justify-between gap-2 rounded-lg bg-[#FFFFFF] p-3 shadow-2xs transition-shadow hover:shadow-sm"
                            >
                              <button
                                type="button"
                                onClick={() => openEventModal(ev)}
                                className="min-w-0 flex-1 cursor-pointer text-left"
                              >
                                <p className="font-display truncate text-sm font-bold text-[#1E0A3C] hover:text-[#D1410C]">
                                  {ev.title}
                                </p>
                                <p className="mt-0.5 truncate text-xs text-[#585163]">
                                  {ev.location} · {ev.price_label}
                                </p>
                                {item.note && (
                                  <p className="mt-1 text-xs italic text-[#716B7A]">&ldquo;{item.note}&rdquo;</p>
                                )}
                              </button>
                              {isMember && (
                                <button
                                  type="button"
                                  onClick={() => removeEventFromGroup(grp.id, ev.id)}
                                  aria-label={`Remove ${ev.title} from ${grp.name}`}
                                  title="Remove event from group"
                                  className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#716B7A] hover:bg-[#FEF2F2] hover:text-[#C93638]"
                                >
                                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* What Friends Shared With You */}
          <section className={`border-t border-[#EEEDF2] pt-8 ${mobileSection === "groups" ? "hidden lg:block" : ""}`}>
            <h2 className="font-display text-xl font-bold text-[#1E0A3C]">
              {es ? "Lo que Compartieron tus Amigos" : "What Friends Shared With You"}
            </h2>
            {visibleFriendActivity.length === 0 ? (
              <p className="mt-2.5 rounded-xl bg-[#F8F7FA] p-4 text-xs text-[#585163]">
                {es
                  ? "Aún no hay pines compartidos. Cambia la visibilidad a Amigos en Mis Guardados para compartir."
                  : "No friend-visible pins yet. Switch visibility to Friends on any saved event in My Stuff to share."}
              </p>
            ) : (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {visibleFriendActivity.map((ue) => {
                  const ev = eventMap.get(ue.event_id);
                  const who = userMap.get(ue.user_id);
                  if (!ev || !who) return null;
                  return (
                    <button
                      key={`${ue.user_id}-${ue.event_id}`}
                      type="button"
                      onClick={() => openEventModal(ev)}
                      className="editorial-card cursor-pointer p-3.5 text-left"
                    >
                      <p className="text-[11px] font-semibold text-[#D1410C]">
                        {who.name} · {ue.signed_up ? "Signed Up" : ue.starred ? "Starred" : "Bookmarked"}
                      </p>
                      <p className="font-display mt-0.5 text-sm font-bold text-[#1E0A3C]">{ev.title}</p>
                      <p className="text-xs text-[#585163]">{ev.location}</p>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Crisp Split-Pane Direct Messages (Friends Only, Sorted by Recent, Searchable) */}
        <section className={`flex min-w-0 flex-col border-t border-[#EEEDF2] pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0 ${mobileSection !== "messages" ? "hidden lg:flex" : "border-t-0 pt-0"}`}>
          <h2 className="font-display flex items-center gap-2 text-xl font-bold text-[#1E0A3C]">
            <MessageCircle className="h-5 w-5 text-[#D1410C]" aria-hidden="true" />
            <span>{es ? "Conversaciones" : "Conversations"}</span>
          </h2>

          {/* Search Bar for Friended Conversations */}
          <div className="relative mt-3">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#716B7A]"
              aria-hidden="true"
            />
            <label htmlFor="dm-friend-search" className="visually-hidden">
              Search friend conversations
            </label>
            <input
              id="dm-friend-search"
              type="search"
              value={dmSearchQuery}
              onChange={(e) => setDmSearchQuery(e.target.value)}
              placeholder={es ? "Buscar conversaciones..." : "Search friend conversations..."}
              className="h-9 w-full rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] pl-8 pr-3 text-xs text-[#1E0A3C] placeholder:text-[#716B7A]"
            />
          </div>

          {/* Conversation Selector Tabs (Sorted by Most Recent Message) */}
          {sortedFriendedConversations.length === 0 ? (
            <div className="mt-4 rounded-xl bg-[#F8F7FA] p-6 text-center">
              <p className="text-xs font-medium text-[#585163]">
                {acceptedFriends.length === 0
                  ? "No friends connected yet. Add and accept friends on the left to start messaging."
                  : "No friend conversations match your search."}
              </p>
            </div>
          ) : (
            <>
              <div
                className="mt-3 flex gap-4 overflow-x-auto border-b border-[#EEEDF2]"
                role="group"
                aria-label="Choose friend conversation"
              >
                {sortedFriendedConversations.map(({ peer, latestTs }) => {
                  const active = activeChatPeerId === peer.id;
                  return (
                    <button
                      key={peer.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedFriendId(peer.id)}
                      className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap border-b-2 pb-2.5 text-xs transition-colors ${
                        active
                          ? "border-[#D1410C] font-bold text-[#1E0A3C]"
                          : "border-transparent font-medium text-[#585163] hover:text-[#1E0A3C]"
                      }`}
                    >
                      <span>{peer.name}</span>
                      {latestTs > 0 && (
                        <span className="text-[10px] font-normal text-[#716B7A]">
                          {new Date(latestTs).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* #F8F7FA Message Thread Container */}
              <div
                ref={dmScrollRef}
                className="mt-4 flex-1 space-y-3 overflow-y-auto rounded-xl bg-[#F8F7FA] p-4 max-h-[440px] min-h-[280px]"
              >
                {threadMessages.length === 0 ? (
                  <p className="text-xs text-[#716B7A]">
                    Say hello and share a local event pin!
                  </p>
                ) : (
                  threadMessages.map((msg) => {
                    const isMine = msg.from_user === activeUser.id;
                    const sharedEv = msg.shared_event_id ? eventMap.get(msg.shared_event_id) : null;
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
                      >
                        <div
                          className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm shadow-2xs ${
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
                              className="mt-2.5 block w-full cursor-pointer rounded-lg bg-[#FFFFFF] p-2.5 text-left text-[#1E0A3C] shadow-xs hover:ring-1 hover:ring-[#D1410C]"
                            >
                              <p className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-[#D1410C]">
                                <Calendar className="h-3 w-3" aria-hidden="true" />
                                <span>Shared Sunroom Event</span>
                              </p>
                              <p className="font-display mt-0.5 text-sm font-bold text-[#1E0A3C]">
                                {sharedEv.title}
                              </p>
                              <p className="text-xs text-[#585163]">
                                {sharedEv.location} · {sharedEv.price_label}
                              </p>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Unified Bottom Composer Bar */}
              <form onSubmit={handleSendDM} className="mt-3 space-y-2 rounded-xl border border-[#EEEDF2] bg-[#FFFFFF] p-3">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 shrink-0 text-[#716B7A]" aria-hidden="true" />
                  <label htmlFor="dm-attach-event" className="visually-hidden">
                    Attach an event card to message
                  </label>
                  <select
                    id="dm-attach-event"
                    value={sharedEventId}
                    onChange={(e) => setSharedEventId(e.target.value)}
                    className="w-full cursor-pointer bg-transparent text-xs font-medium text-[#585163] focus:outline-none"
                  >
                    <option value="">Attach a local event...</option>
                    {events.slice(0, 20).map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.title} ({ev.county})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-2 border-t border-[#EEEDF2] pt-2">
                  <label htmlFor="dm-message-input" className="visually-hidden">
                    Write a direct message
                  </label>
                  <input
                    id="dm-message-input"
                    type="text"
                    value={dmText}
                    onChange={(e) => setDmText(e.target.value)}
                    placeholder="Write a message..."
                    className="h-10 min-w-0 flex-1 rounded-lg bg-[#F8F7FA] px-3.5 text-sm text-[#1E0A3C] placeholder:text-[#716B7A] focus:bg-[#FFFFFF] focus:outline-none focus:ring-1 focus:ring-[#D1410C]"
                  />
                  <button
                    type="submit"
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-[#D1410C] px-4 text-xs font-semibold text-white hover:bg-[#B8380A]"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Send</span>
                  </button>
                </div>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
