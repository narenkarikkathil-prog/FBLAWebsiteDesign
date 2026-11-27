"use client";

import React from "react";
import { Bookmark, Star, Users } from "lucide-react";
import type { ScoredEvent } from "@/lib/scoring";
import { useSunroom } from "@/context/SunroomContext";
import { EventMedia } from "@/components/pins/EventMedia";
import { getCategoryLabel } from "@/lib/constants";

interface EventPinCardProps {
  scored: ScoredEvent;
  index: number;
}

export function EventPinCard({ scored, index }: EventPinCardProps) {
  const { event, size, friendsGoing } = scored;
  const { getUserEventState, toggleStar, toggleBookmark, openEventModal } = useSunroom();
  const state = getUserEventState(event.id);

  const isStarred = state?.starred ?? false;
  const isBookmarked = state?.bookmarked ?? false;
  const isSignedUp = state?.signed_up ?? false;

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

  // Alternate Soft Peach (#FFDE96) and Sky Blue (#62C4DA) fills
  const useSky = index % 3 === 1;
  const cardBg = useSky ? "bg-[#62C4DA]" : "bg-[#FFDE96]";
  const surfaceClass = index % 2 === 0 ? "pin-surface" : "pin-surface-alt";

  // CSS Grid masonry row span mapped to S / M / L score from sm+ upward; natural height on single-column mobile
  const spanClass =
    size === "L"
      ? "sm:row-span-16"
      : size === "M"
        ? "sm:row-span-14"
        : "sm:row-span-12";

  const mediaHeight =
    size === "L" ? "h-48" : size === "M" ? "h-36" : "h-28";

  return (
    <article
      className={`${spanClass} ${cardBg} ${surfaceClass} flex flex-col justify-between p-4 text-[#2A1512]`}
      aria-label={event.title}
    >
      {/* Top Row: Category + Corner Star & Bookmark */}
      <div>
        <div className="mb-2 flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full border border-[#2A1512] bg-[#FFFDF5] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[#2A1512]">
              {getCategoryLabel(event.category[0])}
            </span>
            {event.status !== "active" && (
              <span className="rounded-full border border-[#2A1512] bg-[#C93638] px-2 py-0.5 text-[11px] font-bold text-[#F6FFEA]">
                {event.status === "cancelled"
                  ? "Cancelled"
                  : event.status === "postponed"
                    ? "Postponed"
                    : "Time Changed"}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => toggleStar(event.id)}
              aria-pressed={isStarred}
              aria-label={isStarred ? `Remove star from ${event.title}` : `Star ${event.title}`}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#2A1512] transition-colors ${
                isStarred ? "bg-[#C93638] text-[#FFDE96]" : "bg-[#FFFDF5] text-[#2A1512] hover:bg-[#FA855A]"
              }`}
            >
              {/* Regular 5-point Star icon (not sparkle) */}
              <Star className="h-4 w-4" fill={isStarred ? "currentColor" : "none"} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => toggleBookmark(event.id)}
              aria-pressed={isBookmarked}
              aria-label={isBookmarked ? `Remove bookmark from ${event.title}` : `Bookmark ${event.title}`}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#2A1512] transition-colors ${
                isBookmarked ? "bg-[#FA855A] text-[#2A1512]" : "bg-[#FFFDF5] text-[#2A1512] hover:bg-[#FA855A]"
              }`}
            >
              <Bookmark className="h-4 w-4" fill={isBookmarked ? "currentColor" : "none"} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Pin Title at Top — clicks expand & flip */}
        <button
          type="button"
          onClick={() => openEventModal(event)}
          className="group block w-full text-left focus-visible:rounded-lg"
        >
          <h2 className="font-serif text-lg font-bold leading-snug text-[#2A1512] group-hover:underline decoration-2 underline-offset-2">
            {event.title}
          </h2>
          <p className="mt-0.5 text-xs font-semibold text-[#2A1512]/85">
            {event.org} · {event.county} County
          </p>

          {/* Media Centerpiece */}
          <div className="mt-3">
            <EventMedia
              title={event.title}
              imageUrl={event.image_url}
              imageCredit={event.image_credit}
              primaryCategory={event.category[0]}
              heightClass={mediaHeight}
            />
          </div>
        </button>
      </div>

      {/* Bottom Sticker Bubbles + Social Indicator */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="sticker-pill inline-block -rotate-1 bg-[#FFFDF5] px-2.5 py-0.5 text-xs font-bold text-[#2A1512]">
            {dateSticker}
          </span>
          <span className="sticker-pill inline-block rotate-1 bg-[#FFFDF5] px-2.5 py-0.5 text-xs font-bold text-[#2A1512]">
            {timeSticker}
          </span>
          <span className="sticker-pill inline-block -rotate-1 bg-[#FA855A] px-2.5 py-0.5 text-xs font-bold text-[#2A1512]">
            {event.price_label}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {isSignedUp && (
            <span className="rounded-full border border-[#2A1512] bg-[#C93638] px-2 py-0.5 text-[11px] font-bold text-[#F6FFEA]">
              Signed Up
            </span>
          )}
          {friendsGoing > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#2A1512] bg-[#FFFDF5] px-2 py-0.5 text-[11px] font-bold text-[#2A1512]">
              <Users className="h-3 w-3" aria-hidden="true" />
              {friendsGoing}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
