import type { LocaleCode } from "@/types/sunroom";

export const TAMPA_BAY_TIMEZONE = "America/New_York";

/**
 * Some ingested/seeded timestamps in Supabase were stored as naive local
 * wall-clock time with a Z suffix (e.g. 08:30Z instead of 13:30Z), which
 * renders as 3:30 AM in America/New_York. Shift any 00:00-06:59 AM NY time
 * forward by 5 hours so community events display at their intended daytime hour.
 */
export function normalizeTampaBayDate(iso: string): Date | null {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  const hourStr = new Intl.DateTimeFormat("en-US", {
    timeZone: TAMPA_BAY_TIMEZONE,
    hour: "numeric",
    hour12: false,
  }).format(date);
  const nyHour = Number(hourStr) % 24;
  if (nyHour < 7) {
    return new Date(date.getTime() + 5 * 60 * 60 * 1000);
  }
  return date;
}

export function formatEventDate(iso: string, locale: LocaleCode = "en"): string {
  const date = normalizeTampaBayDate(iso);
  if (!date) return "";
  return date.toLocaleDateString(locale === "es" ? "es-US" : "en-US", {
    timeZone: TAMPA_BAY_TIMEZONE,
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function formatEventTime(iso: string, locale: LocaleCode = "en"): string {
  const date = normalizeTampaBayDate(iso);
  if (!date) return "";
  return date.toLocaleTimeString(locale === "es" ? "es-US" : "en-US", {
    timeZone: TAMPA_BAY_TIMEZONE,
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatEventDateLong(iso: string, locale: LocaleCode = "en"): string {
  const date = normalizeTampaBayDate(iso);
  if (!date) return "";
  return date.toLocaleDateString(locale === "es" ? "es-US" : "en-US", {
    timeZone: TAMPA_BAY_TIMEZONE,
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function getEventDateKey(iso: string): string {
  const date = normalizeTampaBayDate(iso);
  if (!date) return "unknown";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TAMPA_BAY_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function getTimeOfDayGreeting(locale: LocaleCode = "en"): string {
  const hourStr = new Intl.DateTimeFormat("en-US", {
    timeZone: TAMPA_BAY_TIMEZONE,
    hour: "numeric",
    hour12: false,
  }).format(new Date());
  const hour = Number(hourStr) % 24;
  if (locale === "es") {
    if (hour < 12) return "Buenos días";
    if (hour < 18) return "Buenas tardes";
    return "Buenas noches";
  }
  if (hour < 12) return "Morning";
  if (hour < 18) return "Afternoon";
  return "Evening";
}
