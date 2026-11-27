"use client";

import React from "react";
import { AlertTriangle, X } from "lucide-react";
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
      className="border-b-2 border-[#2A1512] bg-[#FFDE96] px-4 py-2.5 text-[#2A1512]"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 sm:items-center">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#C93638] sm:mt-0" aria-hidden="true" />
          <p className="text-sm font-medium text-[#2A1512]">
            {isSaved && (
              <span className="mr-2 inline-block rounded-full border border-[#2A1512] bg-[#C93638] px-2 py-0.5 text-xs font-bold text-[#F6FFEA]">
                Your Saved Pin
              </span>
            )}
            <strong className="font-bold">{statusLabel}:</strong>{" "}
            <button
              type="button"
              onClick={() => openEventModal(topAlert)}
              className="font-bold underline decoration-[#C93638] underline-offset-2 hover:text-[#C93638]"
            >
              {topAlert.title}
            </button>
            {topAlert.status_note ? ` — ${topAlert.status_note}` : ""}
            {activeAlerts.length > 1 && (
              <span className="ml-2 text-xs font-semibold text-[#4D2C26]">
                (+{activeAlerts.length - 1} more schedule update{activeAlerts.length - 1 > 1 ? "s" : ""})
              </span>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => dismissStatusAlert(topAlert)}
          aria-label={`Dismiss ${statusLabel} alert for ${topAlert.title}`}
          className="inline-flex items-center gap-1 rounded-full border-2 border-[#2A1512] bg-[#FFFDF5] px-3 py-1 text-xs font-bold text-[#2A1512] hover:bg-[#FA855A]"
        >
          <span>Dismiss</span>
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
