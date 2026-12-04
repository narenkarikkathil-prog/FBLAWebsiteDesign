import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import type { CommunityEvent } from "@/types/sunroom";
import snapshotData from "@/data/events.snapshot.json";
import { buildEventsIcs } from "@/lib/ics-export";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function icsResponse(body: string) {
  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="sunroom-calendar.ics"',
      "Cache-Control": "no-cache, no-store, must-revalidate",
    },
  });
}

export async function GET(req: NextRequest) {
  const userId = req.nextUrl.searchParams.get("userId")?.trim() ?? "";
  const filter = req.nextUrl.searchParams.get("filter")?.trim() ?? "signed_up";

  const calendarLabel =
    filter === "starred"
      ? "Sunroom · Starred"
      : filter === "bookmarked"
        ? "Sunroom · Bookmarked"
        : filter === "all"
          ? "Sunroom · All Saved"
          : "Sunroom · Signed Up";

  try {
    const admin = getAdminClient();
    if (!admin || !UUID_REGEX.test(userId)) {
      return icsResponse(buildEventsIcs([], calendarLabel));
    }

    const { data: userEvents } = await admin
      .from("user_events")
      .select("event_id, signed_up, starred, bookmarked")
      .eq("user_id", userId);

    const matchingIds = (userEvents ?? [])
      .filter((row) => {
        if (filter === "starred") return Boolean(row.starred);
        if (filter === "bookmarked") return Boolean(row.bookmarked);
        if (filter === "all") return Boolean(row.signed_up || row.starred || row.bookmarked);
        return Boolean(row.signed_up);
      })
      .map((row) => String(row.event_id));

    if (matchingIds.length === 0) {
      return icsResponse(buildEventsIcs([], calendarLabel));
    }

    const { data: dbEvents } = await admin
      .from("events")
      .select("*")
      .in("id", matchingIds);

    const byId = new Map<string, CommunityEvent>();
    for (const ev of (dbEvents ?? []) as CommunityEvent[]) {
      byId.set(ev.id, ev);
    }
    const snapshotEvents = (snapshotData as { events: CommunityEvent[] }).events ?? [];
    for (const ev of snapshotEvents) {
      if (matchingIds.includes(ev.id) && !byId.has(ev.id)) {
        byId.set(ev.id, ev);
      }
    }

    const matchedEvents = Array.from(byId.values()).sort(
      (a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime(),
    );

    return icsResponse(buildEventsIcs(matchedEvents, calendarLabel));
  } catch {
    return icsResponse(buildEventsIcs([], calendarLabel));
  }
}
