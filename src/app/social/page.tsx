"use client";

import React, { useMemo, useState } from "react";
import { Calendar, MessageCircle, Plus, Send, UserCheck, Users } from "lucide-react";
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
    openEventModal,
    addFriend,
    addGroup,
    addBoard,
    pinToBoard,
    sendDirectMessage,
  } = useSunroom();

  const otherNeighbors = useMemo(
    () => demoUsers.filter((u) => u.id !== activeUser.id),
    [demoUsers, activeUser.id],
  );

  const [selectedFriendId, setSelectedFriendId] = useState<string>(otherNeighbors[0]?.id ?? "");
  const [dmText, setDmText] = useState("");
  const [sharedEventId, setSharedEventId] = useState("");
  const [newGroupName, setNewGroupName] = useState("");
  const [selectedGroupId, setSelectedGroupId] = useState<string>(groups[0]?.id ?? "");
  const [newBoardName, setNewBoardName] = useState("");
  const [boardPinEventId, setBoardPinEventId] = useState<Record<string, string>>({});

  const activeChatPeerId = otherNeighbors.some((u) => u.id === selectedFriendId)
    ? selectedFriendId
    : (otherNeighbors[0]?.id ?? "");

  const eventMap = useMemo(() => new Map(events.map((e) => [e.id, e])), [events]);
  const userMap = useMemo(() => new Map(demoUsers.map((u) => [u.id, u])), [demoUsers]);

  // Strictly privacy-filtered friend activity (never leaks private saves)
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

  const isConnected = (peerId: string) =>
    friendships.some(
      (f) =>
        f.status === "accepted" &&
        ((f.user_a === activeUser.id && f.user_b === peerId) ||
          (f.user_b === activeUser.id && f.user_a === peerId)),
    );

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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-8 rounded-[26px] border-2 border-[#2A1512] bg-[#FFFDF5] p-6 shadow-[6px_6px_0px_#2A1512] sm:p-8">
        <p className="text-xs font-bold uppercase tracking-wider text-[#C93638]">
          Friends, Shared Boards &amp; Realtime DMs
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-[#2A1512] sm:text-4xl">
          Community Circles
        </h1>
        <p className="mt-2 max-w-2xl text-sm font-medium text-[#4D2C26]">
          Coordinate weekend volunteering, church picnics, and senior socials together. Only saves marked <strong>Friends</strong> or <strong>Group</strong> ever appear here—private saves stay hidden.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Column: Friends + Shared Group Boards (7 cols) */}
        <div className="space-y-8 lg:col-span-7">
          {/* Friends & Visible Activity */}
          <section className="rounded-[24px] border-2 border-[#2A1512] bg-[#FFDE96] p-6 shadow-[5px_5px_0px_#2A1512]">
            <h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-[#2A1512]">
              <Users className="h-5 w-5 text-[#C93638]" aria-hidden="true" />
              <span>Neighbors &amp; Friends</span>
            </h2>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {otherNeighbors.map((neighbor) => {
                const connected = isConnected(neighbor.id);
                return (
                  <div
                    key={neighbor.id}
                    className="flex items-center justify-between gap-2 rounded-2xl border-2 border-[#2A1512] bg-[#FFFDF5] p-3.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#2A1512] text-sm font-bold text-[#2A1512]"
                        style={{ backgroundColor: neighbor.avatar_color }}
                        aria-hidden="true"
                      >
                        {neighbor.name[0]}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-[#2A1512]">{neighbor.name}</p>
                        <p className="text-xs text-[#4D2C26]">
                          {neighbor.interests.slice(0, 2).join(", ")}
                        </p>
                      </div>
                    </div>

                    {connected ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#2A1512] bg-[#62C4DA] px-2.5 py-0.5 text-xs font-bold text-[#2A1512]">
                        <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Friend</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => addFriend(neighbor.id)}
                        className="rounded-full border-2 border-[#2A1512] bg-[#FA855A] px-3 py-1 text-xs font-bold text-[#2A1512]"
                      >
                        Add Friend
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <h3 className="mt-6 font-serif text-lg font-bold text-[#2A1512]">
              What Friends Shared With You
            </h3>
            {visibleFriendActivity.length === 0 ? (
              <p className="mt-2 rounded-xl border border-[#2A1512] bg-[#FFFDF5] p-3 text-xs font-medium text-[#4D2C26]">
                No friend-visible pins yet. Try switching visibility to Friends on any event!
              </p>
            ) : (
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {visibleFriendActivity.map((ue) => {
                  const ev = eventMap.get(ue.event_id);
                  const who = userMap.get(ue.user_id);
                  if (!ev || !who) return null;
                  return (
                    <button
                      key={`${ue.user_id}-${ue.event_id}`}
                      type="button"
                      onClick={() => openEventModal(ev)}
                      className="rounded-2xl border-2 border-[#2A1512] bg-[#FFFDF5] p-3 text-left hover:bg-[#F6FFEA]"
                    >
                      <p className="text-xs font-bold text-[#C93638]">
                        {who.name} · {ue.signed_up ? "Signed Up" : ue.starred ? "Starred" : "Bookmarked"}
                      </p>
                      <p className="mt-0.5 font-serif text-sm font-bold text-[#2A1512]">{ev.title}</p>
                      <p className="text-xs text-[#4D2C26]">{ev.location}</p>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Groups & Shared Boards */}
          <section className="rounded-[24px] border-2 border-[#2A1512] bg-[#62C4DA] p-6 shadow-[5px_5px_0px_#2A1512]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-2xl font-bold text-[#2A1512]">
                Shared Group Boards
              </h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (newGroupName.trim()) {
                    addGroup(newGroupName.trim(), "Local Pasco & Hillsborough event crew.");
                    setNewGroupName("");
                  }
                }}
                className="flex gap-2"
              >
                <label htmlFor="new-group-input" className="visually-hidden">
                  New group name
                </label>
                <input
                  id="new-group-input"
                  type="text"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  placeholder="New group name..."
                  className="rounded-full border-2 border-[#2A1512] bg-[#FFFDF5] px-3 py-1 text-xs font-medium text-[#2A1512]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-full border-2 border-[#2A1512] bg-[#FFDE96] px-3 py-1 text-xs font-bold text-[#2A1512]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Group</span>
                </button>
              </form>
            </div>

            {/* Groups Summary */}
            <div className="mt-3 flex flex-wrap gap-2">
              {groups.map((g) => (
                <span
                  key={g.id}
                  className="rounded-full border-2 border-[#2A1512] bg-[#FFFDF5] px-3 py-1 text-xs font-bold text-[#2A1512]"
                >
                  {g.name} ({g.member_ids.length} members)
                </span>
              ))}
            </div>

            {/* Create Board */}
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
                className="rounded-full border-2 border-[#2A1512] bg-[#FFFDF5] px-3 py-1.5 text-xs font-bold text-[#2A1512]"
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
                placeholder="Create a new shared board (e.g., Sunday Volunteering)..."
                className="min-w-[200px] flex-1 rounded-full border-2 border-[#2A1512] bg-[#FFFDF5] px-4 py-1.5 text-xs font-medium text-[#2A1512]"
              />
              <button
                type="submit"
                className="rounded-full border-2 border-[#2A1512] bg-[#C93638] px-4 py-1.5 text-xs font-bold text-[#F6FFEA]"
              >
                Create Board
              </button>
            </form>

            {/* Boards List */}
            <div className="mt-5 space-y-4">
              {boards.map((board) => (
                <div
                  key={board.id}
                  className="rounded-2xl border-2 border-[#2A1512] bg-[#FFFDF5] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-serif text-lg font-bold text-[#C93638]">{board.name}</h3>
                      <p className="text-xs text-[#4D2C26]">{board.description}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <select
                        aria-label={`Select event to add to ${board.name}`}
                        value={boardPinEventId[board.id] ?? events[0]?.id ?? ""}
                        onChange={(e) =>
                          setBoardPinEventId((prev) => ({ ...prev, [board.id]: e.target.value }))
                        }
                        className="max-w-[180px] rounded-full border border-[#2A1512] bg-[#F6FFEA] px-2.5 py-1 text-xs font-semibold text-[#2A1512]"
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
                        className="rounded-full border-2 border-[#2A1512] bg-[#FA855A] px-3 py-1 text-xs font-bold text-[#2A1512]"
                      >
                        Pin
                      </button>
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
                          className="rounded-xl border-2 border-[#2A1512] bg-[#FFDE96] p-3 text-left hover:bg-[#FA855A]/60"
                        >
                          <p className="font-serif text-sm font-bold text-[#2A1512]">{ev.title}</p>
                          <p className="mt-0.5 text-xs font-semibold text-[#4D2C26]">
                            {ev.location} · {ev.price_label}
                          </p>
                          {item.note && (
                            <p className="mt-1 text-xs italic text-[#2A1512]">&ldquo;{item.note}&rdquo;</p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Direct Messages with Inline Shared Event Cards (5 cols) */}
        <section className="flex flex-col rounded-[24px] border-2 border-[#2A1512] bg-[#FFFDF5] p-6 shadow-[5px_5px_0px_#2A1512] lg:col-span-5">
          <h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-[#C93638]">
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            <span>Direct Messages</span>
          </h2>
          <p className="mt-1 text-xs font-medium text-[#4D2C26]">
            Powered by Supabase Realtime (with local demo fallback). Attach any community pin directly inside a message!
          </p>

          {/* Thread Switcher */}
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Choose neighbor conversation">
            {otherNeighbors.map((peer) => {
              const active = activeChatPeerId === peer.id;
              return (
                <button
                  key={peer.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedFriendId(peer.id)}
                  className={`rounded-full border-2 border-[#2A1512] px-3.5 py-1 text-xs font-bold ${
                    active ? "bg-[#C93638] text-[#F6FFEA]" : "bg-[#FFDE96] text-[#2A1512]"
                  }`}
                >
                  {peer.name}
                </button>
              );
            })}
          </div>

          {/* Message Feed */}
          <div className="mt-4 flex-1 space-y-3 overflow-y-auto rounded-2xl border-2 border-[#2A1512] bg-[#F6FFEA] p-4 max-h-[420px]">
            {threadMessages.length === 0 ? (
              <p className="text-xs font-medium text-[#4D2C26]">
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
                      className={`max-w-[88%] rounded-2xl border-2 border-[#2A1512] p-3 text-sm ${
                        isMine ? "bg-[#FFDE96]" : "bg-[#FFFDF5]"
                      }`}
                    >
                      <p className="font-medium text-[#2A1512]">{msg.text}</p>
                      {sharedEv && (
                        <button
                          type="button"
                          onClick={() => openEventModal(sharedEv)}
                          className="mt-2.5 block w-full rounded-xl border-2 border-[#2A1512] bg-[#62C4DA] p-2.5 text-left hover:bg-[#77cfe3]"
                        >
                          <p className="inline-flex items-center gap-1 text-[11px] font-bold uppercase text-[#2A1512]">
                            <Calendar className="h-3 w-3" aria-hidden="true" />
                            <span>Shared Sunroom Pin</span>
                          </p>
                          <p className="mt-0.5 font-serif text-sm font-bold text-[#2A1512]">
                            {sharedEv.title}
                          </p>
                          <p className="text-xs text-[#2A1512]">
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

          {/* Send DM Form */}
          <form onSubmit={handleSendDM} className="mt-4 space-y-2.5">
            <div>
              <label htmlFor="dm-attach-event" className="visually-hidden">
                Attach an event card to message
              </label>
              <select
                id="dm-attach-event"
                value={sharedEventId}
                onChange={(e) => setSharedEventId(e.target.value)}
                className="w-full rounded-full border-2 border-[#2A1512] bg-[#F6FFEA] px-3 py-1.5 text-xs font-semibold text-[#2A1512]"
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
                className="min-w-0 flex-1 rounded-full border-2 border-[#2A1512] bg-[#FFFDF5] px-4 py-2 text-sm text-[#2A1512]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#2A1512] bg-[#C93638] px-4 py-2 text-sm font-bold text-[#F6FFEA] shadow-[2px_2px_0px_#2A1512]"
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
