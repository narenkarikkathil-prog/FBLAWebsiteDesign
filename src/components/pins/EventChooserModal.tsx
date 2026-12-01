"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Calendar, Search, X } from "lucide-react";
import type { CommunityEvent, CountyRegion } from "@/types/sunroom";
import { EventMedia } from "@/components/pins/EventMedia";
import { formatEventDate, formatEventTime } from "@/lib/time";
import { useSunroom } from "@/context/SunroomContext";

interface EventChooserModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (event: CommunityEvent) => void;
  title?: string;
}

const COUNTIES: ("all" | CountyRegion)[] = [
  "all",
  "Pasco",
  "Hillsborough",
  "Pinellas",
  "Hernando",
  "Polk",
  "Manatee",
];

export function EventChooserModal({
  open,
  onClose,
  onSelect,
  title,
}: EventChooserModalProps) {
  const { events, locale } = useSunroom();
  const es = locale === "es";
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [county, setCounty] = useState<"all" | CountyRegion>("all");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setQuery("");
      setCounty("all");
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) onClose();
    };
    const onDialogClose = () => onClose();
    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    dialog.addEventListener("close", onDialogClose);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
      dialog.removeEventListener("close", onDialogClose);
    };
  }, [onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events.filter((ev) => {
      if (county !== "all" && ev.county !== county) return false;
      if (!q) return true;
      return `${ev.title} ${ev.org} ${ev.location} ${ev.county}`.toLowerCase().includes(q);
    });
  }, [events, query, county]);

  return (
    <dialog ref={dialogRef} aria-labelledby="event-chooser-title" className="w-full">
      {open && (
        <div className="mx-auto flex max-h-[82dvh] w-full max-w-xl flex-col overflow-hidden rounded-[22px] border border-[#EEEDF2] bg-[#FFFFFF] text-[#1E0A3C] shadow-2xl">
          <div className="flex items-center justify-between border-b border-[#EEEDF2] px-5 py-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#D1410C]" aria-hidden="true" />
              <h2 id="event-chooser-title" className="font-display text-base font-bold text-[#1E0A3C]">
                {title ?? (es ? "Elegir un evento" : "Choose an event")}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={es ? "Cerrar" : "Close"}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#585163] hover:bg-[#F8F7FA]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-3 border-b border-[#EEEDF2] p-4">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#585163]"
                aria-hidden="true"
              />
              <label htmlFor="chooser-search" className="visually-hidden">
                Search events
              </label>
              <input
                id="chooser-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={es ? "Buscar por nombre, lugar o condado..." : "Search by event, venue, or county..."}
                className="h-10 w-full rounded-full bg-[#F8F7FA] pl-10 pr-4 text-sm text-[#1E0A3C] placeholder:text-[#585163] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#D1410C]"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {COUNTIES.map((c) => {
                const active = county === c;
                return (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCounty(c)}
                    className={`shrink-0 cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-[#1E0A3C] text-white"
                        : "bg-[#F8F7FA] text-[#3A3247] hover:bg-[#FFF0EB]"
                    }`}
                  >
                    {c === "all" ? (es ? "Todos" : "All") : c}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto p-4">
            {filtered.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#585163]">
                {es ? "No hay eventos que coincidan." : "No matching events found."}
              </p>
            ) : (
              filtered.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => {
                    onSelect(ev);
                    onClose();
                  }}
                  className="flex w-full cursor-pointer items-center gap-3.5 rounded-2xl bg-[#F8F7FA]/65 p-2.5 text-left transition-colors hover:bg-[#FFF0EB]"
                >
                  <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl">
                    <EventMedia
                      title={ev.title}
                      imageUrl={ev.image_url}
                      imageCredit={ev.image_credit}
                      primaryCategory={ev.category[0]}
                      heightClass="h-14"
                      roundedClass="rounded-xl"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display line-clamp-1 text-sm font-bold text-[#1E0A3C]">
                      {ev.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-[#585163]">
                      {ev.org} · {ev.county}
                    </p>
                    <p className="mt-0.5 text-[11px] font-semibold text-[#D1410C]">
                      {formatEventDate(ev.start_time, locale)} · {formatEventTime(ev.start_time, locale)} · {ev.price_label}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
