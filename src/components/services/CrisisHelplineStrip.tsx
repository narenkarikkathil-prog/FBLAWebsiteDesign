"use client";

import React, { useState } from "react";
import { PhoneCall, Copy, Check, ChevronDown, ChevronUp } from "lucide-react";
import { CRISIS_HELPLINES } from "@/data/services.snapshot";
import { useSunroom } from "@/context/SunroomContext";

export function CrisisHelplineStrip() {
  const { locale, t } = useSunroom();
  const [expanded, setExpanded] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const es = locale === "es";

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
      aria-label={es ? "¿Necesitas ayuda ahora?" : "Need help now?"}
      className="no-print"
    >
      <div className="inline-flex flex-wrap items-center gap-2 rounded-2xl bg-[#FFF0EB]/75 px-3.5 py-2 text-[#3A3247]">
        <span className="text-xs font-semibold text-[#1E0A3C]">
          {es ? "¿Necesitas ayuda ahora?" : "Need help now?"}
        </span>

        {CRISIS_HELPLINES.slice(0, 2).map((line) => (
          <button
            key={line.id}
            type="button"
            onClick={() => void handleCopy(line.id, line.number)}
            aria-label={
              es
                ? `Copiar ${line.number} (${line.id === "helpline-988" ? "Crisis" : "211 Tampa Bay"})`
                : `Copy ${line.number} (${line.id === "helpline-988" ? "Crisis" : "211 Tampa Bay"})`
            }
            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#1E0A3C] shadow-[0_1px_4px_rgba(30,10,60,0.06)] transition-colors hover:text-[#D1410C]"
          >
            <PhoneCall className="h-3 w-3 text-[#D1410C]" aria-hidden="true" />
            <span>{line.number}</span>
            <span className="text-[#585163]">
              {line.id === "helpline-988" ? "Crisis" : "211"}
            </span>
            {copiedId === line.id ? (
              <Check className="h-3 w-3 text-[#0F766E]" aria-hidden="true" />
            ) : (
              <Copy className="h-3 w-3 text-[#585163]" aria-hidden="true" />
            )}
          </button>
        ))}

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-full px-2.5 text-xs font-semibold text-[#585163] transition-colors hover:bg-[#FFFFFF] hover:text-[#1E0A3C]"
        >
          <span>
            {expanded
              ? es
                ? "Cerrar"
                : "Less"
              : es
                ? "Más líneas"
                : "More lines"}
          </span>
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      <div aria-live="polite" role="status" className="sr-only">
        {copiedId ? `${t("copied")} ${CRISIS_HELPLINES.find((h) => h.id === copiedId)?.number ?? ""}` : ""}
      </div>

      {expanded && (
        <div className="mt-3 grid gap-3 rounded-2xl bg-[#FFF0EB]/55 p-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {CRISIS_HELPLINES.map((line) => (
            <div
              key={line.id}
              className="flex flex-col justify-between rounded-xl bg-[#FFFFFF] p-3.5 shadow-[0_2px_8px_rgba(30,10,60,0.05)]"
            >
              <div>
                <span className="inline-block rounded-full bg-[#FFF0EB] px-2.5 py-0.5 text-[10px] font-semibold text-[#D1410C]">
                  {line.availability}
                </span>
                <h3 className="mt-2 font-display text-sm font-bold text-[#1E0A3C]">
                  {es ? line.name_es : line.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#585163]">
                  {es ? line.description_es : line.description}
                </p>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2 pt-2">
                <span className="font-mono text-sm font-bold text-[#D1410C]">{line.number}</span>
                <button
                  type="button"
                  onClick={() => void handleCopy(line.id, line.number)}
                  className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-full bg-[#F8F7FA] px-3 text-xs font-semibold text-[#1E0A3C] hover:bg-[#FFF0EB] hover:text-[#D1410C]"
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
