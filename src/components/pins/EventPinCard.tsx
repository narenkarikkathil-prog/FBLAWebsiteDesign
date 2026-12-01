"use client";

import React from "react";
import { Bookmark, Star, Users } from "lucide-react";
import type { ScoredEvent } from "@/lib/scoring";
import { useSunroom } from "@/context/SunroomContext";
import { EventMedia } from "@/components/pins/EventMedia";
import { translateCardText, translatePriceLabel } from "@/lib/i18n";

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
  const dateLocale = es ? "es-US" : "en-US";
  const dateSticker = startDate.toLocaleDateString(dateLocale, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  const timeSticker = startDate.toLocaleTimeString(dateLocale, {
    hour: "numeric",
    minute: "2-digit",
  });
  const displayTitle = translateCardText(event.title, locale);
  const displayOrg = translateCardText(event.org, locale);
  const displayPrice = translatePriceLabel(event.price_label, event.price, locale);

  return (
    <article
      className="editorial-card group flex h-full min-w-0 flex-col overflow-hidden bg-[#FFFFFF] text-[#3A3247]"
      aria-label={event.title}
    >
      {/* 2:1 Image-First Top Container with Floating Circular Star & Bookmark */}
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
            heightClass="aspect-[2/1]"
            roundedClass="rounded-t-xl"
          />
        </button>

        {/* Top-left subtle status / badge */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          {event.status !== "active" && (
            <span className="rounded-md bg-[#C93638] px-2 py-0.5 text-[11px] font-bold text-white shadow-xs">
              {event.status === "cancelled"
                ? es
                  ? "Cancelado"
                  : "Cancelled"
                : event.status === "postponed"
                  ? es
                    ? "Pospuesto"
                    : "Postponed"
                  : es
                    ? "Cambio de Hora"
                    : "Time Changed"}
            </span>
          )}
          {isSignedUp && (
            <span className="rounded-md bg-[#0F766E] px-2 py-0.5 text-[11px] font-bold text-white shadow-xs">
              {es ? "Asistiré" : "Going"}
            </span>
          )}
          {isTopMatch && event.status === "active" && !isSignedUp && (
            <span className="rounded-md bg-[#FFFFFF]/95 px-2 py-0.5 text-[11px] font-bold text-[#1E0A3C] shadow-xs">
              {es ? "Para ti" : "Top Match"}
            </span>
          )}
        </div>

        {/* Bottom-right floating circular Star & Bookmark buttons */}
        <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleStar(event.id);
            }}
            aria-pressed={isStarred}
            aria-label={isStarred ? `Remove star from ${event.title}` : `Star ${event.title}`}
            className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full shadow-[0_2px_8px_rgba(30,10,60,0.18)] transition-transform hover:scale-105 ${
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
            className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full shadow-[0_2px_8px_rgba(30,10,60,0.18)] transition-transform hover:scale-105 ${
              isBookmarked
                ? "bg-[#1E0A3C] text-white"
                : "bg-[#FFFFFF]/95 text-[#3A3247] hover:text-[#1E0A3C]"
            }`}
          >
            <Bookmark className="h-4 w-4" fill={isBookmarked ? "currentColor" : "none"} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Card Body: Bold 2-line title, bold date/time, muted venue, Free/price */}
      <button
        type="button"
        onClick={() => openEventModal(event)}
        className="flex flex-1 cursor-pointer flex-col justify-between p-4 text-left"
      >
        <div>
          <h2 className="font-display line-clamp-2 text-[16px] font-bold leading-snug text-[#1E0A3C] transition-colors group-hover:text-[#D1410C]">
            {displayTitle}
          </h2>
          <p className="mt-1.5 text-[13px] font-semibold text-[#D1410C]">
            {dateSticker} · {timeSticker}
          </p>
          <p className="mt-1 truncate text-[13px] text-[#585163]">
            {displayOrg} · {es ? `Condado de ${event.county}` : `${event.county} County`}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 pt-1 text-[13px]">
          <span
            className={`font-semibold ${
              event.price === 0 ? "text-[#0F766E]" : "text-[#3A3247]"
            }`}
          >
            {displayPrice}
          </span>
          {friendsGoing > 0 && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#585163]">
              <Users className="h-3.5 w-3.5 text-[#716B7A]" aria-hidden="true" />
              {friendsGoing} {es ? "amigos" : "friends"}
            </span>
          )}
        </div>
      </button>
    </article>
  );
}
