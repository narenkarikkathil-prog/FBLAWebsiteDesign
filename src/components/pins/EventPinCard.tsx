"use client";

import React from "react";
import { Bookmark, Star, Users } from "lucide-react";
import type { ScoredEvent } from "@/lib/scoring";
import { useSunroom } from "@/context/SunroomContext";
import { EventMedia } from "@/components/pins/EventMedia";
import { getCategoryLabel } from "@/lib/constants";

interface EventPinCardProps {
  scored: ScoredEvent;
  rank?: number;
}

export function EventPinCard({ scored, rank }: EventPinCardProps) {
  const { event, score, friendsGoing } = scored;
  const { getUserEventState, toggleStar, toggleBookmark, openEventModal, locale } = useSunroom();
  const es = locale === "es";
  const state = getUserEventState(event.id);

  const isStarred = state?.starred ?? false;
  const isBookmarked = state?.bookmarked ?? false;
  const isSignedUp = state?.signed_up ?? false;
  const isTopMatch = score >= 0.72 || (rank !== undefined && rank < 3);

  const startDate = new Date(event.start_time);
  const dateSticker = startDate.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  const timeSticker = startDate.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <article
      className="editorial-card flex h-full min-w-0 flex-col justify-between overflow-hidden p-4 text-[#2A1512]"
      aria-label={event.title}
    >
      <div>
        {/* Top Row: Subtle Category Tag + Regular Star & Bookmark */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-[#F3EDE4] px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[#2A1512]">
              {getCategoryLabel(event.category[0])}
            </span>
            {isTopMatch && (
              <span className="rounded-full bg-[#FFDE96]/70 px-2.5 py-0.5 text-[11px] font-semibold text-[#2A1512]">
                {es ? "Mejor Opción" : "Top Match"}
              </span>
            )}
            {event.status !== "active" && (
              <span className="rounded-full bg-[#C93638] px-2.5 py-0.5 text-[11px] font-semibold text-[#FAF7F2]">
                {event.status === "cancelled"
                  ? "Cancelled"
                  : event.status === "postponed"
                    ? "Postponed"
                    : "Time Changed"}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => toggleStar(event.id)}
              aria-pressed={isStarred}
              aria-label={isStarred ? `Remove star from ${event.title}` : `Star ${event.title}`}
              className={`inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${
                isStarred
                  ? "border-[#C93638] bg-[#C93638] text-[#FAF7F2]"
                  : "border-[#E6DDD1] bg-[#FAF7F2] text-[#2A1512] hover:border-[#C93638]"
              }`}
            >
              <Star className="h-4 w-4" fill={isStarred ? "currentColor" : "none"} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => toggleBookmark(event.id)}
              aria-pressed={isBookmarked}
              aria-label={isBookmarked ? `Remove bookmark from ${event.title}` : `Bookmark ${event.title}`}
              className={`inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${
                isBookmarked
                  ? "border-[#FA855A] bg-[#FA855A] text-[#2A1512]"
                  : "border-[#E6DDD1] bg-[#FAF7F2] text-[#2A1512] hover:border-[#FA855A]"
              }`}
            >
              <Bookmark className="h-4 w-4" fill={isBookmarked ? "currentColor" : "none"} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Pin Title & Media — uniform height across all cards */}
        <button
          type="button"
          onClick={() => openEventModal(event)}
          className="group block w-full text-left focus-visible:rounded-xl"
        >
          <EventMedia
            title={event.title}
            imageUrl={event.image_url}
            imageCredit={event.image_credit}
            primaryCategory={event.category[0]}
            heightClass="h-44"
          />

          <h2 className="mt-3.5 line-clamp-2 font-serif text-lg font-semibold leading-snug text-[#2A1512] group-hover:text-[#C93638] transition-colors">
            {event.title}
          </h2>
          <p className="mt-1 truncate text-xs font-medium text-[#5E433D]">
            {event.org} · {event.county} County
          </p>
        </button>
      </div>

      {/* Bottom Refined Sticker Metadata */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F0EAE0] pt-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="meta-pill bg-[#FAF7F2] px-2.5 py-0.5 text-[11px] font-semibold text-[#2A1512]">
            {dateSticker}
          </span>
          <span className="meta-pill bg-[#FAF7F2] px-2.5 py-0.5 text-[11px] font-semibold text-[#2A1512]">
            {timeSticker}
          </span>
          <span className="rounded-full bg-[#FFDE96]/60 px-2.5 py-0.5 text-[11px] font-bold text-[#2A1512]">
            {event.price_label}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {isSignedUp && (
            <span className="rounded-full bg-[#C93638] px-2.5 py-0.5 text-[11px] font-semibold text-[#FAF7F2]">
              {es ? "Asistiré" : "Going"}
            </span>
          )}
          {friendsGoing > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#62C4DA]/30 px-2 py-0.5 text-[11px] font-semibold text-[#2A1512]">
              <Users className="h-3 w-3" aria-hidden="true" />
              {friendsGoing}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
