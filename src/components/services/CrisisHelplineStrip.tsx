"use client";

import React, { useState } from "react";
import { PhoneCall, Copy, Check, ChevronDown, ChevronUp, ShieldAlert } from "lucide-react";
import { CRISIS_HELPLINES } from "@/data/services.snapshot";
import { useSunroom } from "@/context/SunroomContext";

export function CrisisHelplineStrip() {
  const { locale, t } = useSunroom();
  const [expanded, setExpanded] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, number: string) => {
    try {
      await navigator.clipboard.writeText(number);
    } catch {
      // Fallback for restricted clipboard contexts
    }
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((cur) => (cur === id ? null : cur));
    }, 2000);
  };

  return (
    <section
      aria-label={t("crisisTitle")}
      className="mb-6 rounded-2xl border border-[#E6DDD1] bg-[#FFFFFF] px-4 py-3 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#C93638] text-[#FAF7F2]">
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-serif text-sm font-semibold text-[#2A1512] sm:text-base">
              {t("crisisTitle")}
            </h2>
            <p className="text-xs text-[#5E433D]">{t("crisisSubtitle")}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {CRISIS_HELPLINES.slice(0, 2).map((line) => (
            <button
              key={line.id}
              type="button"
              onClick={() => void handleCopy(line.id, line.number)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#E2D7C8] bg-[#FAF7F2] px-3 py-1.5 text-xs font-semibold text-[#2A1512] transition-colors hover:border-[#C93638] hover:bg-[#FFDE96]/40"
            >
              <PhoneCall className="h-3.5 w-3.5 text-[#C93638]" aria-hidden="true" />
              <span>{line.number}</span>
              <span className="hidden text-[#5E433D] sm:inline">
                · {line.id === "helpline-988" ? "Crisis" : "211 Tampa Bay"}
              </span>
              {copiedId === line.id ? (
                <Check className="h-3.5 w-3.5 text-[#188038]" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-[#5E433D]" aria-hidden="true" />
              )}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[#E2D7C8] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#2A1512] hover:bg-[#F3EDE4]"
          >
            <span>{expanded ? (locale === "es" ? "Ocultar" : "Hide All") : (locale === "es" ? "Ver Todas (4)" : "All 4 Helplines")}</span>
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <div aria-live="polite" role="status" className="sr-only">
        {copiedId ? `${t("copied")} ${CRISIS_HELPLINES.find((h) => h.id === copiedId)?.number ?? ""}` : ""}
      </div>

      {expanded && (
        <div className="mt-3 grid gap-3 border-t border-[#EFE8DC] pt-3 sm:grid-cols-2 lg:grid-cols-4">
          {CRISIS_HELPLINES.map((line) => (
            <div
              key={line.id}
              className="flex flex-col justify-between rounded-xl border border-[#E6DDD1] bg-[#FAF7F2] p-3"
            >
              <div>
                <span className="inline-block rounded-full bg-[#FFDE96] px-2 py-0.5 text-[11px] font-semibold text-[#2A1512]">
                  {line.availability}
                </span>
                <h3 className="mt-1.5 font-serif text-sm font-semibold text-[#2A1512]">
                  {locale === "es" ? line.name_es : line.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#5E433D]">
                  {locale === "es" ? line.description_es : line.description}
                </p>
              </div>
              <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#E6DDD1] pt-2">
                <span className="font-mono text-sm font-bold text-[#C93638]">{line.number}</span>
                <button
                  type="button"
                  onClick={() => void handleCopy(line.id, line.number)}
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-full bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#2A1512] ring-1 ring-[#E2D7C8] hover:ring-[#C93638]"
                >
                  {copiedId === line.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#188038]" aria-hidden="true" />
                      <span>{t("copied")}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t("copyNumber")}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
