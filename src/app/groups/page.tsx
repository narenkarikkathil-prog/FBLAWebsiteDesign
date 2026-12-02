"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarPlus,
  Lock,
  LogIn,
  Plus,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";
import { DEMO_ACCOUNTS } from "@/data/demo-seed";
import { UserAvatar } from "@/components/brand/UserAvatar";
import { EventMedia } from "@/components/pins/EventMedia";
import { EventChooserModal } from "@/components/pins/EventChooserModal";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatEventDate, formatEventTime } from "@/lib/time";

export default function GroupsPage() {
  const {
    events,
    activeUser,
    isAuthenticated,
    demoUsers,
    friendships,
    groups,
    boards,
    openEventModal,
    addGroup,
    removeGroup,
    addEventToGroup,
    removeEventFromGroup,
    refreshSocialState,
    locale,
  } = useSunroom();
  const es = locale === "es";

  useEffect(() => {
    void refreshSocialState();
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

  const acceptedFriends = useMemo(
    () =>
      otherNeighbors.filter((u) =>
        friendships.some(
          (f) =>
            f.status === "accepted" &&
            ((f.user_a === activeUser.id && f.user_b === u.id) ||
              (f.user_b === activeUser.id && f.user_a === u.id)),
        ),
      ),
    [otherNeighbors, friendships, activeUser.id],
  );

  const userMap = useMemo(() => new Map(demoUsers.map((u) => [u.id, u])), [demoUsers]);
  const eventMap = useMemo(() => new Map(events.map((e) => [e.id, e])), [events]);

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

  const [selectedGroupId, setSelectedGroupId] = useState<string>("");
  const [createOpen, setCreateOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupDesc, setNewGroupDesc] = useState("");
  const [groupInviteIds, setGroupInviteIds] = useState<string[]>([]);
  const [selectedEventToAdd, setSelectedEventToAdd] = useState<string>("");
  const [chooserOpen, setChooserOpen] = useState(false);
  const [pinNote, setPinNote] = useState("");

  const activeUserIds = useMemo(() => {
    const ids = new Set<string>([activeUser.id]);
    const demo = DEMO_ACCOUNTS.find(
      (a) => a.username.toLowerCase() === (activeUser.username ?? "").toLowerCase(),
    );
    if (demo) ids.add(demo.user.id);
    return ids;
  }, [activeUser.id, activeUser.username]);

  const myGroups = useMemo(
    () =>
      groups.filter(
        (g) =>
          activeUserIds.has(g.created_by) ||
          g.member_ids.some((id) => activeUserIds.has(id)),
      ),
    [groups, activeUserIds],
  );

  const activeGroup = useMemo(
    () => myGroups.find((g) => g.id === selectedGroupId) ?? myGroups[0] ?? null,
    [myGroups, selectedGroupId],
  );

  const chosenEvent = selectedEventToAdd ? eventMap.get(selectedEventToAdd) ?? null : null;

  function toggleInviteMember(userId: string) {
    setGroupInviteIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId],
    );
  }

  function handleCreateGroup(e: React.FormEvent) {
    e.preventDefault();
    if (!newGroupName.trim()) return;
    addGroup(
      newGroupName.trim(),
      newGroupDesc.trim() || "Shared Tampa Bay event group.",
      groupInviteIds,
    );
    setNewGroupName("");
    setNewGroupDesc("");
    setGroupInviteIds([]);
    setCreateOpen(false);
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF0EB] text-[#D1410C]">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="font-display mt-4 text-3xl font-extrabold tracking-[-0.02em] text-[#1E0A3C]">
          {es ? "Inicia sesión para ver tus Grupos" : "Sign in to open Event Groups"}
        </h1>
        <p className="mt-2 text-sm text-[#585163]">
          {es
            ? "Crea grupos con tus vecinos para reunir eventos y planear salidas juntos."
            : "Start shared event groups with neighbors to collect local outings and plan together."}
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

  const activeGroupItems = activeGroup ? (eventsByGroupId.get(activeGroup.id) ?? []) : [];
  const activeMembers = activeGroup
    ? activeGroup.member_ids.filter((id) => id === activeUser.id || userMap.has(id))
    : [];
  const isOwner = activeGroup ? activeUserIds.has(activeGroup.created_by) : false;
  const isMember = activeGroup
    ? activeGroup.member_ids.includes(activeUser.id) || isOwner
    : false;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-6 sm:py-9">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#EEEDF2] pb-5">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-[-0.02em] text-[#1E0A3C] sm:text-4xl">
            {es ? "Grupos de eventos" : "Event groups"}
          </h1>
          <p className="mt-1 text-sm text-[#585163]">
            {es
              ? "Reúne salidas con amigos, añade notas y arma planes en los 6 condados."
              : "Collect outings with friends, leave notes, and plan together across 6 counties."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen((p) => !p)}
          className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full bg-[#D1410C] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#B8380A]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{es ? "Nuevo grupo" : "New group"}</span>
        </button>
      </div>

      {/* Create Group Drawer/Panel */}
      {createOpen && (
        <form
          onSubmit={handleCreateGroup}
          className="rounded-2xl bg-[#FFF0EB]/65 p-5 shadow-[0_2px_10px_rgba(30,10,60,0.05)]"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-[#1E0A3C]">
              {es ? "Crear un grupo de eventos" : "Start a new event group"}
            </h2>
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              aria-label="Close"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#585163] hover:bg-[#FFFFFF]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="grp-name" className="block text-xs font-semibold text-[#1E0A3C]">
                {es ? "Nombre del grupo" : "Group name"}
              </label>
              <input
                id="grp-name"
                type="text"
                required
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                placeholder={es ? "Ej. Caminatas de sábado" : "e.g. Saturday Market Crew"}
                className="mt-1 h-10 w-full rounded-xl border border-[#D2D0D7] bg-[#FFFFFF] px-3.5 text-sm text-[#1E0A3C] focus:border-[#D1410C] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="grp-desc" className="block text-xs font-semibold text-[#1E0A3C]">
                {es ? "Descripción corta" : "Short description"}
              </label>
              <input
                id="grp-desc"
                type="text"
                value={newGroupDesc}
                onChange={(e) => setNewGroupDesc(e.target.value)}
                placeholder={es ? "De qué trata este grupo..." : "What is this group planning?"}
                className="mt-1 h-10 w-full rounded-xl border border-[#D2D0D7] bg-[#FFFFFF] px-3.5 text-sm text-[#1E0A3C] focus:border-[#D1410C] focus:outline-none"
              />
            </div>
          </div>

          {acceptedFriends.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-semibold text-[#1E0A3C]">
                {es ? "Invitar amigos:" : "Invite friends:"}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {acceptedFriends.map((friend) => {
                  const checked = groupInviteIds.includes(friend.id);
                  return (
                    <button
                      key={friend.id}
                      type="button"
                      onClick={() => toggleInviteMember(friend.id)}
                      aria-pressed={checked}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                        checked
                          ? "bg-[#1E0A3C] text-white"
                          : "bg-[#FFFFFF] text-[#3A3247] hover:bg-[#FFDE96]/50"
                      }`}
                    >
                      <UserAvatar
                        name={friend.name}
                        userId={friend.id}
                        username={friend.username}
                        avatarPreset={friend.avatar_preset}
                        avatarUrl={friend.avatar_url}
                        size="xs"
                      />
                      <span>{friend.name.split(" ")[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="min-h-[38px] cursor-pointer rounded-full bg-[#FFFFFF] px-4 text-xs font-semibold text-[#585163]"
            >
              {es ? "Cancelar" : "Cancel"}
            </button>
            <button
              type="submit"
              className="min-h-[38px] cursor-pointer rounded-full bg-[#D1410C] px-5 text-xs font-semibold text-white hover:bg-[#B8380A]"
            >
              {es ? "Crear grupo" : "Create group"}
            </button>
          </div>
        </form>
      )}

      {myGroups.length === 0 ? (
        <EmptyState
          title={es ? "Aún no tienes grupos de eventos" : "No event groups yet"}
          description={
            es
              ? "Crea un grupo para reunir eventos con tus amigos."
              : "Create your first group to collect local outings with friends."
          }
          actionLabel={es ? "Crear grupo" : "Create a group"}
          onAction={() => setCreateOpen(true)}
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[280px_1fr] lg:items-start">
          {/* Left Sidebar: Group Switcher */}
          <aside aria-label="Your event groups" className="space-y-2">
            {myGroups.map((grp) => {
              const active = activeGroup?.id === grp.id;
              const count = (eventsByGroupId.get(grp.id) ?? []).length;
              return (
                <button
                  key={grp.id}
                  type="button"
                  onClick={() => setSelectedGroupId(grp.id)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl p-3.5 text-left transition-colors ${
                    active
                      ? "bg-[#FFF0EB] text-[#1E0A3C] ring-1 ring-[#D1410C]/30"
                      : "bg-[#FFFFFF] text-[#3A3247] shadow-[0_2px_8px_rgba(30,10,60,0.04)] hover:bg-[#F8F7FA]"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="font-display truncate text-sm font-bold text-[#1E0A3C]">
                      {grp.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[#585163]">
                      {grp.member_ids.length} {grp.member_ids.length === 1 ? "member" : "members"}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      active ? "bg-[#D1410C] text-white" : "bg-[#F8F7FA] text-[#585163]"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </aside>

          {/* Main Workspace: Active Group Detail */}
          {activeGroup && (
            <section className="min-w-0 space-y-6 rounded-2xl bg-[#FFFFFF] p-5 shadow-[0_2px_14px_rgba(30,10,60,0.06)] sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EEEDF2] pb-5">
                <div className="min-w-0">
                  <h2 className="font-display text-2xl font-extrabold text-[#1E0A3C]">
                    {activeGroup.name}
                  </h2>
                  {activeGroup.description && (
                    <p className="mt-1 text-sm text-[#585163]">{activeGroup.description}</p>
                  )}

                  {/* Member Avatars */}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <div className="flex -space-x-2">
                      {activeMembers.map((id) => {
                        const m = id === activeUser.id ? activeUser : userMap.get(id);
                        if (!m) return null;
                        return (
                          <UserAvatar
                            key={id}
                            name={m.name}
                            userId={m.id}
                            username={m.username}
                            avatarPreset={m.avatar_preset}
                            avatarUrl={m.avatar_url}
                            size="sm"
                            className="ring-2 ring-white"
                          />
                        );
                      })}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#585163]">
                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                      {activeMembers.length} {activeMembers.length === 1 ? "member" : "members"}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setChooserOpen(true)}
                    className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full bg-[#FFF0EB] px-3.5 text-xs font-semibold text-[#D1410C] hover:bg-[#FFDE96]/55"
                  >
                    <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{es ? "Agregar evento" : "Add event"}</span>
                  </button>
                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => removeGroup(activeGroup.id)}
                      className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full bg-[#F8F7FA] px-3.5 text-xs font-semibold text-[#585163] hover:bg-[#FEF2F2] hover:text-[#C93638]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{es ? "Eliminar grupo" : "Delete group"}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Pin an Event Bar (uses EventChooserModal) */}
              <div className="rounded-2xl bg-[#F8F7FA] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#1E0A3C]">
                      {es ? "Agregar un evento al grupo" : "Pin an event to this group"}
                    </p>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setChooserOpen(true)}
                      className="inline-flex min-h-[40px] flex-1 cursor-pointer items-center justify-between gap-2 rounded-full bg-[#FFFFFF] px-4 text-left text-xs font-medium text-[#1E0A3C] ring-1 ring-[#EEEDF2] hover:ring-[#D1410C]"
                    >
                      <span className="truncate">
                        {chosenEvent
                          ? `${chosenEvent.title} (${chosenEvent.county})`
                          : es
                            ? "Elegir un evento..."
                            : "Choose an event..."}
                      </span>
                      <span className="shrink-0 font-semibold text-[#D1410C]">
                        {chosenEvent ? (es ? "Cambiar" : "Change") : (es ? "Buscar" : "Browse")}
                      </span>
                    </button>
                    <button
                      type="button"
                      disabled={!chosenEvent}
                      onClick={() => {
                        if (chosenEvent) {
                          addEventToGroup(activeGroup.id, chosenEvent.id, pinNote.trim() || undefined);
                          setPinNote("");
                          setSelectedEventToAdd("");
                        }
                      }}
                      className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#D1410C] px-4 text-xs font-semibold text-white hover:bg-[#B8380A] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{es ? "Agregar" : "Pin event"}</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    value={pinNote}
                    onChange={(e) => setPinNote(e.target.value)}
                    placeholder={es ? "Nota opcional (ej. Nos vemos a las 10)" : "Optional note for the group (e.g. Meet by the fountain)"}
                    className="mt-2 h-9 w-full rounded-full bg-[#FFFFFF] px-3.5 text-xs text-[#1E0A3C] placeholder:text-[#585163] focus:outline-none focus:ring-1 focus:ring-[#D1410C]"
                  />
                </div>

              {/* Pinned Events Uniform Grid */}
              {activeGroupItems.length === 0 ? (
                <EmptyState
                  variant="calendar"
                  title={es ? "Aún no hay eventos en este grupo" : "No events pinned here yet"}
                  description={
                    es
                      ? "Usa el buscador de arriba para fijar un evento local."
                      : "Use the picker above to pin a local Tampa Bay event for your group."
                  }
                />
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {activeGroupItems.map((item) => {
                    const ev = eventMap.get(item.event_id);
                    if (!ev) return null;
                    const addedBy = item.added_by === activeUser.id ? activeUser : userMap.get(item.added_by);
                    return (
                      <article
                        key={item.event_id}
                        className="editorial-card group flex h-full flex-col overflow-hidden bg-[#FFFFFF]"
                      >
                        <div className="relative w-full">
                          <button
                            type="button"
                            onClick={() => openEventModal(ev)}
                            className="block w-full cursor-pointer text-left"
                          >
                            <EventMedia
                              title={ev.title}
                              imageUrl={ev.image_url}
                              imageCredit={ev.image_credit}
                              primaryCategory={ev.category[0]}
                              heightClass="aspect-[2/1]"
                              roundedClass="rounded-t-2xl"
                            />
                            <div
                              className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#1E0A3C]/85 via-[#1E0A3C]/30 to-transparent"
                              aria-hidden="true"
                            />
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 pr-10">
                              <h3 className="font-display line-clamp-2 text-sm font-bold leading-snug text-white">
                                {ev.title}
                              </h3>
                            </div>
                          </button>

                          {isMember && (
                            <button
                              type="button"
                              onClick={() => removeEventFromGroup(activeGroup.id, ev.id)}
                              aria-label={`Remove ${ev.title} from ${activeGroup.name}`}
                              className="absolute right-2.5 top-2.5 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#FFFFFF]/90 text-[#3A3247] shadow-xs hover:bg-[#FEF2F2] hover:text-[#C93638]"
                            >
                              <X className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>

                        <div className="flex flex-1 flex-col justify-between gap-2 p-3.5">
                          <div>
                            <p className="line-clamp-2 text-xs font-medium text-[#3A3247]">
                              {ev.org} · {ev.county}
                            </p>
                            {item.note && (
                              <p className="mt-1.5 rounded-xl bg-[#FFF0EB]/70 px-2.5 py-1.5 text-xs text-[#1E0A3C]">
                                &ldquo;{item.note}&rdquo;
                              </p>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 text-[11px] font-semibold">
                            <span className="rounded-full bg-[#FFF0EB] px-2.5 py-0.5 text-[#D1410C]">
                              {formatEventDate(ev.start_time, locale)} · {formatEventTime(ev.start_time, locale)}
                            </span>
                            {addedBy && (
                              <span className="text-[#585163]">
                                by {addedBy.name.split(" ")[0]}
                              </span>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>
      )}
      <EventChooserModal
        open={chooserOpen}
        onClose={() => setChooserOpen(false)}
        onSelect={(ev) => {
          setSelectedEventToAdd(ev.id);
          if (activeGroup) {
            addEventToGroup(activeGroup.id, ev.id, pinNote.trim() || undefined);
            setPinNote("");
          }
        }}
        title={es ? "Elegir evento para el grupo" : "Choose an event to pin"}
      />
    </div>
  );
}
