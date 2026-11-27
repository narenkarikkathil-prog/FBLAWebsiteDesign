"use client";

import React from "react";
import { AlertCircle, X } from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";

export function StatusAlertBanner() {
  const { events, activeUser, userEvents, dismissedAlerts, dismissStatusAlert, openEventModal } = useSunroom();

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
      ? "Cancelled"
      : topAlert.status === "postponed"
        ? "Postponed"
        : "Time Changed";

  return (
    <div
      role="region"
      aria-label="Community schedule alert"
      className="border-b border-[#E6DDD1] bg-[#FFDE96]/45 px-4 py-2 text-[#2A1512]"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-2 sm:items-center">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#C93638] sm:mt-0" aria-hidden="true" />
          <p className="text-xs font-medium text-[#2A1512] sm:text-sm">
            {isSaved && (
              <span className="mr-2 inline-block rounded-full bg-[#C93638] px-2 py-0.5 text-[11px] font-semibold text-[#FAF7F2]">
                Saved
              </span>
            )}
            <strong className="font-semibold">{statusLabel}:</strong>{" "}
            <button
              type="button"
              onClick={() => openEventModal(topAlert)}
              className="font-semibold underline decoration-[#C93638]/60 underline-offset-2 hover:text-[#C93638]"
            >
              {topAlert.title}
            </button>
            {topAlert.status_note ? ` — ${topAlert.status_note}` : ""}
            {activeAlerts.length > 1 && (
              <span className="ml-2 text-xs text-[#5E433D]">
                (+{activeAlerts.length - 1} more)
              </span>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => dismissStatusAlert(topAlert)}
          aria-label={`Dismiss ${statusLabel} alert for ${topAlert.title}`}
          className="inline-flex items-center gap-1 rounded-full border border-[#D6C9B8] bg-[#FFFFFF] px-2.5 py-0.5 text-xs font-medium text-[#2A1512] hover:bg-[#F3EDE4]"
        >
          <span>Dismiss</span>
          <X className="h-3 w-3" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
