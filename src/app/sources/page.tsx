"use client";

import React, { useMemo, useState } from "react";
import { ExternalLink, Search } from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";
import type { SourceType } from "@/types/sunroom";

export default function SourcesPage() {
  const { events, syncedAt } = useSunroom();
  const [sourceFilter, setSourceFilter] = useState<SourceType | "all">("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events.filter((ev) => {
      if (sourceFilter !== "all" && ev.source_type !== sourceFilter) return false;
      if (q) {
        const hay = `${ev.title} ${ev.org} ${ev.source_url} ${ev.county}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [events, sourceFilter, query]);

  const counts = useMemo(() => {
    return {
      hand_curated: events.filter((e) => e.source_type === "hand_curated").length,
      ical: events.filter((e) => e.source_type === "ical").length,
      ticketmaster: events.filter((e) => e.source_type === "ticketmaster").length,
    };
  }, [events]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <section className="editorial-panel mb-8 p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C93638]">
          FBLA Citations &amp; Media Attribution
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-[#2A1512] sm:text-4xl">
          Verified Event &amp; Art Sources
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-[#5E433D]">
          Every listing links directly to an official Pasco or Hillsborough County community calendar, church site, senior center, support organization, library cooperative, or Ticketmaster venue. Snapshot synced:{" "}
          <strong className="text-[#2A1512]">
            {new Date(syncedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
          </strong>.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-[#E6DDD1] bg-[#FAF7F2] p-4">
            <p className="text-xs font-semibold uppercase text-[#5E433D]">Total Cited Pins</p>
            <p className="mt-1 font-serif text-3xl font-semibold text-[#C93638]">{events.length}</p>
          </div>
          <div className="rounded-2xl border border-[#E6DDD1] bg-[#FAF7F2] p-4">
            <p className="text-xs font-semibold uppercase text-[#5E433D]">Hand-Curated Local</p>
            <p className="mt-1 font-serif text-3xl font-semibold text-[#2A1512]">{counts.hand_curated}</p>
          </div>
          <div className="rounded-2xl border border-[#E6DDD1] bg-[#FAF7F2] p-4">
            <p className="text-xs font-semibold uppercase text-[#5E433D]">Library iCal Feeds</p>
            <p className="mt-1 font-serif text-3xl font-semibold text-[#2A1512]">{counts.ical}</p>
          </div>
          <div className="rounded-2xl border border-[#E6DDD1] bg-[#FAF7F2] p-4">
            <p className="text-xs font-semibold uppercase text-[#5E433D]">Custom SVG Artwork</p>
            <p className="mt-1 font-serif text-3xl font-semibold text-[#2A1512]">8 / 8 Original</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#EFE8DC] pt-4">
          <div className="relative min-w-[220px] flex-1">
            <label htmlFor="sources-search" className="visually-hidden">
              Search cited sources
            </label>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5E433D]" aria-hidden="true" />
            <input
              id="sources-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by organization, event, or URL..."
              className="w-full rounded-full border border-[#D6C9B8] bg-[#FAF7F2] py-2 pl-10 pr-4 text-sm text-[#2A1512]"
            />
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by ingestion source">
            {(
              [
                { key: "all", label: "All Sources" },
                { key: "hand_curated", label: "Hand-Curated" },
                { key: "ical", label: "Library iCal" },
                { key: "ticketmaster", label: "Ticketmaster" },
              ] as const
            ).map((f) => (
              <button
                key={f.key}
                type="button"
                aria-pressed={sourceFilter === f.key}
                onClick={() => setSourceFilter(f.key)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
                  sourceFilter === f.key
                    ? "border-[#C93638] bg-[#C93638] text-[#FAF7F2]"
                    : "border-[#D6C9B8] bg-[#FFFFFF] text-[#2A1512]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="editorial-panel overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">
            Complete list of cited community event sources and artwork attributions for Sunroom
          </caption>
          <thead>
            <tr className="border-b border-[#E6DDD1] bg-[#FAF7F2] text-xs font-semibold uppercase tracking-wider text-[#5E433D]">
              <th scope="col" className="px-5 py-3.5">Event</th>
              <th scope="col" className="px-5 py-3.5">Organizer &amp; County</th>
              <th scope="col" className="px-5 py-3.5">Ingestion</th>
              <th scope="col" className="px-5 py-3.5">Media Credit</th>
              <th scope="col" className="px-5 py-3.5">Primary Source URL</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFE8DC]">
            {filtered.map((ev) => (
              <tr key={ev.id} className="hover:bg-[#FAF7F2]/60">
                <td className="px-5 py-3.5 font-serif font-semibold text-[#2A1512]">{ev.title}</td>
                <td className="px-5 py-3.5 text-xs font-medium text-[#5E433D]">
                  {ev.org} ({ev.county})
                </td>
                <td className="px-5 py-3.5">
                  <span className="inline-block whitespace-nowrap rounded-full bg-[#F3EDE4] px-2.5 py-0.5 text-xs font-semibold text-[#2A1512]">
                    {ev.source_type.replace("_", " ")}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-xs text-[#5E433D]">
                  {ev.image_credit ?? "Original Sunroom Illustration SVG"}
                </td>
                <td className="px-5 py-3.5">
                  <a
                    href={ev.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-[#C93638] underline"
                  >
                    <span>Official Source</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
