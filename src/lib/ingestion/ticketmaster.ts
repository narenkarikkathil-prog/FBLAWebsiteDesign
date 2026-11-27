/**
 * Ticketmaster Discovery API v2 Connector for Pasco & Hillsborough County, FL.
 * Uses latlong=28.18,-82.46 (Lutz/Central Pasco-Hillsborough border, 35mi radius).
 * Only called during nightly sync or CLI sync — never on client page loads.
 */

import type { CategoryKey, CommunityEvent } from "@/types/sunroom";

interface TicketmasterEventRaw {
  id: string;
  name: string;
  url: string;
  dates?: {
    start?: { dateTime?: string; localDate?: string };
    status?: { code?: string };
  };
  priceRanges?: Array<{ min?: number; max?: number }>;
  classifications?: Array<{ segment?: { name?: string } }>;
  images?: Array<{ url: string; width: number }>;
  _embedded?: {
    venues?: Array<{
      name?: string;
      city?: { name?: string };
      address?: { line1?: string };
      postalCode?: string;
      location?: { latitude?: string; longitude?: string };
    }>;
  };
}

function mapClassification(segment?: string): CategoryKey[] {
  const s = (segment ?? "").toLowerCase();
  if (s.includes("music")) return ["music"];
  if (s.includes("sports")) return ["sports"];
  if (s.includes("arts") || s.includes("theatre")) return ["arts"];
  if (s.includes("family")) return ["kids", "arts"];
  return ["music", "arts"];
}

export async function fetchTicketmasterEvents(): Promise<{
  events: CommunityEvent[];
  skipped: boolean;
  error?: string;
}> {
  const apiKey = process.env.TICKETMASTER_API_KEY;
  if (!apiKey) {
    return { events: [], skipped: true };
  }

  const endpoint = new URL("https://app.ticketmaster.com/discovery/v2/events.json");
  endpoint.searchParams.set("apikey", apiKey);
  endpoint.searchParams.set("latlong", "28.18,-82.46");
  endpoint.searchParams.set("radius", "35");
  endpoint.searchParams.set("unit", "miles");
  endpoint.searchParams.set("size", "20");
  endpoint.searchParams.set("sort", "date,asc");

  try {
    const res = await fetch(endpoint.toString(), { signal: AbortSignal.timeout(7000) });
    if (!res.ok) {
      return { events: [], skipped: false, error: `Ticketmaster HTTP ${res.status}` };
    }
    const data = await res.json();
    const rawList: TicketmasterEventRaw[] = data?._embedded?.events ?? [];

    const mapped: CommunityEvent[] = rawList.map((item) => {
      const venue = item._embedded?.venues?.[0];
      const city = venue?.city?.name ?? "Tampa";
      const isPasco = /new port richey|zephyrhills|dade city|land o|wesley chapel|hudson|holiday|trinity/i.test(city);
      const minPrice = item.priceRanges?.[0]?.min ?? 25;
      const startIso =
        item.dates?.start?.dateTime ??
        (item.dates?.start?.localDate ? `${item.dates.start.localDate}T19:00:00-05:00` : new Date().toISOString());
      const statusCode = item.dates?.status?.code;
      const status =
        statusCode === "cancelled"
          ? "cancelled"
          : statusCode === "postponed" || statusCode === "rescheduled"
            ? "postponed"
            : "active";

      const image = item.images?.find((img) => img.width >= 600)?.url ?? item.images?.[0]?.url ?? null;

      return {
        id: `tm-${item.id}`,
        title: item.name,
        org: venue?.name ?? "Tampa Bay Live Venue",
        description: `Live regional performance at ${venue?.name ?? "Tampa Bay"} synced via Ticketmaster Discovery.`,
        category: mapClassification(item.classifications?.[0]?.segment?.name),
        audience_tags: ["young_adult", "parent", "all_ages"],
        access_needs: ["wheelchair"],
        start_time: startIso,
        price: minPrice,
        price_label: minPrice === 0 ? "Free" : `From $${Math.round(minPrice)}`,
        location: venue?.name ?? "Tampa Bay Venue",
        address: `${venue?.address?.line1 ?? "Downtown"}, ${city}, FL ${venue?.postalCode ?? ""}`.trim(),
        county: isPasco ? "Pasco" : "Hillsborough",
        lat: Number(venue?.location?.latitude ?? 27.9427),
        lng: Number(venue?.location?.longitude ?? -82.4518),
        image_url: image,
        image_credit: image ? "Ticketmaster Discovery API" : null,
        source_url: item.url,
        signup_url: item.url,
        source_type: "ticketmaster",
        status,
        status_note: status !== "active" ? `Organizer updated status to ${status}.` : null,
        status_updated_at: new Date().toISOString(),
      };
    });

    return { events: mapped, skipped: false };
  } catch (err) {
    return { events: [], skipped: false, error: (err as Error).message };
  }
}
