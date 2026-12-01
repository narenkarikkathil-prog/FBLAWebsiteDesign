"use client";

import React from "react";
import { AlertCircle, X } from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";

export function StatusAlertBanner() {
  const { events, activeUser, userEvents, dismissedAlerts, dismissStatusAlert, openEventModal, signupFlowActive, locale } = useSunroom();
  const es = locale === "es";

  if (signupFlowActive) return null;

  const savedSet = new Set(
    userEvents
      .filter((ue) => ue.user_id === activeUser.id && (ue.signed_up || ue.starred || ue.bookmarked))
      .map((ue) => ue.event_id),
  );

  const dismissedSet = new Set(
    dismissedAlerts.map((d) => `${d.event_id}|${d.status_version}`),
  );

  const activeAlerts = events
    .filter((ev) => ev.status !== "active")
    .filter((ev) => !dismissedSet.has(`${ev.id}|${ev.status_updated_at}`))
    .sort((a, b) => {
      const aSaved = savedSet.has(a.id) ? 1 : 0;
      const bSaved = savedSet.has(b.id) ? 1 : 0;
      return bSaved - aSaved;
    });

  if (activeAlerts.length === 0) return null;

  const topAlert = activeAlerts[0];
  const isSaved = savedSet.has(topAlert.id);
  const statusLabel =
    topAlert.status === "cancelled"
      ? es
        ? "Cancelado"
        : "Cancelled"
      : topAlert.status === "postponed"
        ? es
          ? "Pospuesto"
          : "Postponed"
        : es
          ? "Cambio de Hora"
          : "Time Changed";

  return (
    <div
      role="region"
      aria-label="Community schedule alert"
      className="w-full border-b border-[#F3E5B8] bg-[#FFF8E6] px-4 py-1.5 text-[#1E0A3C]"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#D1410C]" aria-hidden="true" />
          <p className="truncate text-xs font-medium text-[#1E0A3C] sm:text-[13px]">
            {isSaved && (
              <span className="mr-1.5 inline-block rounded bg-[#D1410C] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                {es ? "Guardado" : "Saved"}
              </span>
            )}
            <span className="font-semibold">{statusLabel}:</span>{" "}
            <button
              type="button"
              onClick={() => openEventModal(topAlert)}
              className="cursor-pointer font-semibold underline decoration-[#1E0A3C]/40 underline-offset-2 hover:text-[#D1410C] hover:decoration-[#D1410C]"
            >
              {topAlert.title}
            </button>
            {topAlert.status_note ? (
              <span className="hidden text-[#585163] md:inline"> — {topAlert.status_note}</span>
            ) : null}
            {activeAlerts.length > 1 && (
              <span className="ml-2 text-xs text-[#716B7A]">
                (+{activeAlerts.length - 1} {es ? "más" : "more"})
              </span>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => dismissStatusAlert(topAlert)}
          aria-label={`Dismiss ${statusLabel} alert for ${topAlert.title}`}
          className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#585163] transition-colors hover:bg-[#1E0A3C]/5 hover:text-[#1E0A3C]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
