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
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 sm:py-10">
      {/* Header & Stat Blocks */}
      <section>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#D1410C]">
          {es ? "Citas FBLA y Atribución de Medios" : "FBLA Citations & Media Attribution"}
        </p>
        <h1 className="font-display mt-1 text-3xl font-extrabold tracking-[-0.02em] text-[#1E0A3C] sm:text-4xl">
          {es ? "Fuentes Verificadas de Eventos y Arte" : "Verified Event & Art Sources"}
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-[#585163]">
          {es
            ? "Cada recurso enlaza directamente con un calendario oficial comunitario, iglesia, centro de adultos mayores, biblioteca o sede de Ticketmaster en 6 condados de Tampa Bay. Sincronizado: "
            : "Every listing links directly to an official Tampa Bay & surrounding 6-county community calendar, church site, senior center, support organization, library cooperative, or Ticketmaster venue. Snapshot synced: "}
          <strong className="font-semibold text-[#1E0A3C]">
            {new Date(syncedAt).toLocaleDateString(es ? "es-US" : "en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </strong>
          .
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-[#F8F7FA] p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#585163]">
              {es ? "Total de Recursos Citados" : "Total Cited Resources"}
            </p>
            <p className="font-display mt-1.5 text-3xl font-extrabold text-[#D1410C]">
              {events.length + services.length + CRISIS_HELPLINES.length}
            </p>
          </div>
          <div className="rounded-xl bg-[#F8F7FA] p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#585163]">
              {es ? "Curados Localmente" : "Hand-Curated Local"}
            </p>
            <p className="font-display mt-1.5 text-3xl font-extrabold text-[#1E0A3C]">
              {counts.hand_curated}
            </p>
          </div>
          <div className="rounded-xl bg-[#F8F7FA] p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#585163]">
              {es ? "Calendarios iCal de Bibliotecas" : "Library iCal Feeds"}
            </p>
            <p className="font-display mt-1.5 text-3xl font-extrabold text-[#1E0A3C]">
              {counts.ical}
            </p>
          </div>
          <div className="rounded-xl bg-[#F8F7FA] p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#585163]">
              {es ? "Ilustraciones SVG Originales" : "Custom SVG Artwork"}
            </p>
            <p className="font-display mt-1.5 text-3xl font-extrabold text-[#1E0A3C]">
              8 / 8 {es ? "Originales" : "Original"}
            </p>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#EEEDF2] pb-4">
          <div className="flex flex-wrap gap-5" role="group" aria-label="Filter by ingestion source">
            {(
              [
                { key: "all", label: "All Sources" },
                { key: "hand_curated", label: "Hand-Curated" },
                { key: "ical", label: "Library iCal" },
                { key: "ticketmaster", label: "Ticketmaster" },
              ] as const
            ).map((f) => {
              const active = sourceFilter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSourceFilter(f.key)}
                  className={`cursor-pointer border-b-2 pb-2 text-sm transition-colors ${
                    active
                      ? "border-[#D1410C] font-bold text-[#1E0A3C]"
                      : "border-transparent font-medium text-[#585163] hover:text-[#1E0A3C]"
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <div className="relative min-w-[240px] flex-1 sm:max-w-xs">
            <label htmlFor="sources-search" className="visually-hidden">
              Search cited sources
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#716B7A]"
              aria-hidden="true"
            />
            <input
              id="sources-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by org, event, or URL..."
              className="h-10 w-full rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] pl-9 pr-3 text-xs text-[#1E0A3C] placeholder:text-[#716B7A]"
            />
          </div>
        </div>
      </section>

      {/* Hairline Events Citations Table */}
      <div className="overflow-x-auto rounded-xl border border-[#EEEDF2] bg-[#FFFFFF]">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">
            Complete list of cited community event sources and artwork attributions for Sunroom
          </caption>
          <thead>
            <tr className="border-b border-[#EEEDF2] bg-[#F8F7FA] text-xs font-semibold uppercase tracking-wider text-[#585163]">
              <th scope="col" className="px-5 py-3.5">Event</th>
              <th scope="col" className="px-5 py-3.5">Organizer &amp; County</th>
              <th scope="col" className="px-5 py-3.5">Ingestion</th>
              <th scope="col" className="px-5 py-3.5">Media Credit</th>
              <th scope="col" className="px-5 py-3.5">Primary Source URL</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEEDF2]">
            {filtered.map((ev) => (
              <tr key={ev.id} className="transition-colors hover:bg-[#F8F7FA]">
                <td className="font-display px-5 py-3.5 font-semibold text-[#1E0A3C]">{ev.title}</td>
                <td className="px-5 py-3.5 text-xs font-medium text-[#585163]">
                  {ev.org} ({ev.county})
                </td>
                <td className="px-5 py-3.5">
                  <span className="inline-block whitespace-nowrap rounded-md bg-[#F8F7FA] px-2 py-0.5 text-xs font-semibold text-[#3A3247]">
                    {ev.source_type.replace("_", " ")}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-xs text-[#585163]">
                  {ev.image_credit ?? "Original Sunroom Illustration SVG"}
                </td>
                <td className="px-5 py-3.5">
                  <a
                    href={ev.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-[#D1410C] hover:underline"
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
      <section aria-label="Ongoing Services and Helplines Citations">
        <h2 className="font-display text-2xl font-bold text-[#1E0A3C]">
          Ongoing Community Services &amp; 24/7 Helpline Sources ({filteredServices.length + filteredHelplines.length})
        </h2>
        <p className="mt-1 text-sm text-[#585163]">
          Verified directory entries for food assistance, sliding-scale healthcare, senior care, legal aid, housing stabilization, and 24/7 crisis support.
        </p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-[#EEEDF2] bg-[#FFFFFF]">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <caption className="sr-only">Verified sources for ongoing community services and helplines</caption>
            <thead>
              <tr className="border-b border-[#EEEDF2] bg-[#F8F7FA] text-xs font-semibold uppercase tracking-wider text-[#585163]">
                <th scope="col" className="px-5 py-3.5">Resource / Helpline</th>
                <th scope="col" className="px-5 py-3.5">Organization / County</th>
                <th scope="col" className="px-5 py-3.5">Last Verified</th>
                <th scope="col" className="px-5 py-3.5">Citation Link</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEEDF2]">
              {filteredHelplines.map((line) => (
                <tr key={line.id} className="transition-colors hover:bg-[#F8F7FA]">
                  <td className="px-5 py-3.5 font-semibold text-[#1E0A3C]">{line.name}</td>
                  <td className="px-5 py-3.5 text-xs text-[#585163]">Statewide / Regional · {line.number}</td>
                  <td className="px-5 py-3.5 text-xs text-[#0F766E] font-semibold">24/7 Active</td>
                  <td className="px-5 py-3.5">
                    <a
                      href={line.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#D1410C] hover:underline"
                    >
                      <span>Official Source</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </td>
                </tr>
              ))}
              {filteredServices.map((svc) => (
                <tr key={svc.id} className="transition-colors hover:bg-[#F8F7FA]">
                  <td className="px-5 py-3.5 font-semibold text-[#1E0A3C]">{svc.name}</td>
                  <td className="px-5 py-3.5 text-xs text-[#585163]">{svc.org} · {svc.county}</td>
                  <td className="px-5 py-3.5 text-xs text-[#585163]">{svc.last_verified}</td>
                  <td className="px-5 py-3.5">
                    <a
                      href={svc.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#D1410C] hover:underline"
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
