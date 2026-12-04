"use client";

import React, { useMemo, useState } from "react";
import { ExternalLink, Search } from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";
import type { SourceType } from "@/types/sunroom";
import { CRISIS_HELPLINES } from "@/data/services.snapshot";
import { TAMPA_BAY_TIMEZONE } from "@/lib/time";

function getDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function formatSourceType(type: SourceType): string {
  if (type === "hand_curated") return "hand curated";
  if (type === "ical") return "ical";
  return "ticketmaster";
}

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

  const totalCited = events.length + services.length + CRISIS_HELPLINES.length;

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 sm:py-10">
      {/* Header & Varied Compact Stats Row */}
      <section className="space-y-6">
        <div className="max-w-3xl">
          <h1 className="font-display text-3xl font-extrabold tracking-[-0.02em] text-[#1E0A3C] sm:text-4xl">
            {es ? "Fuentes verificadas y créditos" : "Event & art sources"}
          </h1>
          <p className="mt-2 text-sm text-[#585163]">
            {es
              ? "Cada listado enlaza con un calendario oficial en los 6 condados de Tampa Bay. Última sincronización: "
              : "Every listing links back to an official calendar in the Greater Tampa Bay area. Last synced "}
            <strong className="font-semibold text-[#1E0A3C]">
              {new Date(syncedAt).toLocaleDateString(es ? "es-US" : "en-US", {
                timeZone: TAMPA_BAY_TIMEZONE,
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </strong>
            .
          </p>
        </div>

        {/* One Compact Stats Row in Varied Sizes */}
        <div className="flex flex-wrap items-stretch gap-3">
          <div className="flex min-w-[180px] flex-1 items-baseline justify-between gap-3 rounded-2xl bg-[#FFF0EB] px-5 py-4">
            <span className="text-xs font-semibold text-[#D1410C]">
              {es ? "Total citados" : "Total cited listings"}
            </span>
            <span className="font-display text-3xl font-extrabold text-[#1E0A3C]">
              {totalCited}
            </span>
          </div>
          <div className="flex items-baseline gap-2.5 rounded-2xl bg-[#FFFFFF] px-4 py-4 shadow-[0_2px_8px_rgba(30,10,60,0.05)]">
            <span className="font-display text-xl font-extrabold text-[#1E0A3C]">
              {counts.hand_curated}
            </span>
            <span className="text-xs font-medium text-[#585163]">
              {es ? "curados" : "hand curated"}
            </span>
          </div>
          <div className="flex items-baseline gap-2.5 rounded-2xl bg-[#FFFFFF] px-4 py-4 shadow-[0_2px_8px_rgba(30,10,60,0.05)]">
            <span className="font-display text-xl font-extrabold text-[#1E0A3C]">
              {counts.ical}
            </span>
            <span className="text-xs font-medium text-[#585163]">
              {es ? "calendarios iCal" : "library iCal"}
            </span>
          </div>
          <div className="flex items-baseline gap-2.5 rounded-2xl bg-[#FFDE96]/35 px-4 py-4">
            <span className="font-display text-xl font-extrabold text-[#1E0A3C]">8</span>
            <span className="text-xs font-medium text-[#3A3247]">
              {es ? "ilustraciones SVG de respaldo" : "original fallback SVGs (8 categories)"}
            </span>
          </div>
        </div>

        {/* Copyright & Licensing Compliance */}
        <div className="rounded-2xl border border-[#EEEDF2] bg-[#F8F7FA] p-5 text-xs leading-relaxed text-[#3A3247]">
          <p className="font-display text-sm font-bold text-[#1E0A3C]">
            {es ? "Cumplimiento de derechos de autor y licencias" : "Copyright & licensing compliance"}
          </p>
          <p className="mt-1.5">
            {es
              ? "Todo el contenido de Sunroom cumple con las normas de derechos de autor: las fotografías provienen de colecciones de dominio público o licencias abiertas (Wikimedia Commons, CC0 y Unsplash) con crédito explícito, las 8 ilustraciones de respaldo son obras SVG originales creadas por nuestro equipo, y los datos de eventos (fechas, horarios y lugares) son hechos públicos enlazados directamente al sitio oficial de cada organizador."
              : "All media and listings on Sunroom comply with copyright and fair-attribution standards: event photos are sourced from public-domain or open-license collections (Wikimedia Commons, CC0, and Unsplash) with per-card attribution; all 8 category fallback illustrations and abstract avatars are original SVGs created by our team; and event listings contain only factual public-calendar metadata (dates, times, venues) with direct links back to each organizer's official page."}
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EEEDF2] pb-4">
          <div className="flex flex-wrap gap-5" role="group" aria-label="Filter by ingestion source">
            {(
              [
                { key: "all", label: "All sources" },
                { key: "hand_curated", label: "Hand curated" },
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

          <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
            <label htmlFor="sources-search" className="visually-hidden">
              Search cited sources
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#585163]"
              aria-hidden="true"
            />
            <input
              id="sources-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by org, event, or domain..."
              className="h-10 w-full rounded-full border border-[#EEEDF2] bg-[#F8F7FA] pl-9 pr-3 text-xs text-[#1E0A3C] placeholder:text-[#585163] focus:bg-[#FFFFFF] focus:outline-none focus:ring-1 focus:ring-[#D1410C]"
            />
          </div>
        </div>
      </section>

      {/* Mobile & Tablet Cards (< lg) */}
      <div className="space-y-3 lg:hidden">
        {filtered.map((ev) => (
          <div
            key={ev.id}
            className="rounded-2xl bg-[#FFFFFF] p-4 shadow-[0_2px_8px_rgba(30,10,60,0.05)]"
          >
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-[#1E0A3C]">{ev.title}</h2>
              <span className="shrink-0 rounded-full bg-[#F8F7FA] px-2.5 py-0.5 text-[11px] font-medium text-[#585163]">
                {formatSourceType(ev.source_type)}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#585163]">
              {ev.org} · {ev.county}
            </p>
            <p className="mt-1 text-[11px] text-[#585163]">
              {ev.image_credit ?? "Original Sunroom SVG"}
            </p>
            <a
              href={ev.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#D1410C] hover:underline"
            >
              <span>{getDomain(ev.source_url)}</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        ))}
      </div>

      {/* Desktop Table (lg+) */}
      <div className="hidden overflow-x-auto rounded-2xl bg-[#FFFFFF] shadow-[0_2px_12px_rgba(30,10,60,0.05)] lg:block">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">
            Complete list of cited community event sources and artwork attributions for Sunroom
          </caption>
          <thead>
            <tr className="border-b border-[#EEEDF2] bg-[#FFF0EB]/45 text-xs font-semibold text-[#585163]">
              <th scope="col" className="px-5 py-3.5">Event</th>
              <th scope="col" className="px-5 py-3.5">Organizer &amp; county</th>
              <th scope="col" className="px-5 py-3.5">Source type</th>
              <th scope="col" className="px-5 py-3.5">Photo credit</th>
              <th scope="col" className="px-5 py-3.5">Original link</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEEDF2]">
            {filtered.map((ev) => (
              <tr key={ev.id} className="transition-colors hover:bg-[#FFF0EB]/25">
                <td className="font-display px-5 py-3.5 font-semibold text-[#1E0A3C]">{ev.title}</td>
                <td className="px-5 py-3.5 text-xs font-medium text-[#585163]">
                  {ev.org} ({ev.county})
                </td>
                <td className="px-5 py-3.5">
                  <span className="inline-block whitespace-nowrap rounded-full bg-[#F8F7FA] px-2.5 py-0.5 text-xs font-medium text-[#3A3247]">
                    {formatSourceType(ev.source_type)}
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
                    <span>{getDomain(ev.source_url)}</span>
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
          Ongoing services &amp; 24/7 helplines ({filteredServices.length + filteredHelplines.length})
        </h2>
        <p className="mt-1 text-sm text-[#585163]">
          Verified directory entries for food pantries, clinics, senior care, legal aid, housing help, and crisis lines.
        </p>

        {/* Mobile & Tablet cards */}
        <div className="mt-4 space-y-3 lg:hidden">
          {filteredHelplines.map((line) => (
            <div key={line.id} className="rounded-2xl bg-[#FFFFFF] p-4 shadow-[0_2px_8px_rgba(30,10,60,0.05)]">
              <p className="font-semibold text-[#1E0A3C]">{line.name}</p>
              <p className="mt-1 text-xs text-[#585163]">Regional · {line.number} · 24/7 active</p>
              <a
                href={line.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#D1410C] hover:underline"
              >
                <span>{getDomain(line.source_url)}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          ))}
          {filteredServices.map((svc) => (
            <div key={svc.id} className="rounded-2xl bg-[#FFFFFF] p-4 shadow-[0_2px_8px_rgba(30,10,60,0.05)]">
              <p className="font-semibold text-[#1E0A3C]">{svc.name}</p>
              <p className="mt-1 text-xs text-[#585163]">
                {svc.org} · {svc.county} · Verified {svc.last_verified}
              </p>
              <a
                href={svc.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#D1410C] hover:underline"
              >
                <span>{getDomain(svc.source_url)}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          ))}
        </div>

        {/* Desktop table */}
        <div className="mt-4 hidden overflow-x-auto rounded-2xl bg-[#FFFFFF] shadow-[0_2px_12px_rgba(30,10,60,0.05)] lg:block">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <caption className="sr-only">Verified sources for ongoing community services and helplines</caption>
            <thead>
              <tr className="border-b border-[#EEEDF2] bg-[#FFF0EB]/45 text-xs font-semibold text-[#585163]">
                <th scope="col" className="px-5 py-3.5">Resource or helpline</th>
                <th scope="col" className="px-5 py-3.5">Organization &amp; county</th>
                <th scope="col" className="px-5 py-3.5">Last verified</th>
                <th scope="col" className="px-5 py-3.5">Source link</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEEDF2]">
              {filteredHelplines.map((line) => (
                <tr key={line.id} className="transition-colors hover:bg-[#FFF0EB]/25">
                  <td className="px-5 py-3.5 font-semibold text-[#1E0A3C]">{line.name}</td>
                  <td className="px-5 py-3.5 text-xs text-[#585163]">Statewide / Regional · {line.number}</td>
                  <td className="px-5 py-3.5 text-xs font-semibold text-[#0F766E]">24/7 Active</td>
                  <td className="px-5 py-3.5">
                    <a
                      href={line.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#D1410C] hover:underline"
                    >
                      <span>{getDomain(line.source_url)}</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </td>
                </tr>
              ))}
              {filteredServices.map((svc) => (
                <tr key={svc.id} className="transition-colors hover:bg-[#FFF0EB]/25">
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
                      <span>{getDomain(svc.source_url)}</span>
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
