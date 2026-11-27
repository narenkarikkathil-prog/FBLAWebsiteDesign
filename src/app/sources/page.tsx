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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <section className="mb-8 rounded-[26px] border-2 border-[#2A1512] bg-[#FFFDF5] p-6 shadow-[6px_6px_0px_#2A1512] sm:p-8">
        <p className="text-xs font-bold uppercase tracking-wider text-[#C93638]">
          FBLA Citations &amp; Media Attribution
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-[#2A1512] sm:text-4xl">
          Verified Event &amp; Art Sources
        </h1>
        <p className="mt-2 max-w-3xl text-sm font-medium text-[#4D2C26]">
          Every listing on Sunroom links back to an official Pasco or Hillsborough County community website, church calendar, senior center, support group, library cooperative, or Ticketmaster venue. Snapshot synced:{" "}
          <strong>{new Date(syncedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</strong>.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border-2 border-[#2A1512] bg-[#FFDE96] p-4">
            <p className="text-xs font-bold uppercase text-[#2A1512]">Total Cited Pins</p>
            <p className="mt-1 font-serif text-3xl font-bold text-[#C93638]">{events.length}</p>
          </div>
          <div className="rounded-2xl border-2 border-[#2A1512] bg-[#62C4DA] p-4">
            <p className="text-xs font-bold uppercase text-[#2A1512]">Hand-Curated Local</p>
            <p className="mt-1 font-serif text-3xl font-bold text-[#2A1512]">{counts.hand_curated}</p>
          </div>
          <div className="rounded-2xl border-2 border-[#2A1512] bg-[#FFDE96] p-4">
            <p className="text-xs font-bold uppercase text-[#2A1512]">Library iCal Feeds</p>
            <p className="mt-1 font-serif text-3xl font-bold text-[#2A1512]">{counts.ical}</p>
          </div>
          <div className="rounded-2xl border-2 border-[#2A1512] bg-[#FA855A] p-4">
            <p className="text-xs font-bold uppercase text-[#2A1512]">Custom SVG Artwork</p>
            <p className="mt-1 font-serif text-3xl font-bold text-[#2A1512]">8 / 8 Original</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t-2 border-[#2A1512]/10 pt-4">
          <div className="relative min-w-[220px] flex-1">
            <label htmlFor="sources-search" className="visually-hidden">
              Search cited sources
            </label>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#2A1512]" aria-hidden="true" />
            <input
              id="sources-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by organization, event, or URL..."
              className="w-full rounded-full border-2 border-[#2A1512] bg-[#F6FFEA] py-2 pl-10 pr-4 text-sm text-[#2A1512]"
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
                className={`rounded-full border-2 border-[#2A1512] px-3.5 py-1.5 text-xs font-bold ${
                  sourceFilter === f.key ? "bg-[#C93638] text-[#F6FFEA]" : "bg-[#FFFDF5] text-[#2A1512]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Accessible Semantic Sources Table */}
      <div className="overflow-x-auto rounded-[24px] border-2 border-[#2A1512] bg-[#FFFDF5] shadow-[5px_5px_0px_#2A1512]">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">
            Complete list of cited community event sources and artwork attributions for Sunroom
          </caption>
          <thead>
            <tr className="border-b-2 border-[#2A1512] bg-[#FFDE96] text-xs font-bold uppercase tracking-wider text-[#2A1512]">
              <th scope="col" className="px-4 py-3">Event</th>
              <th scope="col" className="px-4 py-3">Organizer &amp; County</th>
              <th scope="col" className="px-4 py-3">Ingestion</th>
              <th scope="col" className="px-4 py-3">Media Credit</th>
              <th scope="col" className="px-4 py-3">Primary Source URL</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2A1512]/20">
            {filtered.map((ev) => (
              <tr key={ev.id} className="hover:bg-[#F6FFEA]">
                <td className="px-4 py-3 font-serif font-bold text-[#2A1512]">{ev.title}</td>
                <td className="px-4 py-3 text-xs font-semibold text-[#4D2C26]">
                  {ev.org} ({ev.county})
                </td>
                <td className="px-4 py-3">
                  <span className="inline-block whitespace-nowrap rounded-full border border-[#2A1512] bg-[#62C4DA] px-2.5 py-0.5 text-xs font-bold text-[#2A1512]">
                    {ev.source_type.replace("_", " ")}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-[#2A1512]">
                  {ev.image_credit ?? "Original Sunroom Corporate Memphis SVG"}
                </td>
                <td className="px-4 py-3">
                  <a
                    href={ev.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#C93638] underline"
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
