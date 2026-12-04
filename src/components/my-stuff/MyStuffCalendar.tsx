"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Bookmark, ChevronLeft, ChevronRight, ExternalLink, Star } from "lucide-react";
import type { CommunityEvent, LocaleCode, UserEventState } from "@/types/sunroom";
import { EventMedia } from "@/components/pins/EventMedia";
import { trackMetric } from "@/lib/analytics";
import { translateCardText, translatePriceLabel } from "@/lib/i18n";
import {
  formatEventTime,
  getEventDateKey,
  TAMPA_BAY_TIMEZONE,
} from "@/lib/time";

interface MyStuffCalendarProps {
  events: CommunityEvent[];
  tab: "signed_up" | "starred" | "bookmarked";
  locale: LocaleCode;
  userStateByEvent: Map<string, UserEventState>;
  onOpenEvent: (event: CommunityEvent) => void;
  onToggleStar: (eventId: string) => void;
  onToggleBookmark: (eventId: string) => void;
  onSetSignedUp: (eventId: string, signedUp: boolean) => void;
}

function getTodayDateKey(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TAMPA_BAY_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function parseDateKey(key: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!match) return null;
  return {
    year: Number(match[1]),
    month: Number(match[2]) - 1,
    day: Number(match[3]),
  };
}

function toDateKey(year: number, monthZeroIndexed: number, day: number): string {
  const m = String(monthZeroIndexed + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

export function MyStuffCalendar({
  events,
  tab,
  locale,
  userStateByEvent,
  onOpenEvent,
  onToggleStar,
  onToggleBookmark,
  onSetSignedUp,
}: MyStuffCalendarProps) {
  const es = locale === "es";
  const todayKey = useMemo(() => getTodayDateKey(), []);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CommunityEvent[]>();
    for (const ev of events) {
      const key = getEventDateKey(ev.start_time);
      if (key === "unknown") continue;
      const list = map.get(key);
      if (list) list.push(ev);
      else map.set(key, [ev]);
    }
    return map;
  }, [events]);

  const sortedDateKeys = useMemo(
    () => Array.from(eventsByDate.keys()).sort(),
    [eventsByDate],
  );

  const initialDateKey = useMemo(() => {
    const upcoming = sortedDateKeys.find((k) => k >= todayKey);
    return upcoming ?? sortedDateKeys[0] ?? todayKey;
  }, [sortedDateKeys, todayKey]);

  const [viewMonth, setViewMonth] = useState<{ year: number; month: number }>(() => {
    const parsed = parseDateKey(initialDateKey);
    if (parsed) return { year: parsed.year, month: parsed.month };
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  const [selectedKey, setSelectedKey] = useState<string>(initialDateKey);
  const prevTabRef = useRef(tab);

  // When switching tabs, snap to the first upcoming/available event day in the new tab
  // if the previously selected day has no events there — without overriding manual empty-day clicks.
  useEffect(() => {
    if (prevTabRef.current === tab) return;
    prevTabRef.current = tab;
    if (eventsByDate.has(selectedKey)) return;
    const nextKey = sortedDateKeys.find((k) => k >= todayKey) ?? sortedDateKeys[0];
    if (nextKey) {
      setSelectedKey(nextKey);
      const parsed = parseDateKey(nextKey);
      if (parsed) setViewMonth({ year: parsed.year, month: parsed.month });
    }
  }, [tab, eventsByDate, selectedKey, sortedDateKeys, todayKey]);

  const monthLabel = useMemo(() => {
    const d = new Date(Date.UTC(viewMonth.year, viewMonth.month, 15));
    return d.toLocaleDateString(es ? "es-US" : "en-US", {
      timeZone: "UTC",
      month: "long",
      year: "numeric",
    });
  }, [viewMonth.year, viewMonth.month, es]);

  const weekdayHeaders = useMemo(() => {
    return es
      ? ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"]
      : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  }, [es]);

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(Date.UTC(viewMonth.year, viewMonth.month, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(viewMonth.year, viewMonth.month + 1, 0)).getUTCDate();
    const cells: Array<{ day: number | null; key: string | null }> = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ day: null, key: null });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push({ day, key: toDateKey(viewMonth.year, viewMonth.month, day) });
    }
    return cells;
  }, [viewMonth.year, viewMonth.month]);

  const selectedEvents = eventsByDate.get(selectedKey) ?? [];

  const selectedDayLabel = useMemo(() => {
    const parsed = parseDateKey(selectedKey);
    if (!parsed) return "";
    const d = new Date(Date.UTC(parsed.year, parsed.month, parsed.day, 12));
    return d.toLocaleDateString(es ? "es-US" : "en-US", {
      timeZone: "UTC",
      weekday: "long",
      month: "short",
      day: "numeric",
    });
  }, [selectedKey, es]);

  const shiftMonth = (delta: number) => {
    setViewMonth((prev) => {
      const next = new Date(Date.UTC(prev.year, prev.month + delta, 1));
      return { year: next.getUTCFullYear(), month: next.getUTCMonth() };
    });
  };

  const accentBadgeBg = tab === "signed_up" ? "bg-[#0F766E]" : "bg-[#D1410C]";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,390px)_1fr] lg:items-start">
      {/* Minimal Month Grid */}
      <section
        aria-label={es ? "Calendario de eventos" : "Event calendar"}
        className="rounded-2xl border border-[#EEEDF2] bg-[#FFFFFF] p-4 shadow-[0_1px_3px_rgba(30,10,60,0.04)] sm:p-5"
      >
        <div className="flex items-center justify-between gap-2 pb-4">
          <h2 className="font-display text-base font-bold capitalize text-[#1E0A3C]">
            {monthLabel}
          </h2>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label={es ? "Mes anterior" : "Previous month"}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#EEEDF2] bg-[#FFFFFF] text-[#3A3247] transition-colors hover:bg-[#F8F7FA] hover:text-[#1E0A3C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E0A3C]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                const parsed = parseDateKey(todayKey);
                if (parsed) setViewMonth({ year: parsed.year, month: parsed.month });
                setSelectedKey(todayKey);
              }}
              className="h-8 cursor-pointer rounded-full border border-[#EEEDF2] bg-[#FFFFFF] px-2.5 text-xs font-semibold text-[#585163] transition-colors hover:bg-[#F8F7FA] hover:text-[#1E0A3C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E0A3C]"
            >
              {es ? "Hoy" : "Today"}
            </button>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label={es ? "Mes siguiente" : "Next month"}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#EEEDF2] bg-[#FFFFFF] text-[#3A3247] transition-colors hover:bg-[#F8F7FA] hover:text-[#1E0A3C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E0A3C]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 pb-2 text-center">
          {weekdayHeaders.map((wd) => (
            <div key={wd} className="text-[11px] font-semibold uppercase tracking-wide text-[#585163]">
              {wd}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {calendarCells.map((cell, idx) => {
            if (!cell.day || !cell.key) {
              return <div key={`empty-${idx}`} className="h-11" aria-hidden="true" />;
            }
            const dayEvents = eventsByDate.get(cell.key) ?? [];
            const count = dayEvents.length;
            const isSelected = cell.key === selectedKey;
            const isToday = cell.key === todayKey;

            return (
              <button
                key={cell.key}
                type="button"
                onClick={() => setSelectedKey(cell.key!)}
                aria-pressed={isSelected}
                aria-label={`${cell.key}${count > 0 ? `, ${count} ${count === 1 ? "event" : "events"}` : ""}`}
                className={`relative flex h-11 cursor-pointer flex-col items-center justify-center rounded-xl text-xs font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E0A3C] ${
                  isSelected
                    ? "bg-[#1E0A3C] text-white shadow-xs"
                    : isToday
                      ? "border border-[#D1410C]/45 bg-[#FFF0EB]/60 text-[#1E0A3C] hover:bg-[#FFF0EB]"
                      : count > 0
                        ? "bg-[#F8F7FA] text-[#1E0A3C] hover:bg-[#FFF0EB]"
                        : "text-[#585163] hover:bg-[#F8F7FA]"
                }`}
              >
                <span className="leading-none">{cell.day}</span>
                {count === 1 && (
                  <span
                    className={`mt-1 h-1.5 w-1.5 rounded-full ${
                      isSelected ? "bg-[#FFDE96]" : accentBadgeBg
                    }`}
                    aria-hidden="true"
                  />
                )}
                {count > 1 && (
                  <span
                    className={`mt-0.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold leading-none ${
                      isSelected
                        ? "bg-white text-[#1E0A3C]"
                        : `${accentBadgeBg} text-white`
                    }`}
                    aria-hidden="true"
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Selected Day Event Cards */}
      <section aria-label={selectedDayLabel} className="min-w-0">
        <div className="mb-3 flex items-baseline justify-between gap-2">
          <h3 className="font-display text-base font-bold capitalize text-[#1E0A3C]">
            {selectedDayLabel}
          </h3>
          <span className="text-xs font-semibold text-[#585163]">
            {selectedEvents.length}{" "}
            {selectedEvents.length === 1
              ? es
                ? "evento"
                : "event"
              : es
                ? "eventos"
                : "events"}
          </span>
        </div>

        {selectedEvents.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#EEEDF2] bg-[#F8F7FA]/60 px-5 py-8 text-center">
            <p className="text-sm font-medium text-[#585163]">
              {es ? "No hay eventos planeados" : "No events planned"}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {selectedEvents.map((ev) => {
              const st = userStateByEvent.get(ev.id);
              const timeSticker = formatEventTime(ev.start_time, locale);
              return (
                <article
                  key={ev.id}
                  className="editorial-card flex flex-col justify-between gap-3 bg-[#FFFFFF] p-3.5 sm:flex-row sm:items-center"
                >
                  <button
                    type="button"
                    onClick={() => onOpenEvent(ev)}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E0A3C]"
                  >
                    <div className="h-18 w-22 shrink-0 overflow-hidden rounded-xl">
                      <EventMedia
                        title={ev.title}
                        imageUrl={ev.image_url}
                        imageCredit={ev.image_credit}
                        primaryCategory={ev.category[0]}
                        heightClass="h-18"
                        roundedClass="rounded-xl"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#D1410C]">
                        {timeSticker} · {translatePriceLabel(ev.price_label, ev.price, locale)}
                      </p>
                      <h4 className="font-display mt-0.5 line-clamp-2 text-sm font-bold text-[#1E0A3C] hover:text-[#D1410C] sm:text-base">
                        {translateCardText(ev.title, locale)}
                      </h4>
                      <p className="mt-0.5 line-clamp-1 text-xs text-[#585163]">
                        {translateCardText(ev.org, locale)} · {ev.location} ({ev.county})
                      </p>
                    </div>
                  </button>

                  <div className="no-print flex flex-wrap items-center gap-1.5 sm:shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleStar(ev.id)}
                      aria-pressed={Boolean(st?.starred)}
                      aria-label={st?.starred ? `Unstar ${ev.title}` : `Star ${ev.title}`}
                      className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-colors ${
                        st?.starred
                          ? "border-[#D1410C] bg-[#D1410C] text-white"
                          : "border-[#EEEDF2] bg-[#F8F7FA] text-[#3A3247] hover:border-[#D1410C] hover:text-[#D1410C]"
                      }`}
                    >
                      <Star className="h-3.5 w-3.5" fill={st?.starred ? "currentColor" : "none"} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(ev.id)}
                      aria-pressed={Boolean(st?.bookmarked)}
                      aria-label={st?.bookmarked ? `Remove bookmark for ${ev.title}` : `Bookmark ${ev.title}`}
                      className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-colors ${
                        st?.bookmarked
                          ? "border-[#1E0A3C] bg-[#1E0A3C] text-white"
                          : "border-[#EEEDF2] bg-[#F8F7FA] text-[#3A3247] hover:border-[#1E0A3C] hover:text-[#1E0A3C]"
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" fill={st?.bookmarked ? "currentColor" : "none"} aria-hidden="true" />
                    </button>
                    <a
                      href={ev.signup_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackMetric("signup_click")}
                      className="inline-flex h-9 items-center gap-1 rounded-full bg-[#FFF0EB] px-3 text-xs font-semibold text-[#D1410C] hover:bg-[#FFDE96]/50"
                    >
                      <span>{es ? "Registro" : "Event page"}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => onSetSignedUp(ev.id, !st?.signed_up)}
                      className={`h-9 cursor-pointer rounded-full px-3 text-xs font-semibold transition-colors ${
                        st?.signed_up
                          ? "bg-[#0F766E] text-white hover:opacity-90"
                          : "border border-[#EEEDF2] bg-[#FFFFFF] text-[#1E0A3C] hover:border-[#D1410C] hover:text-[#D1410C]"
                      }`}
                    >
                      {st?.signed_up ? (es ? "Asistiré" : "Going") : es ? "Me apunto" : "I'm going"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
