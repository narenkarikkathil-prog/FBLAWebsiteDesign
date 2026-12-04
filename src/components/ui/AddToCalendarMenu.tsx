"use client";

import React, { useEffect, useRef, useState } from "react";
import { CalendarPlus, ExternalLink, Download } from "lucide-react";
import type { CommunityEvent, LocaleCode } from "@/types/sunroom";
import { buildGoogleCalendarUrl, downloadSingleEventIcs } from "@/lib/ics-export";

interface AddToCalendarMenuProps {
  event: CommunityEvent;
  locale: LocaleCode;
  /** Compact icon-only button for tight card rows, or labeled pill for modals */
  compact?: boolean;
  align?: "left" | "right";
}

export function AddToCalendarMenu({
  event,
  locale,
  compact = false,
  align = "right",
}: AddToCalendarMenuProps) {
  const es = locale === "es";
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const label = es ? "Añadir al calendario" : "Add to calendar";

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={label}
        title={label}
        className={
          compact
            ? "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#EEEDF2] bg-[#F8F7FA] text-[#3A3247] transition-colors hover:border-[#1E0A3C] hover:text-[#1E0A3C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E0A3C]"
            : "inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[#EEEDF2] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#1E0A3C] shadow-xs transition-all duration-150 hover:border-[#1E0A3C]/40 hover:bg-[#F8F7FA] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E0A3C] sm:text-sm"
        }
      >
        <CalendarPlus className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} aria-hidden="true" />
        {!compact && <span>{es ? "Calendario" : "Calendar"}</span>}
      </button>

      {open && (
        <div
          role="menu"
          aria-label={label}
          className={`absolute z-30 mt-1.5 w-48 max-w-[calc(100vw-2rem)] rounded-2xl border border-[#EEEDF2] bg-[#FFFFFF] p-1.5 shadow-[0_10px_28px_rgba(30,10,60,0.14)] ${
            align === "left" ? "left-0" : "left-0 sm:left-auto sm:right-0"
          }`}
        >
          <a
            role="menuitem"
            href={buildGoogleCalendarUrl(event)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#1E0A3C] transition-colors hover:bg-[#FFF0EB] hover:text-[#D1410C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E0A3C]"
          >
            <span>Google Calendar</span>
            <ExternalLink className="h-3.5 w-3.5 text-[#585163]" aria-hidden="true" />
          </a>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              downloadSingleEventIcs(event);
              setOpen(false);
            }}
            className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#1E0A3C] transition-colors hover:bg-[#F8F7FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E0A3C]"
          >
            <span>Apple Calendar (.ics)</span>
            <Download className="h-3.5 w-3.5 text-[#585163]" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
