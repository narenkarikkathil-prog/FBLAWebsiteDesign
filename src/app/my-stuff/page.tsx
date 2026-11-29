"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, CalendarPlus, CheckCircle2, ExternalLink, Lock, Printer, Star } from "lucide-react";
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
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="editorial-panel mb-8 p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C93638]">
              {activeUser.name}&apos;s Saved Collection
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold text-[#2A1512] sm:text-4xl">
              {t("myStuffTitle")}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#5E433D]">
              {t("myStuffSubtitle")}
            </p>
          </div>
          <div className="no-print flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#D6C9B8] bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#2A1512] hover:border-[#C93638]"
            >
              <Printer className="h-4 w-4 text-[#C93638]" aria-hidden="true" />
              <span>{t("printGuide")}</span>
            </button>
            <button
              type="button"
              disabled={visibleList.length === 0}
              onClick={() => downloadEventsIcs(visibleList)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#2A1512] px-4 py-2 text-xs font-semibold text-[#FAF7F2] disabled:opacity-45"
            >
              <CalendarPlus className="h-4 w-4" aria-hidden="true" />
              <span>{t("exportIcs")}</span>
            </button>
          </div>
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
          className="mt-6 flex flex-wrap gap-2.5"
        >
          {(
            [
              { key: "signed_up", label: es ? "Inscritos" : "Signed Up", count: counts.signed_up, icon: CheckCircle2 },
              { key: "starred", label: es ? "Destacados" : "Starred", count: counts.starred, icon: Star },
              { key: "bookmarked", label: es ? "Guardados" : "Bookmarked", count: counts.bookmarked, icon: Bookmark },
            ] as const
          ).map(({ key, label, count, icon: Icon }) => {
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
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? "border-[#C93638] bg-[#C93638] text-[#FAF7F2]"
                    : "border-[#D6C9B8] bg-[#FAF7F2] text-[#2A1512] hover:bg-[#F3EDE4]"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    active ? "bg-[#FAF7F2] text-[#2A1512]" : "bg-[#FFFFFF] text-[#2A1512]"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div id="my-stuff-tabpanel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {visibleList.length === 0 ? (
          <div className="editorial-panel p-12 text-center">
            <h2 className="font-serif text-2xl font-semibold text-[#C93638]">
              {es
                ? `Aún no hay nada en ${tab === "signed_up" ? "Inscritos" : tab === "starred" ? "Destacados" : "Guardados"}`
                : `Nothing in ${tab === "signed_up" ? "Signed Up" : tab === "starred" ? "Starred" : "Bookmarked"} yet`}
            </h2>
            <p className="mt-2 text-sm text-[#5E433D]">
              {es
                ? "Explora los eventos en los 6 condados de Tampa Bay o el mapa para guardar o confirmar inscripciones."
                : "Explore the 6-county Tampa Bay feed or map to star, bookmark, or confirm your sign-ups."}
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <Link
                href="/"
                className="rounded-full bg-[#C93638] px-5 py-2 text-sm font-semibold text-[#FAF7F2]"
              >
                {es ? "Explorar Eventos" : "Browse Discover Feed"}
              </Link>
              <Link
                href="/map"
                className="rounded-full border border-[#D6C9B8] bg-[#FFFFFF] px-5 py-2 text-sm font-semibold text-[#2A1512]"
              >
                {es ? "Abrir Mapa" : "Open Map"}
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {visibleList.map((ev) => {
              const st = userStateByEvent.get(ev.id)!;
              const d = new Date(ev.start_time);

              return (
                <article
                  key={ev.id}
                  className="editorial-card flex flex-col justify-between p-5 text-[#2A1512]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="inline-block rounded-full bg-[#F3EDE4] px-2.5 py-0.5 text-xs font-semibold text-[#2A1512]">
                          {ev.county} County · {ev.org}
                        </span>
                        {ev.status !== "active" && (
                          <span className="ml-2 inline-block rounded-full bg-[#C93638] px-2.5 py-0.5 text-xs font-semibold text-[#FAF7F2]">
                            {ev.status.replace("_", " ")}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => openEventModal(ev)}
                          className="mt-2 block text-left"
                        >
                          <h2 className="font-serif text-xl font-semibold text-[#2A1512] hover:text-[#C93638]">
                            {ev.title}
                          </h2>
                        </button>
                      </div>

                      <div className="no-print flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleStar(ev.id)}
                          aria-pressed={st.starred}
                          aria-label={st.starred ? `Unstar ${ev.title}` : `Star ${ev.title}`}
                          className={`inline-flex h-11 w-11 items-center justify-center rounded-full border ${
                            st.starred ? "border-[#C93638] bg-[#C93638] text-[#FAF7F2]" : "border-[#E6DDD1] bg-[#FAF7F2] text-[#2A1512]"
                          }`}
                        >
                          <Star className="h-4 w-4" fill={st.starred ? "currentColor" : "none"} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleBookmark(ev.id)}
                          aria-pressed={st.bookmarked}
                          aria-label={st.bookmarked ? `Remove bookmark for ${ev.title}` : `Bookmark ${ev.title}`}
                          className={`inline-flex h-11 w-11 items-center justify-center rounded-full border ${
                            st.bookmarked ? "border-[#FA855A] bg-[#FA855A] text-[#2A1512]" : "border-[#E6DDD1] bg-[#FAF7F2] text-[#2A1512]"
                          }`}
                        >
                          <Bookmark className="h-4 w-4" fill={st.bookmarked ? "currentColor" : "none"} aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3">
                      <EventMedia
                        title={ev.title}
                        imageUrl={ev.image_url}
                        imageCredit={ev.image_credit}
                        primaryCategory={ev.category[0]}
                        heightClass="h-40"
                      />
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="meta-pill bg-[#FAF7F2] px-3 py-0.5 text-xs font-semibold text-[#2A1512]">
                        {d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                      </span>
                      <span className="meta-pill bg-[#FAF7F2] px-3 py-0.5 text-xs font-semibold text-[#2A1512]">
                        {d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
                      </span>
                      <span className="rounded-full bg-[#FFDE96]/60 px-3 py-0.5 text-xs font-bold text-[#2A1512]">
                        {ev.price_label}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2.5 rounded-2xl border border-[#E6DDD1] bg-[#FAF7F2] p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor={`vis-${ev.id}`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2A1512]"
                      >
                        <Lock className="h-3.5 w-3.5 text-[#5E433D]" aria-hidden="true" />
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
                        className="rounded-full border border-[#D6C9B8] bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#2A1512]"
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

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6DDD1] pt-2.5">
                      <a
                        href={ev.signup_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => {
                          trackMetric("signup_click");
                          setConfirmPromptId(ev.id);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#C93638] underline"
                      >
                        <span>Organizer Sign-Up Page</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>

                      {st.signed_up ? (
                        <button
                          type="button"
                          onClick={() => setSignedUp(ev.id, false)}
                          className="rounded-full bg-[#C93638] px-3 py-1 text-xs font-semibold text-[#FAF7F2]"
                        >
                          Signed Up (Undo)
                        </button>
                      ) : confirmPromptId === ev.id ? (
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-[#2A1512]">Did you sign up?</span>
                          <button
                            type="button"
                            onClick={() => {
                              setSignedUp(ev.id, true);
                              setConfirmPromptId(null);
                            }}
                            className="rounded-full bg-[#C93638] px-2.5 py-0.5 text-xs font-semibold text-[#FAF7F2]"
                          >
                            Yes
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSignedUp(ev.id, true)}
                          className="rounded-full border border-[#D6C9B8] bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#2A1512] hover:border-[#C93638]"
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
