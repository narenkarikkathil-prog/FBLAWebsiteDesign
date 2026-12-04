"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, Copy, ExternalLink, RefreshCw } from "lucide-react";
import type { LocaleCode } from "@/types/sunroom";

interface LiveCalendarSyncMenuProps {
  userId: string;
  tab: "signed_up" | "starred" | "bookmarked";
  isAuthenticated: boolean;
  locale: LocaleCode;
}

export function LiveCalendarSyncMenu({
  userId,
  tab,
  isAuthenticated,
  locale,
}: LiveCalendarSyncMenuProps) {
  const es = locale === "es";
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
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

  const feedUrl = origin
    ? `${origin}/api/calendar?userId=${encodeURIComponent(userId)}&filter=${tab}`
    : `/api/calendar?userId=${encodeURIComponent(userId)}&filter=${tab}`;
  const webcalUrl = feedUrl.replace(/^https?:\/\//, "webcal://");
  const googleSubscribeUrl = `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcalUrl)}`;
  const isLocal = origin.includes("localhost") || origin.includes("127.0.0.1");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(feedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[#EEEDF2] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#3A3247] transition-colors hover:border-[#1E0A3C]/30 hover:bg-[#F8F7FA] hover:text-[#1E0A3C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E0A3C]"
      >
        <RefreshCw className="h-3.5 w-3.5 text-[#D1410C]" aria-hidden="true" />
        <span>{es ? "Sincronizar" : "Live sync"}</span>
      </button>

      {open && (
        <div
          role="menu"
          aria-label={es ? "Suscripción de calendario en vivo" : "Live calendar subscription"}
          className="absolute right-0 z-30 mt-2 w-68 rounded-2xl border border-[#EEEDF2] bg-[#FFFFFF] p-2 shadow-[0_12px_32px_rgba(30,10,60,0.14)]"
        >
          <p className="px-2.5 pt-1 pb-2 text-[11px] font-medium text-[#585163]">
            {isAuthenticated
              ? es
                ? "Suscripción en vivo para esta pestaña:"
                : "Subscribe to a live feed for this tab:"
              : es
                ? "Inicia sesión para sincronizar tus eventos en vivo."
                : "Sign in to sync your saved events live across devices."}
          </p>

          <a
            role="menuitem"
            href={webcalUrl}
            onClick={() => setOpen(false)}
            className="flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold text-[#1E0A3C] transition-colors hover:bg-[#F8F7FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E0A3C]"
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
            className="flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold text-[#1E0A3C] transition-colors hover:bg-[#FFF0EB] hover:text-[#D1410C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E0A3C]"
          >
            <span>{es ? "Google Calendar (en vivo)" : "Google Calendar (live)"}</span>
            <ExternalLink className="h-3.5 w-3.5 text-[#585163]" aria-hidden="true" />
          </a>

          <button
            type="button"
            role="menuitem"
            onClick={handleCopy}
            className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-semibold text-[#1E0A3C] transition-colors hover:bg-[#F8F7FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E0A3C]"
          >
            <span>{copied ? (es ? "¡Enlace copiado!" : "Feed URL copied!") : es ? "Copiar URL del feed" : "Copy feed URL"}</span>
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-[#585163]" aria-hidden="true" />
            )}
          </button>

          {isLocal && (
            <p className="mt-1 border-t border-[#EEEDF2] px-2.5 pt-2 text-[11px] leading-snug text-[#585163]">
              {es
                ? "Nota: Google Calendar requiere una URL pública HTTPS; Apple Calendar funciona localmente."
                : "Note: Google Calendar requires a public HTTPS URL; Apple Calendar works locally."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
