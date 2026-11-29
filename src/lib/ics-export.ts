import type { CommunityEvent } from "@/types/sunroom";

function formatIcsDate(iso: string): string {
  const d = new Date(iso);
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
export function buildEventsIcs(events: CommunityEvent[]): string {
  const nowStamp = formatIcsDate(new Date().toISOString());
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Sunroom Community Hub//FBLA 2026-2027//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];

  for (const ev of events) {
    const start = formatIcsDate(ev.start_time);
    const end = ev.end_time
      ? formatIcsDate(ev.end_time)
      : formatIcsDate(new Date(new Date(ev.start_time).getTime() + 2 * 60 * 60 * 1000).toISOString());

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
