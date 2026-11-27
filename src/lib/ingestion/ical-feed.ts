/**
 * Lightweight RFC 5545 iCal (.ics) feed parser for county/library calendars
 * (e.g., Pasco County Libraries, HCPLC, municipal feeds).
 */

import type { CategoryKey, CommunityEvent } from "@/types/sunroom";

export interface ICalSourceConfig {
  id: string;
  name: string;
  url: string;
  county: "Pasco" | "Hillsborough";
  defaultCategories: CategoryKey[];
  defaultLocation: string;
  defaultAddress: string;
  lat: number;
  lng: number;
}

export const REGIONAL_ICAL_SOURCES: ICalSourceConfig[] = [
  {
    id: "pasco-libraries",
    name: "Pasco County Public Library Cooperative",
    url: "https://www.pascolibraries.org/events/?ical=1",
    county: "Pasco",
    defaultCategories: ["learning", "kids"],
    defaultLocation: "Pasco County Library Branch",
    defaultAddress: "2818 Collier Pkwy, Land O' Lakes, FL 34639",
    lat: 28.2169,
    lng: -82.4596,
  },
  {
    id: "hcplc-libraries",
    name: "Hillsborough County Public Library Cooperative (HCPLC)",
    url: "https://hcplc.org/events/feed/ical",
    county: "Hillsborough",
    defaultCategories: ["learning", "arts"],
    defaultLocation: "John F. Germany Public Library",
    defaultAddress: "900 N Ashley Dr, Tampa, FL 33602",
    lat: 27.9519,
    lng: -82.4603,
  },
];

function parseICalDate(raw: string): string {
  const cleaned = raw.trim().replace(/^.*:/, "");
  const match = cleaned.match(/^(\d{4})(\d{2})(\d{2})T?(\d{2})?(\d{2})?(\d{2})?(Z)?$/);
  if (!match) return new Date().toISOString();
  const [, y, m, d, hh = "10", mm = "00", ss = "00", z] = match;
  const iso = `${y}-${m}-${d}T${hh}:${mm}:${ss}${z ? "Z" : "-05:00"}`;
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
}

function unescapeICalText(text: string): string {
  return text
    .replace(/\\n/g, " ")
    .replace(/\\,/g, ",")
    .replace(/\\;/g, ";")
    .trim();
}

export function parseICalString(icsText: string, source: ICalSourceConfig): CommunityEvent[] {
  const unfolded = icsText.replace(/\r?\n[ \t]/g, "");
  const blocks = unfolded.split("BEGIN:VEVENT").slice(1);
  const events: CommunityEvent[] = [];

  for (const block of blocks) {
    const endIdx = block.indexOf("END:VEVENT");
    const body = endIdx >= 0 ? block.slice(0, endIdx) : block;
    const lines = body.split(/\r?\n/);
    const map: Record<string, string> = {};

    for (const line of lines) {
      const colonIdx = line.indexOf(":");
      if (colonIdx <= 0) continue;
      const key = line.slice(0, colonIdx).split(";")[0].toUpperCase();
      const value = line.slice(colonIdx + 1);
      map[key] = value;
    }

    if (!map.SUMMARY || !map.DTSTART) continue;

    const uid = map.UID ? map.UID.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24) : `${Date.now()}`;
    const start_time = parseICalDate(map.DTSTART);
    const end_time = map.DTEND ? parseICalDate(map.DTEND) : undefined;
    const url = map.URL || source.url;

    events.push({
      id: `ical-${source.id}-${uid}`,
      title: unescapeICalText(map.SUMMARY),
      org: source.name,
      description: map.DESCRIPTION
        ? unescapeICalText(map.DESCRIPTION).slice(0, 320)
        : `Community program hosted by ${source.name}.`,
      category: source.defaultCategories,
      audience_tags: ["all_ages", "student"],
      access_needs: ["wheelchair"],
      start_time,
      end_time,
      price: 0,
      price_label: "Free",
      location: map.LOCATION ? unescapeICalText(map.LOCATION) : source.defaultLocation,
      address: map.LOCATION ? unescapeICalText(map.LOCATION) : source.defaultAddress,
      county: source.county,
      lat: source.lat,
      lng: source.lng,
      image_url: null,
      image_credit: null,
      source_url: url,
      signup_url: url,
      source_type: "ical",
      status: "active",
      status_note: null,
      status_updated_at: new Date().toISOString(),
    });
  }

  return events;
}

export async function fetchICalFeeds(): Promise<{ events: CommunityEvent[]; errors: string[] }> {
  const allEvents: CommunityEvent[] = [];
  const errors: string[] = [];

  for (const src of REGIONAL_ICAL_SOURCES) {
    try {
      const res = await fetch(src.url, { signal: AbortSignal.timeout(5000) });
      if (!res.ok) {
        errors.push(`${src.name}: HTTP ${res.status}`);
        continue;
      }
      const text = await res.text();
      if (!text.includes("BEGIN:VCALENDAR")) {
        errors.push(`${src.name}: Feed did not return iCal format`);
        continue;
      }
      allEvents.push(...parseICalString(text, src));
    } catch (err) {
      errors.push(`${src.name}: ${(err as Error).message}`);
    }
  }

  return { events: allEvents, errors };
}
