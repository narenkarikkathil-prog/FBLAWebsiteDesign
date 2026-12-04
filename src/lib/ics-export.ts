import type { CommunityEvent } from "@/types/sunroom";
import { normalizeTampaBayDate } from "@/lib/time";

function formatIcsDate(iso: string): string {
  const d = normalizeTampaBayDate(iso) ?? new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return "20261201T120000Z";
  }
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

/**
 * Generates an RFC 5545 .ics calendar payload for offline/local calendar import.
 */
export function buildEventsIcs(
  events: CommunityEvent[],
  calendarName = "Sunroom Community Calendar",
): string {
  const nowStamp = formatIcsDate(new Date().toISOString());
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Sunroom Community Hub//FBLA 2026-2027//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeIcsText(calendarName)}`,
    "X-WR-TIMEZONE:America/New_York",
    "REFRESH-INTERVAL;VALUE=DURATION:PT1H",
    "X-PUBLISHED-TTL:PT1H",
  ];

  for (const ev of events) {
    const startMs = (normalizeTampaBayDate(ev.start_time) ?? new Date(ev.start_time)).getTime();
    const start = formatIcsDate(ev.start_time);
    const end = ev.end_time
      ? formatIcsDate(ev.end_time)
      : formatIcsDate(new Date(startMs + 2 * 60 * 60 * 1000).toISOString());

    lines.push(
      "BEGIN:VEVENT",
      `UID:${escapeIcsText(ev.id)}@sunroom.community`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:${escapeIcsText(ev.title)}`,
      `LOCATION:${escapeIcsText(`${ev.location}, ${ev.address}`)}`,
      `DESCRIPTION:${escapeIcsText(`${ev.org} — ${ev.description} (${ev.price_label})`)}`,
      "END:VEVENT",
    );
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

export function downloadEventsIcs(events: CommunityEvent[], filename = "sunroom-community-guide.ics"): void {
  if (typeof window === "undefined" || events.length === 0) return;
  const payload = buildEventsIcs(events);
  const blob = new Blob([payload], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Builds a Google Calendar "Add event" template URL for a single event.
 */
export function buildGoogleCalendarUrl(ev: CommunityEvent): string {
  const startDate = normalizeTampaBayDate(ev.start_time) ?? new Date(ev.start_time);
  const startMs = Number.isNaN(startDate.getTime()) ? Date.now() : startDate.getTime();
  const start = formatIcsDate(ev.start_time);
  const end = ev.end_time
    ? formatIcsDate(ev.end_time)
    : formatIcsDate(new Date(startMs + 2 * 60 * 60 * 1000).toISOString());

  const details = [
    `${ev.org} — ${ev.description}`,
    ev.price_label ? `Price: ${ev.price_label}` : "",
    ev.signup_url ? `Event page: ${ev.signup_url}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: ev.title,
    dates: `${start}/${end}`,
    location: `${ev.location}, ${ev.address}`,
    details,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/**
 * Downloads a single-event .ics file (opens in Apple Calendar, Outlook, etc.).
 */
export function downloadSingleEventIcs(ev: CommunityEvent): void {
  const slug = ev.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  downloadEventsIcs([ev], `${slug || "sunroom-event"}.ics`);
}
