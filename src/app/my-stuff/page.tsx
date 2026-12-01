"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, CalendarPlus, ExternalLink, Lock, Printer, Star } from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";
import type { EventVisibility } from "@/types/sunroom";
import { EventMedia } from "@/components/pins/EventMedia";
import { trackMetric } from "@/lib/analytics";
import { downloadEventsIcs } from "@/lib/ics-export";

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

  const [tab, setTab] = useState<StuffTab>("signed_up");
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
    return events.filter((ev) => {
      const st = userStateByEvent.get(ev.id);
      if (!st) return false;
      if (tab === "signed_up") return st.signed_up;
      if (tab === "starred") return st.starred;
      return st.bookmarked;
    });
  }, [events, userStateByEvent, tab]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Unboxed Clean Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#D1410C]">
            {isAuthenticated ? `${activeUser.name}'s Saved Collection` : "Guest Saved Collection"}
          </p>
          <h1 className="font-display mt-1 text-3xl font-extrabold tracking-[-0.02em] text-[#1E0A3C] sm:text-4xl">
            {t("myStuffTitle")}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#585163]">
            {t("myStuffSubtitle")}
          </p>
        </div>

        <div className="no-print flex shrink-0 flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#1E0A3C] transition-colors hover:bg-[#F8F7FA]"
          >
            <Printer className="h-4 w-4 text-[#585163]" aria-hidden="true" />
            <span>{t("printGuide")}</span>
          </button>
          <button
            type="button"
            disabled={visibleList.length === 0}
            onClick={() => downloadEventsIcs(visibleList)}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-[#D1410C] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#B8380A] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            <span>{t("exportIcs")}</span>
          </button>
        </div>
      </div>

      {/* Horizontal Underline Tabs */}
      <div className="no-print mt-6 border-b border-[#EEEDF2]">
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
          className="-mb-px flex items-center gap-7 overflow-x-auto"
        >
          {(
            [
              { key: "signed_up", label: es ? "Inscritos" : "Signed Up", count: counts.signed_up },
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
                className={`inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap border-b-2 pb-3 text-sm transition-colors ${
                  active
                    ? "border-[#D1410C] font-bold text-[#1E0A3C]"
                    : "border-transparent font-medium text-[#585163] hover:text-[#1E0A3C]"
                }`}
              >
                <span>{label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                    active ? "bg-[#FFF0EB] text-[#D1410C]" : "bg-[#F8F7FA] text-[#585163]"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div id="my-stuff-tabpanel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-7">
        {visibleList.length === 0 ? (
          <div className="rounded-xl bg-[#F8F7FA] p-12 text-center">
            <h2 className="font-display text-xl font-bold text-[#1E0A3C]">
              {es
                ? `Aún no hay nada en ${tab === "signed_up" ? "Inscritos" : tab === "starred" ? "Destacados" : "Guardados"}`
                : `Nothing in ${tab === "signed_up" ? "Signed Up" : tab === "starred" ? "Starred" : "Bookmarked"} yet`}
            </h2>
            <p className="mt-2 text-sm text-[#585163]">
              {es
                ? "Explora los eventos en los 6 condados de Tampa Bay o el mapa para guardar o confirmar inscripciones."
                : "Explore the 6-county Tampa Bay feed or map to star, bookmark, or confirm your sign-ups."}
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <Link
                href="/"
                className="inline-flex h-10 items-center rounded-lg bg-[#D1410C] px-5 text-sm font-semibold text-white hover:bg-[#B8380A]"
              >
                {es ? "Explorar Eventos" : "Browse Discover Feed"}
              </Link>
              <Link
                href="/map"
                className="inline-flex h-10 items-center rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] px-5 text-sm font-semibold text-[#1E0A3C] hover:bg-[#F8F7FA]"
              >
                {es ? "Abrir Mapa" : "Open Map"}
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleList.map((ev) => {
              const st = userStateByEvent.get(ev.id)!;
              const d = new Date(ev.start_time);
              const dateSticker = d.toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
              });
              const timeSticker = d.toLocaleTimeString("en-US", {
                hour: "numeric",
                minute: "2-digit",
              });

              return (
                <article
                  key={ev.id}
                  className="editorial-card group flex flex-col justify-between overflow-hidden bg-[#FFFFFF] text-[#3A3247]"
                >
                  <div>
                    {/* 2:1 Image-First Top with Floating Star & Bookmark */}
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
                          roundedClass="rounded-t-xl"
                        />
                      </button>

                      {ev.status !== "active" && (
                        <span className="pointer-events-none absolute left-3 top-3 rounded-md bg-[#C93638] px-2 py-0.5 text-[11px] font-bold text-white shadow-xs">
                          {ev.status.replace("_", " ")}
                        </span>
                      )}

                      <div className="no-print absolute bottom-2.5 right-2.5 flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleStar(ev.id)}
                          aria-pressed={st.starred}
                          aria-label={st.starred ? `Unstar ${ev.title}` : `Star ${ev.title}`}
                          className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full shadow-[0_2px_8px_rgba(30,10,60,0.18)] transition-transform hover:scale-105 ${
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
                          className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full shadow-[0_2px_8px_rgba(30,10,60,0.18)] transition-transform hover:scale-105 ${
                            st.bookmarked
                              ? "bg-[#1E0A3C] text-white"
                              : "bg-[#FFFFFF]/95 text-[#3A3247] hover:text-[#1E0A3C]"
                          }`}
                        >
                          <Bookmark className="h-4 w-4" fill={st.bookmarked ? "currentColor" : "none"} aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {/* Event Details */}
                    <button
                      type="button"
                      onClick={() => openEventModal(ev)}
                      className="block w-full cursor-pointer p-4 text-left"
                    >
                      <h2 className="font-display line-clamp-2 text-[16px] font-bold leading-snug text-[#1E0A3C] group-hover:text-[#D1410C]">
                        {ev.title}
                      </h2>
                      <p className="mt-1.5 text-[13px] font-semibold text-[#D1410C]">
                        {dateSticker} · {timeSticker}
                      </p>
                      <p className="mt-1 truncate text-[13px] text-[#585163]">
                        {ev.org} · {ev.county} County
                      </p>
                      <p
                        className={`mt-2 text-[13px] font-semibold ${
                          ev.price === 0 ? "text-[#0F766E]" : "text-[#3A3247]"
                        }`}
                      >
                        {ev.price_label}
                      </p>
                    </button>
                  </div>

                  {/* Subtle Bottom Bar inside the Elevated Card */}
                  <div className="no-print space-y-2.5 border-t border-[#EEEDF2] bg-[#F8F7FA] px-4 py-3">
                    {isAuthenticated && (
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor={`vis-${ev.id}`}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#585163]"
                        >
                          <Lock className="h-3.5 w-3.5 text-[#716B7A]" aria-hidden="true" />
                          <span>Visibility</span>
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
                          className="h-8 cursor-pointer rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] px-2.5 text-xs font-semibold text-[#1E0A3C]"
                        >
                          <option value="private">Private (default)</option>
                          <option value="friends">Friends</option>
                          {groups.length > 0 && (
                            <optgroup label="Share to Group">
                              {groups.map((g) => (
                                <option key={g.id} value={`group:${g.id}`}>
                                  Group: {g.name}
                                </option>
                              ))}
                            </optgroup>
                          )}
                        </select>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EEEDF2] pt-2.5">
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
                        <span>Organizer Sign-Up</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>

                      {st.signed_up ? (
                        <button
                          type="button"
                          onClick={() => setSignedUp(ev.id, false)}
                          className="cursor-pointer rounded-lg bg-[#0F766E] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                        >
                          Signed Up (Undo)
                        </button>
                      ) : confirmPromptId === ev.id ? (
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-medium text-[#3A3247]">Did you sign up?</span>
                          <button
                            type="button"
                            onClick={() => {
                              setSignedUp(ev.id, true);
                              setConfirmPromptId(null);
                            }}
                            className="cursor-pointer rounded-lg bg-[#D1410C] px-2.5 py-1 text-xs font-semibold text-white"
                          >
                            Yes
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSignedUp(ev.id, true)}
                          className="cursor-pointer rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#1E0A3C] hover:bg-[#EEEDF2]"
                        >
                          Mark Signed Up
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
