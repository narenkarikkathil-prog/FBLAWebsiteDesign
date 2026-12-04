"use client";

import React, { useEffect, useRef, useState } from "react";
import { CalendarPlus, Check, ChevronDown, Copy, Download, ExternalLink } from "lucide-react";
import type { CommunityEvent, LocaleCode } from "@/types/sunroom";
import { buildGoogleCalendarUrl } from "@/lib/ics-export";

interface LiveCalendarSyncMenuProps {
  userId: string;
  tab: "signed_up" | "starred" | "bookmarked";
  isAuthenticated: boolean;
  locale: LocaleCode;
  exportableEvents: CommunityEvent[];
  onDownloadIcs: () => void;
}

export function LiveCalendarSyncMenu({
  userId,
  tab,
  isAuthenticated,
  locale,
  exportableEvents,
  onDownloadIcs,
}: LiveCalendarSyncMenuProps) {
  const es = locale === "es";
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [locationInfo, setLocationInfo] = useState<{ origin: string; isHttpsPublic: boolean }>({
    origin: "",
    isHttpsPublic: false,
  });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const { origin, protocol, hostname } = window.location;
    const isLocal = hostname === "localhost" || hostname === "127.0.0.1" || hostname.endsWith(".local");
    setLocationInfo({
      origin,
      isHttpsPublic: protocol === "https:" && !isLocal,
    });
  }, []);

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

  const { origin, isHttpsPublic } = locationInfo;
  const hasExportableEvents = exportableEvents.length > 0;
  const feedUrl = origin
    ? `${origin}/api/calendar?userId=${encodeURIComponent(userId)}&filter=${tab}`
    : `/api/calendar?userId=${encodeURIComponent(userId)}&filter=${tab}`;
  const webcalUrl = feedUrl.replace(/^https?:\/\//, "webcal://");
  const googleSubscribeUrl = `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(feedUrl)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(feedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const handleLocalGoogleCalendar = () => {
    if (!hasExportableEvents) return;
    if (exportableEvents.length === 1) {
      window.open(buildGoogleCalendarUrl(exportableEvents[0]), "_blank", "noopener,noreferrer");
    } else {
      onDownloadIcs();
      window.open("https://calendar.google.com/calendar/r/settings/export", "_blank", "noopener,noreferrer");
    }
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full bg-[#D1410C] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#B8380A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E0A3C]"
      >
        <CalendarPlus className="h-4 w-4" aria-hidden="true" />
        <span>{es ? "Exportar calendario" : "Export Calendar"}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform duration-150 ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={es ? "Opciones de calendario" : "Calendar export options"}
          className="absolute left-0 z-30 mt-2 w-60 max-w-[calc(100vw-2rem)] rounded-2xl border border-[#EEEDF2] bg-[#FFFFFF] p-1.5 shadow-[0_12px_32px_rgba(30,10,60,0.14)] lg:left-auto lg:right-0"
        >
          {isHttpsPublic ? (
            <>
              <a
                role="menuitem"
                href={webcalUrl}
                onClick={() => setOpen(false)}
                className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#1E0A3C] transition-colors hover:bg-[#F8F7FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E0A3C]"
              >
                <span>{es ? "Apple Calendar (en vivo)" : "Apple Calendar (live)"}</span>
                <ExternalLink className="h-3.5 w-3.5 text-[#585163]" aria-hidden="true" />
              </a>

              <a
                role="menuitem"
                href={googleSubscribeUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#1E0A3C] transition-colors hover:bg-[#FFF0EB] hover:text-[#D1410C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E0A3C]"
              >
                <span>{es ? "Google Calendar (en vivo)" : "Google Calendar (live)"}</span>
                <ExternalLink className="h-3.5 w-3.5 text-[#585163]" aria-hidden="true" />
              </a>

              <button
                type="button"
                role="menuitem"
                onClick={handleCopy}
                className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#1E0A3C] transition-colors hover:bg-[#F8F7FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E0A3C]"
              >
                <span>
                  {copied ? (es ? "¡Enlace copiado!" : "Feed URL copied!") : es ? "Copiar URL del feed" : "Copy feed URL"}
                </span>
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[#585163]" aria-hidden="true" />
                )}
              </button>

              <div className="my-1 border-t border-[#EEEDF2]" />
            </>
          ) : (
            <>
              <button
                type="button"
                role="menuitem"
                disabled={!hasExportableEvents}
                onClick={() => {
                  onDownloadIcs();
                  setOpen(false);
                }}
                className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#1E0A3C] transition-colors hover:bg-[#F8F7FA] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E0A3C]"
              >
                <span>Apple Calendar (.ics)</span>
                <Download className="h-3.5 w-3.5 text-[#585163]" aria-hidden="true" />
              </button>

              <button
                type="button"
                role="menuitem"
                disabled={!hasExportableEvents}
                onClick={handleLocalGoogleCalendar}
                className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#1E0A3C] transition-colors hover:bg-[#FFF0EB] hover:text-[#D1410C] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E0A3C]"
              >
                <span>Google Calendar</span>
                <ExternalLink className="h-3.5 w-3.5 text-[#585163]" aria-hidden="true" />
              </button>

              <div className="my-1 border-t border-[#EEEDF2]" />
            </>
          )}

          <button
            type="button"
            role="menuitem"
            disabled={!hasExportableEvents}
            onClick={() => {
              onDownloadIcs();
              setOpen(false);
            }}
            className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#1E0A3C] transition-colors hover:bg-[#F8F7FA] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E0A3C]"
          >
            <span>{es ? "Descargar archivo .ics" : "Download .ics file"}</span>
            <Download className="h-3.5 w-3.5 text-[#585163]" aria-hidden="true" />
          </button>

          {isHttpsPublic && !isAuthenticated && (
            <p className="mt-1 border-t border-[#EEEDF2] px-3 pt-2 pb-1 text-[11px] leading-snug text-[#585163]">
              {es
                ? "Inicia sesión para sincronizar en vivo."
                : "Sign in to sync live across devices."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
