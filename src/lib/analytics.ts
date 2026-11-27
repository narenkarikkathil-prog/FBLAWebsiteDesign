"use client";

import type { AnalyticsSnapshot } from "@/types/sunroom";

const STORAGE_KEY = "sunroom_analytics_v1";
const SESSION_START_KEY = "sunroom_session_start_v1";

const DEFAULT_SNAPSHOT: AnalyticsSnapshot = {
  pinClicks: 14,
  pinFlips: 14,
  signupClicks: 6,
  signupConfirmations: 4,
  savesCount: 9,
  pageViews: 22,
  firstInteractionMs: 2450,
  engagedSessions: 8,
  totalSessions: 9,
};

function readSnapshot(): AnalyticsSnapshot {
  if (typeof window === "undefined") return DEFAULT_SNAPSHOT;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SNAPSHOT));
      return DEFAULT_SNAPSHOT;
    }
    return { ...DEFAULT_SNAPSHOT, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SNAPSHOT;
  }
}

function writeSnapshot(snap: AnalyticsSnapshot) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snap));
  } catch {
    // ignore storage quota failures
  }
}

export function initSessionTimer() {
  if (typeof window === "undefined") return;
  if (!window.sessionStorage.getItem(SESSION_START_KEY)) {
    window.sessionStorage.setItem(SESSION_START_KEY, String(Date.now()));
    const snap = readSnapshot();
    snap.totalSessions += 1;
    snap.pageViews += 1;
    writeSnapshot(snap);
  }
}

function recordFirstInteractionIfNeeded(snap: AnalyticsSnapshot) {
  if (typeof window === "undefined") return;
  if (window.sessionStorage.getItem("sunroom_interacted")) return;
  window.sessionStorage.setItem("sunroom_interacted", "1");
  const startRaw = window.sessionStorage.getItem(SESSION_START_KEY);
  const start = startRaw ? Number(startRaw) : Date.now();
  const elapsed = Math.max(200, Date.now() - start);
  snap.firstInteractionMs = snap.firstInteractionMs
    ? Math.round((snap.firstInteractionMs + elapsed) / 2)
    : elapsed;
  snap.engagedSessions += 1;
}

export type TrackedMetricEvent =
  | "pin_click"
  | "pin_flip"
  | "signup_click"
  | "signup_confirm"
  | "save_toggle"
  | "page_view";

export function trackMetric(event: TrackedMetricEvent) {
  const snap = readSnapshot();
  if (event !== "page_view") {
    recordFirstInteractionIfNeeded(snap);
  }
  switch (event) {
    case "pin_click":
      snap.pinClicks += 1;
      break;
    case "pin_flip":
      snap.pinFlips += 1;
      break;
    case "signup_click":
      snap.signupClicks += 1;
      break;
    case "signup_confirm":
      snap.signupConfirmations += 1;
      break;
    case "save_toggle":
      snap.savesCount += 1;
      break;
    case "page_view":
      snap.pageViews += 1;
      break;
  }
  writeSnapshot(snap);
}

export function getAnalyticsSnapshot(): AnalyticsSnapshot {
  return readSnapshot();
}
