"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, CheckCircle2, ExternalLink, Lock, Star } from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";
import type { EventVisibility } from "@/types/sunroom";
import { EventMedia } from "@/components/pins/EventMedia";
import { trackMetric } from "@/lib/analytics";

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
  } = useSunroom();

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
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-8 rounded-[26px] border-2 border-[#2A1512] bg-[#FFFDF5] p-6 shadow-[6px_6px_0px_#2A1512] sm:p-8">
        <p className="text-xs font-bold uppercase tracking-wider text-[#C93638]">
          {activeUser.name}&apos;s Saved Sunroom
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-[#2A1512] sm:text-4xl">
          My Stuff
        </h1>
        <p className="mt-2 max-w-2xl text-sm font-medium text-[#4D2C26]">
          Keep track of events you&apos;ve signed up for, starred, or bookmarked. Everything defaults to <strong>Private</strong> unless you choose to share it with Friends or a Group.
        </p>

        {/* 3 Accessible Tabs */}
        <div
          role="tablist"
          aria-label="My saved event collections"
          onKeyDown={(e) => {
            const order: StuffTab[] = ["signed_up", "starred", "bookmarked"];
            const idx = order.indexOf(tab);
            if (e.key === "ArrowRight") setTab(order[(idx + 1) % order.length]);
            if (e.key === "ArrowLeft") setTab(order[(idx - 1 + order.length) % order.length]);
          }}
          className="mt-6 flex flex-wrap gap-2.5"
        >
          {(
            [
              { key: "signed_up", label: "Signed Up", count: counts.signed_up, icon: CheckCircle2 },
              { key: "starred", label: "Starred", count: counts.starred, icon: Star },
              { key: "bookmarked", label: "Bookmarked", count: counts.bookmarked, icon: Bookmark },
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
                className={`inline-flex items-center gap-2 rounded-full border-2 border-[#2A1512] px-4 py-2 text-sm font-bold transition-colors ${
                  active
                    ? "bg-[#C93638] text-[#F6FFEA] shadow-[3px_3px_0px_#2A1512]"
                    : "bg-[#FFDE96] text-[#2A1512] hover:bg-[#FA855A]"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{label}</span>
                <span
                  className={`rounded-full border border-[#2A1512] px-2 py-0.5 text-xs ${
                    active ? "bg-[#F6FFEA] text-[#2A1512]" : "bg-[#FFFDF5] text-[#2A1512]"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Items List */}
      <div id="my-stuff-tabpanel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
      {visibleList.length === 0 ? (
        <div className="rounded-[24px] border-2 border-[#2A1512] bg-[#FFFDF5] p-10 text-center shadow-[4px_4px_0px_#2A1512]">
          <h2 className="font-serif text-2xl font-bold text-[#C93638]">
            Nothing in {tab === "signed_up" ? "Signed Up" : tab === "starred" ? "Starred" : "Bookmarked"} yet
          </h2>
          <p className="mt-2 text-sm text-[#2A1512]">
            Explore the Pasco &amp; Hillsborough feed or map to star, bookmark, or confirm your sign-ups.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              href="/"
              className="rounded-full border-2 border-[#2A1512] bg-[#FFDE96] px-5 py-2 text-sm font-bold text-[#2A1512] shadow-[3px_3px_0px_#2A1512]"
            >
              Browse Feed
            </Link>
            <Link
              href="/map"
              className="rounded-full border-2 border-[#2A1512] bg-[#62C4DA] px-5 py-2 text-sm font-bold text-[#2A1512] shadow-[3px_3px_0px_#2A1512]"
            >
              Browse Map
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {visibleList.map((ev, idx) => {
            const st = userStateByEvent.get(ev.id)!;
            const d = new Date(ev.start_time);
            const cardBg = idx % 2 === 0 ? "bg-[#FFDE96]" : "bg-[#62C4DA]";

            return (
              <article
                key={ev.id}
                className={`pin-surface flex flex-col justify-between p-5 text-[#2A1512] ${cardBg}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-block rounded-full border border-[#2A1512] bg-[#FFFDF5] px-2.5 py-0.5 text-xs font-bold text-[#2A1512]">
                        {ev.county} County · {ev.org}
                      </span>
                      {ev.status !== "active" && (
                        <span className="ml-2 inline-block rounded-full border border-[#2A1512] bg-[#C93638] px-2.5 py-0.5 text-xs font-bold text-[#F6FFEA]">
                          {ev.status.replace("_", " ")}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => openEventModal(ev)}
                        className="mt-2 block text-left"
                      >
                        <h2 className="font-serif text-xl font-bold text-[#2A1512] hover:underline">
                          {ev.title}
                        </h2>
                      </button>
                    </div>

                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleStar(ev.id)}
                        aria-pressed={st.starred}
                        aria-label={st.starred ? `Unstar ${ev.title}` : `Star ${ev.title}`}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#2A1512] ${
                          st.starred ? "bg-[#C93638] text-[#FFDE96]" : "bg-[#FFFDF5] text-[#2A1512]"
                        }`}
                      >
                        <Star className="h-4 w-4" fill={st.starred ? "currentColor" : "none"} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleBookmark(ev.id)}
                        aria-pressed={st.bookmarked}
                        aria-label={st.bookmarked ? `Remove bookmark for ${ev.title}` : `Bookmark ${ev.title}`}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#2A1512] ${
                          st.bookmarked ? "bg-[#FA855A] text-[#2A1512]" : "bg-[#FFFDF5] text-[#2A1512]"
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
                      heightClass="h-36"
                    />
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="sticker-pill bg-[#FFFDF5] px-3 py-0.5 text-xs font-bold text-[#2A1512]">
                      {d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                    </span>
                    <span className="sticker-pill bg-[#FFFDF5] px-3 py-0.5 text-xs font-bold text-[#2A1512]">
                      {d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
                    </span>
                    <span className="sticker-pill bg-[#FA855A] px-3 py-0.5 text-xs font-bold text-[#2A1512]">
                      {ev.price_label}
                    </span>
                  </div>
                </div>

                {/* Visibility + External Signup Self-Confirm */}
                <div className="mt-4 space-y-2.5 rounded-2xl border-2 border-[#2A1512] bg-[#FFFDF5] p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor={`vis-${ev.id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2A1512]"
                    >
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Visibility:</span>
                    </label>
                    <select
                      id={`vis-${ev.id}`}
                      value={st.visibility}
                      onChange={(e) =>
                        setVisibility(ev.id, e.target.value as EventVisibility, groups[0]?.id)
                      }
                      className="rounded-full border-2 border-[#2A1512] bg-[#F6FFEA] px-3 py-1 text-xs font-bold text-[#2A1512]"
                    >
                      <option value="private">Private (default)</option>
                      <option value="friends">Friends</option>
                      <option value="group">Group ({groups[0]?.name ?? "Crew"})</option>
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#2A1512]/15 pt-2.5">
                    <a
                      href={ev.signup_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        trackMetric("signup_click");
                        setConfirmPromptId(ev.id);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#C93638] underline"
                    >
                      <span>Organizer Sign-Up Page</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>

                    {st.signed_up ? (
                      <button
                        type="button"
                        onClick={() => setSignedUp(ev.id, false)}
                        className="rounded-full border-2 border-[#2A1512] bg-[#C93638] px-3 py-1 text-xs font-bold text-[#F6FFEA]"
                      >
                        Signed Up (Undo)
                      </button>
                    ) : confirmPromptId === ev.id ? (
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-[#2A1512]">Did you sign up?</span>
                        <button
                          type="button"
                          onClick={() => {
                            setSignedUp(ev.id, true);
                            setConfirmPromptId(null);
                          }}
                          className="rounded-full border border-[#2A1512] bg-[#C93638] px-2.5 py-0.5 text-xs font-bold text-[#F6FFEA]"
                        >
                          Yes
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSignedUp(ev.id, true)}
                        className="rounded-full border-2 border-[#2A1512] bg-[#FFDE96] px-3 py-1 text-xs font-bold text-[#2A1512]"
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
