"use client";

import React, { useMemo, useState } from "react";
import { Bookmark, CalendarDays, CalendarPlus, ExternalLink, LayoutGrid, List, Lock, Printer, Star } from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";
import { filterGroupsForUser } from "@/lib/data-client";
import type { CommunityEvent, EventVisibility } from "@/types/sunroom";
import { EventMedia } from "@/components/pins/EventMedia";
import { MyStuffCalendar } from "@/components/my-stuff/MyStuffCalendar";
import { LiveCalendarSyncMenu } from "@/components/my-stuff/LiveCalendarSyncMenu";
import { trackMetric } from "@/lib/analytics";
import { downloadEventsIcs } from "@/lib/ics-export";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  formatEventDate,
  formatEventDateLong,
  formatEventTime,
  getEventDateKey,
  TAMPA_BAY_TIMEZONE,
} from "@/lib/time";

type StuffTab = "signed_up" | "starred" | "bookmarked";

export default function MyStuffPage() {
  const {
    events,
    activeUser,
    isAuthenticated,
    userEvents,
    groups,
    openEventModal,
    toggleStar,
    toggleBookmark,
    setSignedUp,
    setVisibility,
    locale,
    t,
  } = useSunroom();
  const es = locale === "es";

  const myGroups = useMemo(
    () => filterGroupsForUser(groups, activeUser),
    [groups, activeUser],
  );

  const [tab, setTab] = useState<StuffTab>("signed_up");
  const [viewMode, setViewMode] = useState<"default" | "calendar">("default");
  const [confirmPromptId, setConfirmPromptId] = useState<string | null>(null);

  const userStateByEvent = useMemo(() => {
    const map = new Map<string, (typeof userEvents)[number]>();
    for (const ue of userEvents) {
      if (ue.user_id === activeUser.id) map.set(ue.event_id, ue);
    }
    return map;
  }, [userEvents, activeUser.id]);

  const counts = useMemo(() => {
    let signed_up = 0;
    let starred = 0;
    let bookmarked = 0;
    userStateByEvent.forEach((ue) => {
      if (ue.signed_up) signed_up++;
      if (ue.starred) starred++;
      if (ue.bookmarked) bookmarked++;
    });
    return { signed_up, starred, bookmarked };
  }, [userStateByEvent]);

  const visibleList = useMemo(() => {
    return events
      .filter((ev) => {
        const st = userStateByEvent.get(ev.id);
        if (!st) return false;
        if (tab === "signed_up") return st.signed_up;
        if (tab === "starred") return st.starred;
        return st.bookmarked;
      })
      .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime());
  }, [events, userStateByEvent, tab]);

  const exportableEvents = useMemo(() => {
    if (visibleList.length > 0) return visibleList;
    return events.filter((ev) => {
      const st = userStateByEvent.get(ev.id);
      return Boolean(st && (st.signed_up || st.starred || st.bookmarked));
    });
  }, [events, userStateByEvent, visibleList]);

  const agendaGroups = useMemo(() => {
    const map = new Map<string, { label: string; monthShort: string; dayNum: string; items: CommunityEvent[] }>();
    for (const ev of visibleList) {
      const key = getEventDateKey(ev.start_time);
      const existing = map.get(key);
      if (existing) {
        existing.items.push(ev);
      } else {
        const d = new Date(ev.start_time);
        const monthShort = d
          .toLocaleDateString(es ? "es-US" : "en-US", {
            timeZone: TAMPA_BAY_TIMEZONE,
            month: "short",
          })
          .toUpperCase();
        const dayNum = d.toLocaleDateString(es ? "es-US" : "en-US", {
          timeZone: TAMPA_BAY_TIMEZONE,
          day: "numeric",
        });
        map.set(key, {
          label: formatEventDateLong(ev.start_time, locale),
          monthShort,
          dayNum,
          items: [ev],
        });
      }
    }
    return Array.from(map.entries());
  }, [visibleList, locale, es]);

  const summaryParts: string[] = [];
  if (counts.signed_up > 0) summaryParts.push(`${counts.signed_up} ${es ? "inscritos" : "signed up"}`);
  summaryParts.push(`${counts.starred} ${es ? "destacados" : "starred"}`);
  summaryParts.push(`${counts.bookmarked} ${es ? "guardados" : "bookmarked"}`);

  return (
    <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-9">
      {/* Integrated Header + Tabs */}
      <div className="flex flex-col gap-5 border-b border-[#EEEDF2] pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="font-display text-3xl font-extrabold tracking-[-0.02em] text-[#1E0A3C]">
              {t("myStuffTitle")}
            </h1>
            <span className="text-sm font-medium text-[#585163]">
              {summaryParts.join(", ")}
            </span>
          </div>

          <div
            role="tablist"
            aria-label="My saved event collections"
            onKeyDown={(e) => {
              const order: StuffTab[] = ["signed_up", "starred", "bookmarked"];
              const idx = order.indexOf(tab);
              let nextTab: StuffTab | null = null;
              if (e.key === "ArrowRight") nextTab = order[(idx + 1) % order.length];
              if (e.key === "ArrowLeft") nextTab = order[(idx - 1 + order.length) % order.length];
              if (nextTab) {
                setTab(nextTab);
                document.getElementById(`tab-${nextTab}`)?.focus();
              }
            }}
            className="no-print mt-4 flex flex-wrap items-center gap-2"
          >
            {(
              [
                { key: "signed_up", label: es ? "Inscritos" : "Signed up", count: counts.signed_up },
                { key: "starred", label: es ? "Destacados" : "Starred", count: counts.starred },
                { key: "bookmarked", label: es ? "Guardados" : "Bookmarked", count: counts.bookmarked },
              ] as const
            ).map(({ key, label, count }) => {
              const active = tab === key;
              return (
                <button
                  key={key}
                  id={`tab-${key}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls="my-stuff-tabpanel"
                  onClick={() => setTab(key)}
                  className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-[#1E0A3C] text-white"
                      : "bg-[#F8F7FA] text-[#3A3247] hover:bg-[#FFF0EB] hover:text-[#D1410C]"
                  }`}
                >
                  <span>{label}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      active ? "bg-white/20 text-white" : "bg-[#FFFFFF] text-[#585163]"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="no-print flex shrink-0 flex-wrap items-center gap-2.5">
          {/* Minimalist sliding icon view switcher */}
          <div
            role="radiogroup"
            aria-label={es ? "Cambiar vista" : "Switch view"}
            className="relative inline-grid h-10 grid-cols-2 items-center rounded-full border border-[#EEEDF2] bg-[#F8F7FA] p-1"
          >
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-[#FFFFFF] shadow-xs transition-transform duration-200 ease-out ${
                viewMode === "calendar" ? "translate-x-full" : "translate-x-0"
              }`}
            />
            <button
              type="button"
              role="radio"
              aria-checked={viewMode === "default"}
              aria-label={
                tab === "signed_up"
                  ? es
                    ? "Vista de agenda"
                    : "Agenda view"
                  : es
                    ? "Vista de cuadrícula"
                    : "Grid view"
              }
              title={
                tab === "signed_up"
                  ? es
                    ? "Vista de agenda"
                    : "Agenda view"
                  : es
                    ? "Vista de cuadrícula"
                    : "Grid view"
              }
              onClick={() => setViewMode("default")}
              className={`relative z-10 inline-flex h-8 w-9 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E0A3C] ${
                viewMode === "default" ? "text-[#1E0A3C]" : "text-[#585163] hover:text-[#1E0A3C]"
              }`}
            >
              {tab === "signed_up" ? (
                <List className="h-4 w-4" aria-hidden="true" />
              ) : (
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={viewMode === "calendar"}
              aria-label={es ? "Vista de calendario" : "Calendar view"}
              title={es ? "Vista de calendario" : "Calendar view"}
              onClick={() => setViewMode("calendar")}
              className={`relative z-10 inline-flex h-8 w-9 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E0A3C] ${
                viewMode === "calendar" ? "text-[#1E0A3C]" : "text-[#585163] hover:text-[#1E0A3C]"
              }`}
            >
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <LiveCalendarSyncMenu
            userId={activeUser.id}
            tab={tab}
            isAuthenticated={isAuthenticated}
            locale={locale}
          />
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[#EEEDF2] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#3A3247] transition-colors hover:bg-[#F8F7FA] hover:text-[#1E0A3C]"
          >
            <Printer className="h-4 w-4 text-[#585163]" aria-hidden="true" />
            <span>{t("printGuide")}</span>
          </button>
          <button
            type="button"
            disabled={exportableEvents.length === 0}
            title={
              exportableEvents.length === 0
                ? es
                  ? "Guarda o inscríbete en un evento primero para exportar"
                  : "Save or sign up for an event first to export your calendar"
                : undefined
            }
            onClick={() => downloadEventsIcs(exportableEvents)}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full bg-[#D1410C] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#B8380A] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            <span>{t("exportIcs")}</span>
          </button>
        </div>
      </div>

      <div id="my-stuff-tabpanel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-7">
        {visibleList.length === 0 ? (
          <EmptyState
            variant="calendar"
            title={
              tab === "signed_up"
                ? es
                  ? "Tu agenda está abierta"
                  : "Nothing on your calendar yet"
                : tab === "starred"
                  ? es
                    ? "Aún no tienes eventos destacados"
                    : "No starred pins yet"
                  : es
                    ? "Aún no tienes marcadores"
                    : "No bookmarked pins yet"
            }
            description={
              es
                ? "Explora los eventos cercanos en Tampa Bay para guardar favoritos o confirmar asistencia."
                : "Browse nearby gatherings around Tampa Bay and save the ones that catch your eye."
            }
            actionLabel={es ? "Explorar eventos" : "Browse events"}
            actionHref="/"
          />
        ) : viewMode === "calendar" ? (
          <MyStuffCalendar
            events={visibleList}
            tab={tab}
            locale={locale}
            userStateByEvent={userStateByEvent}
            onOpenEvent={openEventModal}
            onToggleStar={toggleStar}
            onToggleBookmark={toggleBookmark}
            onSetSignedUp={setSignedUp}
          />
        ) : tab === "signed_up" ? (
          /* Upcoming Agenda View with Calendar Date Blocks */
          <div className="space-y-6">
            {agendaGroups.map(([dateKey, group]) => (
              <section key={dateKey} aria-label={group.label} className="grid gap-4 md:grid-cols-[84px_1fr]">
                <div className="flex items-center gap-3 md:flex-col md:items-center md:justify-start md:pt-1">
                  <div className="flex h-16 w-16 flex-col items-center justify-center rounded-2xl bg-[#FFF0EB] text-[#D1410C]">
                    <span className="text-[11px] font-bold tracking-wider">{group.monthShort}</span>
                    <span className="font-display text-2xl font-extrabold leading-none text-[#1E0A3C]">
                      {group.dayNum}
                    </span>
                  </div>
                  <span className="text-sm font-semibold text-[#585163] md:hidden">{group.label}</span>
                </div>

                <div className="space-y-3">
                  <h2 className="hidden font-display text-sm font-bold text-[#585163] md:block">
                    {group.label}
                  </h2>
                  {group.items.map((ev) => {
                    const st = userStateByEvent.get(ev.id)!;
                    const timeSticker = formatEventTime(ev.start_time, locale);
                    return (
                      <article
                        key={ev.id}
                        className="editorial-card flex flex-col justify-between gap-4 bg-[#FFFFFF] p-4 sm:flex-row sm:items-center"
                      >
                        <button
                          type="button"
                          onClick={() => openEventModal(ev)}
                          className="flex min-w-0 flex-1 cursor-pointer items-center gap-4 text-left"
                        >
                          <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl">
                            <EventMedia
                              title={ev.title}
                              imageUrl={ev.image_url}
                              imageCredit={ev.image_credit}
                              primaryCategory={ev.category[0]}
                              heightClass="h-20"
                              roundedClass="rounded-xl"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#D1410C]">
                              {timeSticker} · {ev.price_label}
                            </p>
                            <h3 className="font-display mt-0.5 line-clamp-2 text-base font-bold text-[#1E0A3C] hover:text-[#D1410C]">
                              {ev.title}
                            </h3>
                            <p className="mt-0.5 line-clamp-1 text-xs text-[#585163]">
                              {ev.org} · {ev.location} ({ev.county})
                            </p>
                          </div>
                        </button>

                        <div className="no-print flex flex-wrap items-center gap-2 sm:shrink-0">
                          <a
                            href={ev.signup_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => trackMetric("signup_click")}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-[#FFF0EB] px-3 text-xs font-semibold text-[#D1410C] hover:bg-[#FFDE96]/50"
                          >
                            <span>{es ? "Registro" : "Event page"}</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                          <button
                            type="button"
                            onClick={() => setSignedUp(ev.id, false)}
                            className="min-h-[36px] cursor-pointer rounded-full bg-[#0F766E] px-3.5 text-xs font-semibold text-white hover:opacity-90"
                          >
                            {es ? "Asistiré" : "Going"}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        ) : (
          /* Uniform Pin Grid for Starred & Bookmarked */
          <div className="uniform-grid">
            {visibleList.map((ev) => {
              const st = userStateByEvent.get(ev.id)!;
              const dateSticker = formatEventDate(ev.start_time, locale);
              const timeSticker = formatEventTime(ev.start_time, locale);

              return (
                <article
                  key={ev.id}
                  className="editorial-card group flex h-full flex-col justify-between overflow-hidden bg-[#FFFFFF] text-[#3A3247]"
                >
                  <div>
                    <div className="relative w-full">
                      <button
                        type="button"
                        onClick={() => openEventModal(ev)}
                        className="block w-full cursor-pointer text-left"
                        aria-label={`View details for ${ev.title}`}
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
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3.5 pr-24">
                          <h2 className="font-display line-clamp-2 text-[16px] font-bold leading-snug text-white">
                            {ev.title}
                          </h2>
                        </div>
                      </button>

                      <div className="no-print absolute bottom-2.5 right-2.5 flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleStar(ev.id)}
                          aria-pressed={st.starred}
                          aria-label={st.starred ? `Unstar ${ev.title}` : `Star ${ev.title}`}
                          className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full shadow-[0_2px_8px_rgba(30,10,60,0.22)] transition-transform hover:scale-105 ${
                            st.starred
                              ? "bg-[#D1410C] text-white"
                              : "bg-[#FFFFFF]/95 text-[#3A3247] hover:text-[#D1410C]"
                          }`}
                        >
                          <Star className="h-4 w-4" fill={st.starred ? "currentColor" : "none"} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleBookmark(ev.id)}
                          aria-pressed={st.bookmarked}
                          aria-label={st.bookmarked ? `Remove bookmark for ${ev.title}` : `Bookmark ${ev.title}`}
                          className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full shadow-[0_2px_8px_rgba(30,10,60,0.22)] transition-transform hover:scale-105 ${
                            st.bookmarked
                              ? "bg-[#1E0A3C] text-white"
                              : "bg-[#FFFFFF]/95 text-[#3A3247] hover:text-[#1E0A3C]"
                          }`}
                        >
                          <Bookmark className="h-4 w-4" fill={st.bookmarked ? "currentColor" : "none"} aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openEventModal(ev)}
                      className="block w-full cursor-pointer p-3.5 text-left"
                    >
                      <p className="line-clamp-2 text-[13px] font-medium text-[#3A3247]">
                        {ev.org} · {ev.county}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                        <span className="rounded-full bg-[#FFF0EB] px-2.5 py-1 text-[#D1410C]">
                          {dateSticker} · {timeSticker}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-1 ${
                            ev.price === 0
                              ? "bg-[#F6FFEA] text-[#0F766E]"
                              : "bg-[#F8F7FA] text-[#3A3247]"
                          }`}
                        >
                          {ev.price_label}
                        </span>
                      </div>
                    </button>
                  </div>

                  <div className="no-print space-y-2 border-t border-[#EEEDF2] px-3.5 py-3">
                    {isAuthenticated && (
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor={`vis-${ev.id}`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#585163]"
                        >
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{es ? "Visibilidad" : "Visibility"}</span>
                        </label>
                        <select
                          id={`vis-${ev.id}`}
                          value={
                            st.visibility === "group" && st.group_id
                              ? `group:${st.group_id}`
                              : st.visibility
                          }
                          onChange={(e) => {
                            const val = e.target.value;
                            if (val.startsWith("group:")) {
                              setVisibility(ev.id, "group", val.slice("group:".length));
                            } else {
                              setVisibility(ev.id, val as EventVisibility, null);
                            }
                          }}
                          className="h-8 cursor-pointer rounded-full border border-[#EEEDF2] bg-[#F8F7FA] px-2.5 text-xs font-semibold text-[#1E0A3C]"
                        >
                          <option value="private">Private</option>
                          <option value="friends">Friends</option>
                          {myGroups.length > 0 && (
                            <optgroup label="Share to Board">
                              {myGroups.map((g) => (
                                <option key={g.id} value={`group:${g.id}`}>
                                  {g.name}
                                </option>
                              ))}
                            </optgroup>
                          )}
                        </select>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <a
                        href={ev.signup_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => {
                          trackMetric("signup_click");
                          setConfirmPromptId(ev.id);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#D1410C] hover:underline"
                      >
                        <span>{es ? "Registro" : "Sign up"}</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>

                      {st.signed_up ? (
                        <button
                          type="button"
                          onClick={() => setSignedUp(ev.id, false)}
                          className="cursor-pointer rounded-full bg-[#0F766E] px-3 py-1 text-xs font-semibold text-white hover:opacity-90"
                        >
                          {es ? "Asistiré" : "Going"}
                        </button>
                      ) : confirmPromptId === ev.id ? (
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-medium text-[#3A3247]">Going?</span>
                          <button
                            type="button"
                            onClick={() => {
                              setSignedUp(ev.id, true);
                              setConfirmPromptId(null);
                            }}
                            className="cursor-pointer rounded-full bg-[#D1410C] px-2.5 py-1 text-xs font-semibold text-white"
                          >
                            Yes
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSignedUp(ev.id, true)}
                          className="cursor-pointer rounded-full bg-[#FFF0EB] px-3 py-1 text-xs font-semibold text-[#D1410C] hover:bg-[#FFDE96]/50"
                        >
                          {es ? "Me apunto" : "I'm going"}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
