"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Bell, Calendar, Check, Mail, MessageCircle, Plus, RefreshCw, Send, Trash2, UserCheck, UserMinus, Users } from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";
import { filterVisibleUserEventsForViewer } from "@/lib/data-client";

export default function SocialPage() {
  const {
    events,
    activeUser,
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
    addBoard,
    removeBoard,
    pinToBoard,
    sendDirectMessage,
    refreshSocialState,
    locale,
  } = useSunroom();
  const es = locale === "es";

  const [refreshing, setRefreshing] = useState(false);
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

  const [selectedFriendId, setSelectedFriendId] = useState<string>(otherNeighbors[0]?.id ?? "");
  const [dmText, setDmText] = useState("");
  const [sharedEventId, setSharedEventId] = useState("");
  const [friendEmail, setFriendEmail] = useState("");
  const [friendFeedback, setFriendFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [newGroupName, setNewGroupName] = useState("");
  const [groupInviteIds, setGroupInviteIds] = useState<string[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string>(groups[0]?.id ?? "");
  const [newBoardName, setNewBoardName] = useState("");
  const [boardPinEventId, setBoardPinEventId] = useState<Record<string, string>>({});

  const activeChatPeerId = otherNeighbors.some((u) => u.id === selectedFriendId)
    ? selectedFriendId
    : (otherNeighbors[0]?.id ?? "");

  const eventMap = useMemo(() => new Map(events.map((e) => [e.id, e])), [events]);
  const userMap = useMemo(() => new Map(demoUsers.map((u) => [u.id, u])), [demoUsers]);
  const groupMap = useMemo(() => new Map(groups.map((g) => [g.id, g])), [groups]);

  const incomingFriendRequests = useMemo(
    () => friendships.filter((f) => f.status === "pending" && f.user_b === activeUser.id),
    [friendships, activeUser.id],
  );

  const friendAcceptedNotifs = useMemo(
    () => userNotifications.filter((n) => n.type === "friend_accepted"),
    [userNotifications],
  );

  const visibleFriendActivity = useMemo(() => {
    return filterVisibleUserEventsForViewer(activeUser.id, userEvents, friendships, groups).filter(
      (ue) => ue.user_id !== activeUser.id && (ue.signed_up || ue.starred || ue.bookmarked),
    );
  }, [activeUser.id, userEvents, friendships, groups]);

  const threadMessages = useMemo(() => {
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

  const getFriendship = (peerId: string) =>
    friendships.find(
      (f) =>
        (f.user_a === activeUser.id && f.user_b === peerId) ||
        (f.user_b === activeUser.id && f.user_a === peerId),
    );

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

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="editorial-panel mb-8 p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C93638]">
          {es ? "Amigos, Tableros Compartidos y Mensajes en Tiempo Real" : "Friends, Shared Boards & Realtime DMs"}
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-[#2A1512] sm:text-4xl">
          {es ? "Círculos Comunitarios" : "Community Circles"}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#5E433D]">
          {es
            ? "Coordina voluntariado, picnics y eventos sociales. Solo los guardados marcados como Amigos o Grupo aparecen aquí."
            : "Coordinate weekend volunteering, church picnics, and senior socials together. Only saves marked Friends or Group appear here—private saves remain hidden."}
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-7">
          {/* Neighbors & Friends */}
          <section className="editorial-panel p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold text-[#2A1512]">
                <Users className="h-5 w-5 text-[#C93638]" aria-hidden="true" />
                <span>{es ? "Vecinos y Amigos" : "Neighbors & Friends"}</span>
              </h2>
              <div className="flex items-center gap-2">
                {incomingFriendRequests.length > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#C93638] px-2.5 py-0.5 text-xs font-semibold text-[#FAF7F2]">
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
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#D6C9B8] bg-[#FAF7F2] px-3 py-1 text-xs font-semibold text-[#2A1512] hover:border-[#C93638]"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} aria-hidden="true" />
                  <span>{es ? "Actualizar" : "Refresh"}</span>
                </button>
              </div>
            </div>

            {(incomingFriendRequests.length > 0 || friendAcceptedNotifs.length > 0) && (
              <div className="mt-4 space-y-2 rounded-2xl border border-[#62C4DA]/50 bg-[#62C4DA]/15 p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2A1512]">
                  {es ? "Notificaciones de Solicitud de Amistad" : "Friend Request Notifications"}
                </p>
                {incomingFriendRequests.map((req) => {
                  const sender = userMap.get(req.user_a);
                  return (
                    <div
                      key={req.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E6DDD1] bg-[#FFFFFF] px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#2A1512]">
                          {sender?.name ?? (es ? "Un vecino" : "A neighbor")}{" "}
                          {es ? "te envió una solicitud de amistad" : "sent you a friend request"}
                        </p>
                        {sender?.email && (
                          <p className="text-[11px] text-[#5E433D]">{sender.email}</p>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => acceptFriend(req.id)}
                          className="rounded-full bg-[#C93638] px-3 py-1 text-xs font-semibold text-[#FAF7F2] hover:bg-[#b02c2e]"
                        >
                          {es ? "Aceptar" : "Accept"}
                        </button>
                        <button
                          type="button"
                          onClick={() => declineFriend(req.id)}
                          className="rounded-full border border-[#D6C9B8] bg-[#FAF7F2] px-3 py-1 text-xs font-semibold text-[#2A1512] hover:border-[#C93638]"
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
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E6DDD1] bg-[#FFFFFF] px-3 py-2"
                  >
                    <p className="text-xs font-semibold text-[#2A1512]">{notif.message}</p>
                    <button
                      type="button"
                      onClick={() => dismissUserNotification(notif.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#5E433D] hover:text-[#2A1512]"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{es ? "Descartar" : "Dismiss"}</span>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Add Friend by Email */}
            <form onSubmit={handleSendFriendEmail} className="mt-4 flex flex-wrap gap-2">
              <label htmlFor="friend-email-input" className="visually-hidden">
                Friend email address
              </label>
              <div className="relative flex-1 min-w-[200px]">
                <Mail
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5E433D]"
                  aria-hidden="true"
                />
                <input
                  id="friend-email-input"
                  type="email"
                  required
                  value={friendEmail}
                  onChange={(e) => setFriendEmail(e.target.value)}
                  placeholder={es ? "Agregar amigo por correo o usuario..." : "Add friend by email or username..."}
                  className="w-full rounded-full border border-[#D6C9B8] bg-[#FAF7F2] py-2 pl-9 pr-4 text-xs text-[#2A1512]"
                />
              </div>
              <button
                type="submit"
                className="rounded-full bg-[#C93638] px-4 py-2 text-xs font-semibold text-[#FAF7F2] hover:bg-[#b02c2e]"
              >
                {es ? "Enviar Solicitud" : "Send Friend Request"}
              </button>
            </form>

            {friendFeedback && (
              <p
                role="status"
                className={`mt-2.5 rounded-xl px-3 py-2 text-xs font-semibold ${
                  friendFeedback.ok
                    ? "bg-[#62C4DA]/20 text-[#2A1512]"
                    : "bg-[#C93638]/10 text-[#C93638]"
                }`}
              >
                {friendFeedback.text}
              </p>
            )}

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {otherNeighbors.map((neighbor) => {
                const rel = getFriendship(neighbor.id);
                const connected = rel?.status === "accepted";
                const incomingPending = rel?.status === "pending" && rel.user_b === activeUser.id;
                const outgoingPending = rel?.status === "pending" && rel.user_a === activeUser.id;

                return (
                  <div
                    key={neighbor.id}
                    className="flex items-center justify-between gap-2 rounded-2xl border border-[#E6DDD1] bg-[#FAF7F2] p-3.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold"
                        style={{
                          backgroundColor: neighbor.avatar_color,
                          color: neighbor.avatar_color === "#C93638" ? "#FAF7F2" : "#2A1512",
                        }}
                        aria-hidden="true"
                      >
                        {neighbor.name[0]}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#2A1512]">{neighbor.name}</p>
                        <p className="truncate text-xs text-[#5E433D]">
                          {neighbor.email ?? neighbor.interests.slice(0, 2).join(", ")}
                        </p>
                      </div>
                    </div>

                    {connected ? (
                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#62C4DA]/30 px-2.5 py-0.5 text-xs font-semibold text-[#2A1512]">
                          <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Friend</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => unfriend(neighbor.id)}
                          aria-label={`Unfriend ${neighbor.name}`}
                          className="inline-flex items-center gap-1 rounded-full border border-[#D6C9B8] bg-[#FFFFFF] px-2.5 py-0.5 text-xs font-semibold text-[#5E433D] hover:border-[#C93638] hover:text-[#C93638]"
                        >
                          <UserMinus className="h-3 w-3" aria-hidden="true" />
                          <span>Unfriend</span>
                        </button>
                      </div>
                    ) : incomingPending && rel ? (
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => acceptFriend(rel.id)}
                          className="rounded-full bg-[#C93638] px-2.5 py-1 text-xs font-semibold text-[#FAF7F2]"
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => declineFriend(rel.id)}
                          className="rounded-full border border-[#D6C9B8] bg-[#FFFFFF] px-2.5 py-1 text-xs font-semibold text-[#2A1512]"
                        >
                          Decline
                        </button>
                      </div>
                    ) : outgoingPending ? (
                      <span className="shrink-0 rounded-full bg-[#FFDE96]/70 px-2.5 py-1 text-xs font-semibold text-[#2A1512]">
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
                        className="shrink-0 rounded-full bg-[#FA855A]/75 px-3 py-1 text-xs font-semibold text-[#2A1512] hover:bg-[#FA855A]"
                      >
                        Add Friend
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <h3 className="mt-6 font-serif text-lg font-semibold text-[#2A1512]">
              What Friends Shared With You
            </h3>
            {visibleFriendActivity.length === 0 ? (
              <p className="mt-2 rounded-xl border border-[#E6DDD1] bg-[#FAF7F2] p-3 text-xs text-[#5E433D]">
                No friend-visible pins yet. Switch visibility to Friends on any event to share.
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
                      className="rounded-2xl border border-[#E6DDD1] bg-[#FAF7F2] p-3.5 text-left transition-colors hover:border-[#C93638]"
                    >
                      <p className="text-xs font-semibold text-[#C93638]">
                        {who.name} · {ue.signed_up ? "Signed Up" : ue.starred ? "Starred" : "Bookmarked"}
                      </p>
                      <p className="mt-0.5 font-serif text-sm font-semibold text-[#2A1512]">{ev.title}</p>
                      <p className="text-xs text-[#5E433D]">{ev.location}</p>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Shared Group Boards */}
          <section className="editorial-panel p-6 sm:p-7">
            <h2 className="font-serif text-2xl font-semibold text-[#2A1512]">
              Shared Group Boards
            </h2>

            {/* Create Group + Choose who to share it with */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (newGroupName.trim()) {
                  addGroup(
                    newGroupName.trim(),
                    "Local Pasco & Hillsborough event crew.",
                    groupInviteIds,
                  );
                  setNewGroupName("");
                  setGroupInviteIds([]);
                }
              }}
              className="mt-4 rounded-2xl border border-[#E6DDD1] bg-[#FAF7F2] p-4"
            >
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="new-group-input" className="visually-hidden">
                  New group name
                </label>
                <input
                  id="new-group-input"
                  type="text"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  placeholder="Create a new group (e.g. Weekend Crew)..."
                  className="flex-1 min-w-[180px] rounded-full border border-[#D6C9B8] bg-[#FFFFFF] px-3.5 py-1.5 text-xs text-[#2A1512]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-full bg-[#C93638] px-3.5 py-1.5 text-xs font-semibold text-[#FAF7F2] hover:bg-[#b02c2e]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Create Group</span>
                </button>
              </div>
              <div className="mt-3">
                <p className="text-[11px] font-semibold text-[#5E433D]">
                  Share this group with:
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {otherNeighbors.map((neighbor) => {
                    const checked = groupInviteIds.includes(neighbor.id);
                    return (
                      <button
                        key={neighbor.id}
                        type="button"
                        onClick={() => toggleInviteMember(neighbor.id)}
                        aria-pressed={checked}
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors ${
                          checked
                            ? "border-[#C93638] bg-[#C93638] text-[#FAF7F2]"
                            : "border-[#D6C9B8] bg-[#FFFFFF] text-[#2A1512]"
                        }`}
                      >
                        {checked ? "✓ " : "+ "}
                        {neighbor.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </form>

            <div className="mt-3 flex flex-wrap gap-2">
              {groups.map((g) => (
                <div
                  key={g.id}
                  className="inline-flex items-center gap-2 rounded-full bg-[#FFDE96]/55 px-3 py-1 text-xs font-semibold text-[#2A1512]"
                >
                  <span>
                    {g.name} ({g.member_ids.length} members)
                  </span>
                  {g.created_by === activeUser.id && (
                    <button
                      type="button"
                      onClick={() => removeGroup(g.id)}
                      aria-label={`Delete group ${g.name}`}
                      title={`Delete ${g.name}`}
                      className="rounded-full p-0.5 text-[#5E433D] hover:bg-[#FFFFFF] hover:text-[#C93638]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const targetGroup = selectedGroupId || groups[0]?.id;
                if (newBoardName.trim() && targetGroup) {
                  addBoard(targetGroup, newBoardName.trim(), "Shared event board");
                  setNewBoardName("");
                }
              }}
              className="mt-4 flex flex-wrap gap-2"
            >
              <label htmlFor="board-group-select" className="visually-hidden">
                Select group for new board
              </label>
              <select
                id="board-group-select"
                value={selectedGroupId || groups[0]?.id || ""}
                onChange={(e) => setSelectedGroupId(e.target.value)}
                className="rounded-full border border-[#D6C9B8] bg-[#FAF7F2] px-3 py-1.5 text-xs font-semibold text-[#2A1512]"
              >
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
              <label htmlFor="new-board-input" className="visually-hidden">
                New board name
              </label>
              <input
                id="new-board-input"
                type="text"
                value={newBoardName}
                onChange={(e) => setNewBoardName(e.target.value)}
                placeholder="Create a new shared board..."
                className="min-w-[180px] flex-1 rounded-full border border-[#D6C9B8] bg-[#FAF7F2] px-4 py-1.5 text-xs text-[#2A1512]"
              />
              <button
                type="submit"
                className="rounded-full bg-[#C93638] px-4 py-1.5 text-xs font-semibold text-[#FAF7F2]"
              >
                Create Board
              </button>
            </form>

            <div className="mt-5 space-y-4">
              {boards.map((board) => {
                const ownerId = board.created_by ?? groupMap.get(board.group_id)?.created_by;
                const isBoardOwner = ownerId === activeUser.id;
                return (
                <div
                  key={board.id}
                  className="rounded-2xl border border-[#E6DDD1] bg-[#FAF7F2] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-serif text-lg font-semibold text-[#2A1512]">{board.name}</h3>
                      <p className="text-xs text-[#5E433D]">{board.description}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <select
                        aria-label={`Select event to add to ${board.name}`}
                        value={boardPinEventId[board.id] ?? events[0]?.id ?? ""}
                        onChange={(e) =>
                          setBoardPinEventId((prev) => ({ ...prev, [board.id]: e.target.value }))
                        }
                        className="max-w-[180px] rounded-full border border-[#D6C9B8] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#2A1512]"
                      >
                        {events.slice(0, 15).map((ev) => (
                          <option key={ev.id} value={ev.id}>
                            {ev.title}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          const targetId = boardPinEventId[board.id] ?? events[0]?.id;
                          if (targetId) pinToBoard(board.id, targetId);
                        }}
                        className="rounded-full bg-[#C93638] px-3 py-1 text-xs font-semibold text-[#FAF7F2]"
                      >
                        Pin
                      </button>
                      {isBoardOwner && (
                        <button
                          type="button"
                          onClick={() => removeBoard(board.id)}
                          aria-label={`Delete board ${board.name}`}
                          title={`Delete ${board.name}`}
                          className="rounded-full border border-[#D6C9B8] bg-[#FFFFFF] p-1.5 text-[#5E433D] hover:border-[#C93638] hover:text-[#C93638]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    {board.items.map((item) => {
                      const ev = eventMap.get(item.event_id);
                      if (!ev) return null;
                      return (
                        <button
                          key={item.event_id}
                          type="button"
                          onClick={() => openEventModal(ev)}
                          className="rounded-xl border border-[#E6DDD1] bg-[#FFFFFF] p-3 text-left transition-colors hover:border-[#C93638]"
                        >
                          <p className="font-serif text-sm font-semibold text-[#2A1512]">{ev.title}</p>
                          <p className="mt-0.5 text-xs text-[#5E433D]">
                            {ev.location} · {ev.price_label}
                          </p>
                          {item.note && (
                            <p className="mt-1 text-xs italic text-[#5E433D]">&ldquo;{item.note}&rdquo;</p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Direct Messages */}
        <section className="editorial-panel flex flex-col p-6 sm:p-7 lg:col-span-5">
          <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold text-[#2A1512]">
            <MessageCircle className="h-5 w-5 text-[#C93638]" aria-hidden="true" />
            <span>{es ? "Mensajes Directos" : "Direct Messages"}</span>
          </h2>
          <p className="mt-1 text-xs text-[#5E433D]">
            {es
              ? "Mensajería en tiempo real con tarjetas de eventos compartidas."
              : "Supabase Realtime messaging with inline shared event cards."}
          </p>

          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Choose neighbor conversation">
            {otherNeighbors.map((peer) => {
              const active = activeChatPeerId === peer.id;
              return (
                <button
                  key={peer.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedFriendId(peer.id)}
                  className={`rounded-full border px-3.5 py-1 text-xs font-semibold ${
                    active
                      ? "border-[#C93638] bg-[#C93638] text-[#FAF7F2]"
                      : "border-[#D6C9B8] bg-[#FAF7F2] text-[#2A1512]"
                  }`}
                >
                  {peer.name}
                </button>
              );
            })}
          </div>

          <div
            ref={dmScrollRef}
            className="mt-4 flex-1 space-y-3 overflow-y-auto rounded-2xl border border-[#E6DDD1] bg-[#FAF7F2] p-4 max-h-[420px]"
          >
            {threadMessages.length === 0 ? (
              <p className="text-xs text-[#5E433D]">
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
                      className={`max-w-[88%] rounded-2xl border p-3 text-sm ${
                        isMine
                          ? "border-[#FFDE96] bg-[#FFDE96]/45"
                          : "border-[#E6DDD1] bg-[#FFFFFF]"
                      }`}
                    >
                      <p className="text-[#2A1512]">{msg.text}</p>
                      {sharedEv && (
                        <button
                          type="button"
                          onClick={() => openEventModal(sharedEv)}
                          className="mt-2.5 block w-full rounded-xl border border-[#E6DDD1] bg-[#FFFFFF] p-2.5 text-left hover:border-[#C93638]"
                        >
                          <p className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase text-[#C93638]">
                            <Calendar className="h-3 w-3" aria-hidden="true" />
                            <span>Shared Sunroom Pin</span>
                          </p>
                          <p className="mt-0.5 font-serif text-sm font-semibold text-[#2A1512]">
                            {sharedEv.title}
                          </p>
                          <p className="text-xs text-[#5E433D]">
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

          <form onSubmit={handleSendDM} className="mt-4 space-y-2.5">
            <div>
              <label htmlFor="dm-attach-event" className="visually-hidden">
                Attach an event card to message
              </label>
              <select
                id="dm-attach-event"
                value={sharedEventId}
                onChange={(e) => setSharedEventId(e.target.value)}
                className="w-full rounded-full border border-[#D6C9B8] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#2A1512]"
              >
                <option value="">Optional: Attach a local event card...</option>
                {events.slice(0, 20).map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.title} ({ev.county})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-2">
              <label htmlFor="dm-message-input" className="visually-hidden">
                Write a direct message
              </label>
              <input
                id="dm-message-input"
                type="text"
                value={dmText}
                onChange={(e) => setDmText(e.target.value)}
                placeholder="Write a message..."
                className="min-w-0 flex-1 rounded-full border border-[#D6C9B8] bg-[#FFFFFF] px-4 py-2 text-sm text-[#2A1512]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#C93638] px-4 py-2 text-sm font-semibold text-[#FAF7F2]"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Send</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
