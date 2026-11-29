"use client";

import React, { useMemo, useState } from "react";
import { ExternalLink, Search } from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";
import type { SourceType } from "@/types/sunroom";
import { CRISIS_HELPLINES } from "@/data/services.snapshot";

export default function SourcesPage() {
  const { events, services, syncedAt, locale } = useSunroom();
  const es = locale === "es";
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

  const filteredServices = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return services;
    return services.filter((svc) =>
      `${svc.name} ${svc.org} ${svc.county} ${svc.source_url}`.toLowerCase().includes(q),
    );
  }, [services, query]);

  const filteredHelplines = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CRISIS_HELPLINES;
    return CRISIS_HELPLINES.filter((line) =>
      `${line.name} ${line.number} ${line.source_url}`.toLowerCase().includes(q),
    );
  }, [query]);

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
          {es ? "Citas FBLA y Atribución de Medios" : "FBLA Citations & Media Attribution"}
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-[#2A1512] sm:text-4xl">
          {es ? "Fuentes Verificadas de Eventos y Arte" : "Verified Event & Art Sources"}
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-[#5E433D]">
          {es
            ? "Cada recurso enlaza directamente con un calendario oficial comunitario, iglesia, centro de adultos mayores, biblioteca o sede de Ticketmaster en 6 condados de Tampa Bay. Sincronizado: "
            : "Every listing links directly to an official Tampa Bay & surrounding 6-county community calendar, church site, senior center, support organization, library cooperative, or Ticketmaster venue. Snapshot synced: "}
          <strong className="text-[#2A1512]">
            {new Date(syncedAt).toLocaleDateString(es ? "es-US" : "en-US", { month: "short", day: "numeric", year: "numeric" })}
          </strong>.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-[#E6DDD1] bg-[#FAF7F2] p-4">
            <p className="text-xs font-semibold uppercase text-[#5E433D]">
              {es ? "Total de Recursos Citados" : "Total Cited Resources"}
            </p>
            <p className="mt-1 font-serif text-3xl font-semibold text-[#C93638]">
              {events.length + services.length + CRISIS_HELPLINES.length}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E6DDD1] bg-[#FAF7F2] p-4">
            <p className="text-xs font-semibold uppercase text-[#5E433D]">
              {es ? "Curados Localmente" : "Hand-Curated Local"}
            </p>
            <p className="mt-1 font-serif text-3xl font-semibold text-[#2A1512]">{counts.hand_curated}</p>
          </div>
          <div className="rounded-2xl border border-[#E6DDD1] bg-[#FAF7F2] p-4">
            <p className="text-xs font-semibold uppercase text-[#5E433D]">
              {es ? "Calendarios iCal de Bibliotecas" : "Library iCal Feeds"}
            </p>
            <p className="mt-1 font-serif text-3xl font-semibold text-[#2A1512]">{counts.ical}</p>
          </div>
          <div className="rounded-2xl border border-[#E6DDD1] bg-[#FAF7F2] p-4">
            <p className="text-xs font-semibold uppercase text-[#5E433D]">
              {es ? "Ilustraciones SVG Originales" : "Custom SVG Artwork"}
            </p>
            <p className="mt-1 font-serif text-3xl font-semibold text-[#2A1512]">8 / 8 {es ? "Originales" : "Original"}</p>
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

      {/* Ongoing Community Services & 24/7 Helplines Citations */}
      <section className="editorial-panel mt-8 p-6 sm:p-8" aria-label="Ongoing Services and Helplines Citations">
        <h2 className="font-serif text-2xl font-semibold text-[#2A1512]">
          Ongoing Community Services &amp; 24/7 Helpline Sources ({filteredServices.length + filteredHelplines.length})
        </h2>
        <p className="mt-1 text-sm text-[#5E433D]">
          Verified directory entries for food assistance, sliding-scale healthcare, senior care, legal aid, housing stabilization, and 24/7 crisis support.
        </p>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-[#E6DDD1]">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <caption className="sr-only">Verified sources for ongoing community services and helplines</caption>
            <thead>
              <tr className="border-b border-[#E6DDD1] bg-[#FAF7F2] text-xs font-semibold uppercase tracking-wider text-[#5E433D]">
                <th scope="col" className="px-4 py-3">Resource / Helpline</th>
                <th scope="col" className="px-4 py-3">Organization / County</th>
                <th scope="col" className="px-4 py-3">Last Verified</th>
                <th scope="col" className="px-4 py-3">Citation Link</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE8DC] bg-[#FFFFFF]">
              {filteredHelplines.map((line) => (
                <tr key={line.id}>
                  <td className="px-4 py-3 font-semibold text-[#2A1512]">{line.name}</td>
                  <td className="px-4 py-3 text-xs text-[#5E433D]">Statewide / Regional · {line.number}</td>
                  <td className="px-4 py-3 text-xs text-[#5E433D]">24/7 Active</td>
                  <td className="px-4 py-3">
                    <a
                      href={line.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#C93638] underline"
                    >
                      <span>Official Source</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </td>
                </tr>
              ))}
              {filteredServices.map((svc) => (
                <tr key={svc.id}>
                  <td className="px-4 py-3 font-semibold text-[#2A1512]">{svc.name}</td>
                  <td className="px-4 py-3 text-xs text-[#5E433D]">{svc.org} · {svc.county}</td>
                  <td className="px-4 py-3 text-xs text-[#5E433D]">{svc.last_verified}</td>
                  <td className="px-4 py-3">
                    <a
                      href={svc.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#C93638] underline"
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
      </section>
    </div>
  );
}
