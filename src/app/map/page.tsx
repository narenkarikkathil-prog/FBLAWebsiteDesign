"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Calendar, List, Map as MapIcon } from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";
import { CATEGORIES, getCategoryLabel } from "@/lib/constants";
import type { CategoryKey, CountyRegion } from "@/types/sunroom";

const DynamicDiscoveryMap = dynamic(
  () => import("@/components/map/DiscoveryMap").then((m) => m.DiscoveryMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[480px] items-center justify-center rounded-[22px] border border-[#E6DDD1] bg-[#FFFFFF] text-sm font-medium text-[#5E433D]">
        Loading Tampa Bay 6-County OpenStreetMap...
      </div>
    ),
  },
);

type DatePreset = "all" | "today" | "7d" | "30d" | "custom";

export default function MapDiscoveryPage() {
  const { events, services, openEventModal, locale } = useSunroom();
  const es = locale === "es";

  const [viewMode, setViewMode] = useState<"map" | "list">("map");
  const [showServices, setShowServices] = useState(true);
  const [datePreset, setDatePreset] = useState<DatePreset>("all");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<CategoryKey[]>([]);
  const [countyFilter, setCountyFilter] = useState<"all" | CountyRegion>("all");

  function toggleCategory(cat: CategoryKey) {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
    );
  }

  const filteredEvents = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfToday = new Date(startOfToday.getTime() + 24 * 60 * 60 * 1000 - 1);

    return events.filter((ev) => {
      if (countyFilter !== "all" && ev.county !== countyFilter) return false;
      if (
        selectedCategories.length > 0 &&
        !ev.category.some((c) => selectedCategories.includes(c))
      ) {
        return false;
      }

      const evTime = new Date(ev.start_time).getTime();
      if (datePreset === "today") {
        if (evTime < startOfToday.getTime() || evTime > endOfToday.getTime()) return false;
      } else if (datePreset === "7d") {
        const end7 = startOfToday.getTime() + 7 * 24 * 60 * 60 * 1000;
        if (evTime < startOfToday.getTime() || evTime > end7) return false;
      } else if (datePreset === "30d") {
        const end30 = startOfToday.getTime() + 30 * 24 * 60 * 60 * 1000;
        if (evTime < startOfToday.getTime() || evTime > end30) return false;
      } else if (datePreset === "custom") {
        if (customStart && evTime < new Date(`${customStart}T00:00:00`).getTime()) return false;
        if (customEnd && evTime > new Date(`${customEnd}T23:59:59`).getTime()) return false;
      }
      return true;
    });
  }, [events, countyFilter, selectedCategories, datePreset, customStart, customEnd]);

  const filteredServices = useMemo(() => {
    if (!showServices) return [];
    return services.filter((svc) => countyFilter === "all" || svc.county === countyFilter);
  }, [services, countyFilter, showServices]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <section className="editorial-panel mb-6 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C93638]">
              OpenStreetMap + {es ? "Agrupación de Marcadores" : "Marker Clustering"}
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold text-[#2A1512] sm:text-4xl">
              {es ? "Mapa Vecinal" : "Neighborhood Map"}
            </h1>
            <p className="mt-1 text-sm text-[#5E433D]">
              {es
                ? `Explora ${filteredEvents.length} eventos y ${filteredServices.length} servicios continuos en 6 condados de Tampa Bay.`
                : `Explore ${filteredEvents.length} events and ${filteredServices.length} ongoing services across 6 Tampa Bay & surrounding counties.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={showServices}
              onClick={() => setShowServices((prev) => !prev)}
              className={`min-h-[40px] rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                showServices
                  ? "border-[#2A1512] bg-[#FFDE96] text-[#2A1512]"
                  : "border-[#D6C9B8] bg-[#FFFFFF] text-[#2A1512]"
              }`}
            >
              {es
                ? showServices
                  ? "Mostrando Servicios Continuos"
                  : "Mostrar Servicios Continuos"
                : showServices
                  ? "Showing Ongoing Services"
                  : "Show Ongoing Services"}
            </button>
            <div className="inline-flex rounded-full border border-[#D6C9B8] bg-[#FAF7F2] p-1">
            <button
              type="button"
              aria-pressed={viewMode === "map"}
              onClick={() => setViewMode("map")}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold ${
                viewMode === "map" ? "bg-[#C93638] text-[#FAF7F2]" : "text-[#2A1512]"
              }`}
            >
              <MapIcon className="h-4 w-4" aria-hidden="true" />
              <span>{es ? "Vista de Mapa" : "Map View"}</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === "list"}
              onClick={() => setViewMode("list")}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold ${
                viewMode === "list" ? "bg-[#C93638] text-[#FAF7F2]" : "text-[#2A1512]"
              }`}
            >
              <List className="h-4 w-4" aria-hidden="true" />
              <span>{es ? "Vista de Lista" : "List View"}</span>
            </button>
          </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#EFE8DC] pt-4">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#5E433D]">
            <Calendar className="h-4 w-4 text-[#C93638]" aria-hidden="true" />
            <span>When:</span>
          </span>
          {(
            [
              { key: "all", label: "All Upcoming" },
              { key: "today", label: "Today" },
              { key: "7d", label: "Next 7 Days" },
              { key: "30d", label: "Next 30 Days" },
              { key: "custom", label: "Custom Range" },
            ] as const
          ).map((p) => (
            <button
              key={p.key}
              type="button"
              aria-pressed={datePreset === p.key}
              onClick={() => setDatePreset(p.key)}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                datePreset === p.key
                  ? "border-[#2A1512] bg-[#FFDE96] text-[#2A1512]"
                  : "border-[#E6DDD1] bg-[#FAF7F2] text-[#2A1512] hover:bg-[#F3EDE4]"
              }`}
            >
              {p.label}
            </button>
          ))}

          <select
            aria-label="Filter map by county"
            value={countyFilter}
            onChange={(e) => setCountyFilter(e.target.value as "all" | CountyRegion)}
            className="ml-auto rounded-full border border-[#D6C9B8] bg-[#FAF7F2] px-3 py-1 text-xs font-semibold text-[#2A1512]"
          >
            <option value="all">All Tampa Bay &amp; Nearby</option>
            <option value="Pasco">Pasco County</option>
            <option value="Hillsborough">Hillsborough County</option>
            <option value="Pinellas">Pinellas County</option>
            <option value="Hernando">Hernando County</option>
            <option value="Polk">Polk County</option>
            <option value="Manatee">Manatee County</option>
          </select>
        </div>

        {datePreset === "custom" && (
          <div className="mt-3 flex flex-wrap items-center gap-3 rounded-2xl border border-[#E6DDD1] bg-[#FAF7F2] p-3">
            <label htmlFor="map-start-date" className="text-xs font-semibold text-[#2A1512]">
              From:
              <input
                id="map-start-date"
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="ml-2 rounded-lg border border-[#D6C9B8] bg-[#FFFFFF] px-2 py-1 text-xs"
              />
            </label>
            <label htmlFor="map-end-date" className="text-xs font-semibold text-[#2A1512]">
              To:
              <input
                id="map-end-date"
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="ml-2 rounded-lg border border-[#D6C9B8] bg-[#FFFFFF] px-2 py-1 text-xs"
              />
            </label>
          </div>
        )}

        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter map by categories">
          {CATEGORIES.map((cat) => {
            const active = selectedCategories.includes(cat.key);
            return (
              <button
                key={cat.key}
                type="button"
                aria-pressed={active}
                onClick={() => toggleCategory(cat.key)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                  active
                    ? "border-[#2A1512] bg-[#62C4DA]/45 text-[#2A1512]"
                    : "border-[#E6DDD1] bg-[#FAF7F2] text-[#2A1512] hover:bg-[#F3EDE4]"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
          {selectedCategories.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedCategories([])}
              className="text-xs font-semibold text-[#C93638] underline"
            >
              Clear categories
            </button>
          )}
        </div>
      </section>

      {viewMode === "map" ? (
        <DynamicDiscoveryMap
          events={filteredEvents}
          services={filteredServices}
          onSelectEvent={openEventModal}
        />
      ) : filteredEvents.length === 0 ? (
        <div className="editorial-panel p-10 text-center">
          <h2 className="font-serif text-xl font-semibold text-[#C93638]">No events match those filters</h2>
          <p className="mt-2 text-sm text-[#5E433D]">
            Try switching the date range back to All Upcoming or clearing selected categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setDatePreset("all");
              setSelectedCategories([]);
              setCountyFilter("all");
            }}
            className="mt-4 rounded-full bg-[#C93638] px-5 py-2 text-sm font-semibold text-[#FAF7F2]"
          >
            Reset Map Filters
          </button>
        </div>
      ) : (
        <div className="uniform-grid">
          {filteredEvents.map((ev) => {
            const d = new Date(ev.start_time);
            return (
              <article
                key={ev.id}
                className="editorial-card flex flex-col justify-between p-5 text-[#2A1512]"
              >
                <div>
                  <span className="rounded-full bg-[#F3EDE4] px-2.5 py-0.5 text-xs font-semibold">
                    {getCategoryLabel(ev.category[0])} · {ev.county}
                  </span>
                  <h2 className="mt-2 font-serif text-lg font-semibold">{ev.title}</h2>
                  <p className="mt-1 text-xs font-medium text-[#5E433D]">{ev.location}</p>
                  <p className="text-xs text-[#5E433D]">{ev.address}</p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#EFE8DC] pt-3">
                  <span className="meta-pill bg-[#FAF7F2] px-2.5 py-0.5 text-xs font-semibold">
                    {d.toLocaleDateString("en-US", { month: "short", day: "numeric" })} · {ev.price_label}
                  </span>
                  <button
                    type="button"
                    onClick={() => openEventModal(ev)}
                    className="rounded-full bg-[#C93638] px-3.5 py-1 text-xs font-semibold text-[#FAF7F2]"
                  >
                    View Details
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
