"use client";

import React from "react";
import { Bookmark, Star, Users } from "lucide-react";
import type { ScoredEvent } from "@/lib/scoring";
import { useSunroom } from "@/context/SunroomContext";
import { EventMedia } from "@/components/pins/EventMedia";
import { translateCardText, translatePriceLabel } from "@/lib/i18n";
import { formatEventDate, formatEventTime } from "@/lib/time";

interface EventPinCardProps {
  scored: ScoredEvent;
  rank?: number;
  uniformHeight?: boolean;
}

export function EventPinCard({ scored, rank, uniformHeight = false }: EventPinCardProps) {
  const { event, score, size, friendsGoing } = scored;
  const { getUserEventState, toggleStar, toggleBookmark, openEventModal, locale } = useSunroom();
  const es = locale === "es";
  const state = getUserEventState(event.id);

  const isStarred = state?.starred ?? false;
  const isBookmarked = state?.bookmarked ?? false;
  const isSignedUp = state?.signed_up ?? false;
  const isTopMatch = score >= 0.84 && (rank === undefined || rank < 4);

  const dateSticker = formatEventDate(event.start_time, locale);
  const timeSticker = formatEventTime(event.start_time, locale);
  const displayTitle = translateCardText(event.title, locale);
  const displayOrg = translateCardText(event.org, locale);
  const displayPrice = translatePriceLabel(event.price_label, event.price, locale);

  const mediaAspect = "aspect-[2/1]";

  return (
    <article
      className="editorial-card group flex h-full min-w-0 flex-col overflow-hidden bg-[#FFFFFF] text-[#3A3247]"
      aria-label={event.title}
    >
      {/* Pin Media with overlaid title on soft gradient scrim */}
      <div className="relative w-full">
        <button
          type="button"
          onClick={() => openEventModal(event)}
          className="block w-full cursor-pointer text-left focus-visible:outline-offset-[-2px]"
          aria-label={`View details for ${event.title}`}
        >
          <EventMedia
            title={event.title}
            imageUrl={event.image_url}
            imageCredit={event.image_credit}
            primaryCategory={event.category[0]}
            heightClass={mediaAspect}
            roundedClass="rounded-t-2xl"
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#1E0A3C]/85 via-[#1E0A3C]/30 to-transparent"
            aria-hidden="true"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3.5 pr-24">
            <h2 className="font-display line-clamp-2 text-[16px] font-bold leading-snug text-white drop-shadow-xs">
              {displayTitle}
            </h2>
          </div>
        </button>

        {/* Top-left subtle status / match pill */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          {event.status !== "active" && (
            <span className="rounded-full bg-[#C93638] px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs">
              {event.status === "cancelled"
                ? es
                  ? "Cancelado"
                  : "Cancelled"
                : event.status === "postponed"
                  ? es
                    ? "Pospuesto"
                    : "Postponed"
                  : es
                    ? "Cambio de hora"
                    : "Time changed"}
            </span>
          )}
          {isSignedUp && (
            <span className="rounded-full bg-[#0F766E] px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs">
              {es ? "Asistiré" : "Going"}
            </span>
          )}
          {isTopMatch && event.status === "active" && !isSignedUp && (
            <span className="rounded-full bg-[#FFDE96]/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#1E0A3C] shadow-xs">
              {es ? "Para ti" : "Top match"}
            </span>
          )}
        </div>

        {/* Bottom-right floating circular Star & Bookmark buttons (44px touch target) */}
        <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleStar(event.id);
            }}
            aria-pressed={isStarred}
            aria-label={isStarred ? `Remove star from ${event.title}` : `Star ${event.title}`}
            className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full shadow-[0_2px_8px_rgba(30,10,60,0.22)] transition-transform hover:scale-105 ${
              isStarred
                ? "bg-[#D1410C] text-white"
                : "bg-[#FFFFFF]/95 text-[#3A3247] hover:text-[#D1410C]"
            }`}
          >
            <Star className="h-4 w-4" fill={isStarred ? "currentColor" : "none"} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleBookmark(event.id);
            }}
            aria-pressed={isBookmarked}
            aria-label={isBookmarked ? `Remove bookmark from ${event.title}` : `Bookmark ${event.title}`}
            className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full shadow-[0_2px_8px_rgba(30,10,60,0.22)] transition-transform hover:scale-105 ${
              isBookmarked
                ? "bg-[#1E0A3C] text-white"
                : "bg-[#FFFFFF]/95 text-[#3A3247] hover:text-[#1E0A3C]"
            }`}
          >
            <Bookmark className="h-4 w-4" fill={isBookmarked ? "currentColor" : "none"} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Pin Footer: two-line organizer + date/time/price bubbles */}
      <button
        type="button"
        onClick={() => openEventModal(event)}
        className="flex flex-1 cursor-pointer flex-col justify-between gap-2.5 p-3.5 text-left"
      >
        <p className="line-clamp-2 text-[13px] font-medium leading-snug text-[#3A3247]">
          {displayOrg} · {event.county}
        </p>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
          <span className="rounded-full bg-[#FFF0EB] px-2.5 py-1 text-[#D1410C]">
            {dateSticker} · {timeSticker}
          </span>
          <span
            className={`rounded-full px-2.5 py-1 ${
              event.price === 0
                ? "bg-[#F6FFEA] text-[#0F766E]"
                : "bg-[#F8F7FA] text-[#3A3247]"
            }`}
          >
            {displayPrice}
          </span>
          {friendsGoing > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F8F7FA] px-2 py-1 text-[#585163]">
              <Users className="h-3 w-3 text-[#585163]" aria-hidden="true" />
              {friendsGoing}
            </span>
          )}
        </div>
      </button>
    </article>
  );
}
