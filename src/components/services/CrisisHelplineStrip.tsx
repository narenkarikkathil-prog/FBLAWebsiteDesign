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
      className="rounded-xl bg-[#F8F7FA] px-4 py-2.5 text-[#3A3247]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#D1410C]/10 text-[#D1410C]">
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="flex flex-wrap items-baseline gap-x-2">
            <h2 className="font-display text-xs font-bold uppercase tracking-wide text-[#1E0A3C]">
              {t("crisisTitle")}
            </h2>
            <p className="text-xs text-[#585163]">{t("crisisSubtitle")}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {CRISIS_HELPLINES.slice(0, 2).map((line) => (
            <button
              key={line.id}
              type="button"
              onClick={() => void handleCopy(line.id, line.number)}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-[#FFFFFF] px-2.5 text-xs font-semibold text-[#1E0A3C] shadow-2xs transition-colors hover:bg-[#FFF0EB] hover:text-[#D1410C]"
            >
              <PhoneCall className="h-3 w-3 text-[#D1410C]" aria-hidden="true" />
              <span>{line.number}</span>
              <span className="hidden text-[#585163] sm:inline">
                · {line.id === "helpline-988" ? "Crisis" : "211 Tampa Bay"}
              </span>
              {copiedId === line.id ? (
                <Check className="h-3 w-3 text-[#0F766E]" aria-hidden="true" />
              ) : (
                <Copy className="h-3 w-3 text-[#716B7A]" aria-hidden="true" />
              )}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-[#585163] transition-colors hover:bg-[#FFFFFF] hover:text-[#1E0A3C]"
          >
            <span>
              {expanded
                ? locale === "es"
                  ? "Ocultar"
                  : "Hide"
                : locale === "es"
                  ? "Ver Todas (4)"
                  : "All 4 Helplines"}
            </span>
            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      <div aria-live="polite" role="status" className="sr-only">
        {copiedId ? `${t("copied")} ${CRISIS_HELPLINES.find((h) => h.id === copiedId)?.number ?? ""}` : ""}
      </div>

      {expanded && (
        <div className="mt-3 grid gap-3 border-t border-[#EEEDF2] pt-3 sm:grid-cols-2 lg:grid-cols-4">
          {CRISIS_HELPLINES.map((line) => (
            <div
              key={line.id}
              className="flex flex-col justify-between rounded-lg bg-[#FFFFFF] p-3 shadow-2xs"
            >
              <div>
                <span className="inline-block rounded bg-[#FFF0EB] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#D1410C]">
                  {line.availability}
                </span>
                <h3 className="mt-1.5 font-display text-sm font-bold text-[#1E0A3C]">
                  {locale === "es" ? line.name_es : line.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#585163]">
                  {locale === "es" ? line.description_es : line.description}
                </p>
              </div>
              <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#EEEDF2] pt-2">
                <span className="font-mono text-sm font-bold text-[#D1410C]">{line.number}</span>
                <button
                  type="button"
                  onClick={() => void handleCopy(line.id, line.number)}
                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md bg-[#F8F7FA] px-2.5 text-xs font-semibold text-[#1E0A3C] hover:bg-[#FFF0EB] hover:text-[#D1410C]"
                >
                  {copiedId === line.id ? (
                    <>
                      <Check className="h-3 w-3 text-[#0F766E]" aria-hidden="true" />
                      <span>{t("copied")}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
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
