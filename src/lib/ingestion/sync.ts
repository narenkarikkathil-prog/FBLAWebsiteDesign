import { createClient } from "@supabase/supabase-js";
import type { CommunityEvent } from "@/types/sunroom";
import { buildCuratedPascoHillsboroughEvents } from "@/lib/ingestion/curated-pasco-hillsborough";
import { fetchICalFeeds } from "@/lib/ingestion/ical-feed";
import { fetchTicketmasterEvents } from "@/lib/ingestion/ticketmaster";

export interface SyncReport {
  totalEvents: number;
  curatedCount: number;
  icalCount: number;
  ticketmasterCount: number;
  supabaseSynced: boolean;
  warnings: string[];
  syncedAt: string;
}

export function deduplicateEvents(events: CommunityEvent[]): CommunityEvent[] {
  const seenIds = new Set<string>();
  const seenTitleDate = new Set<string>();
  const result: CommunityEvent[] = [];
  for (const ev of events) {
    const idKey = ev.id.trim();
    const normTitle = ev.title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    const dateKey = `${normTitle}|${ev.start_time.slice(0, 10)}`;
    if (seenIds.has(idKey) || seenTitleDate.has(dateKey)) {
      continue;
    }
    seenIds.add(idKey);
    seenTitleDate.add(dateKey);
    result.push(ev);
  }
  return result.sort(
    (a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime(),
  );
}

export async function runEventSync(options?: { dryRun?: boolean }): Promise<{
  events: CommunityEvent[];
  report: SyncReport;
}> {
  const warnings: string[] = [];
  const curated = buildCuratedPascoHillsboroughEvents();

  const [icalResult, tmResult] = await Promise.all([
    fetchICalFeeds(),
    fetchTicketmasterEvents(),
  ]);

  if (icalResult.errors.length > 0) {
    warnings.push(...icalResult.errors.map((e) => `iCal notice: ${e}`));
  }
  if (tmResult.error) {
    warnings.push(`Ticketmaster notice: ${tmResult.error}`);
  } else if (tmResult.skipped) {
    warnings.push("Ticketmaster skipped (TICKETMASTER_API_KEY not configured; using seeded regional listings).");
  }

  const merged = deduplicateEvents([
    ...curated,
    ...icalResult.events,
    ...tmResult.events,
  ]);

  let supabaseSynced = false;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!options?.dryRun && url && serviceKey) {
    try {
      const admin = createClient(url, serviceKey);
      const { error } = await admin.from("events").upsert(
        merged.map((e) => ({
          id: e.id,
          title: e.title,
          org: e.org,
          description: e.description,
          category: e.category,
          audience_tags: e.audience_tags,
          access_needs: e.access_needs,
          start_time: e.start_time,
          end_time: e.end_time ?? null,
          price: e.price,
          price_label: e.price_label,
          location: e.location,
          address: e.address,
          county: e.county,
          lat: e.lat,
          lng: e.lng,
          image_url: e.image_url ?? null,
          image_credit: e.image_credit ?? null,
          source_url: e.source_url,
          signup_url: e.signup_url,
          source_type: e.source_type,
          status: e.status,
          status_note: e.status_note ?? null,
          status_updated_at: e.status_updated_at,
        })),
        { onConflict: "id" },
      );

      if (error) {
        warnings.push(`Supabase upsert error: ${error.message}`);
      } else {
        supabaseSynced = true;
      }
    } catch (err) {
      warnings.push(`Supabase sync exception: ${(err as Error).message}`);
    }
  }

  return {
    events: merged,
    report: {
      totalEvents: merged.length,
      curatedCount: curated.length,
      icalCount: icalResult.events.length,
      ticketmasterCount: tmResult.events.length,
      supabaseSynced,
      warnings,
      syncedAt: new Date().toISOString(),
    },
  };
}
