"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Calendar, List, Map as MapIcon } from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";
import { CATEGORIES, getCategoryLabel } from "@/lib/constants";
import type { CategoryKey } from "@/types/sunroom";

const DynamicDiscoveryMap = dynamic(
  () => import("@/components/map/DiscoveryMap").then((m) => m.DiscoveryMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[480px] items-center justify-center rounded-[24px] border-2 border-[#2A1512] bg-[#FFFDF5] text-sm font-bold text-[#2A1512]">
        Loading Pasco &amp; Hillsborough OpenStreetMap...
      </div>
    ),
  },
);

type DatePreset = "all" | "today" | "7d" | "30d" | "custom";

export default function MapDiscoveryPage() {
  const { events, openEventModal } = useSunroom();

  const [viewMode, setViewMode] = useState<"map" | "list">("map");
  const [datePreset, setDatePreset] = useState<DatePreset>("all");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<CategoryKey[]>([]);
  const [countyFilter, setCountyFilter] = useState<"all" | "Pasco" | "Hillsborough">("all");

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

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <section className="mb-6 rounded-[26px] border-2 border-[#2A1512] bg-[#FFFDF5] p-6 shadow-[6px_6px_0px_#2A1512]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#C93638]">
              OpenStreetMap + Leaflet Clustering
            </p>
            <h1 className="mt-1 font-serif text-3xl font-bold text-[#2A1512] sm:text-4xl">
              Discover Near You
            </h1>
            <p className="mt-1 text-sm font-medium text-[#4D2C26]">
              Explore {filteredEvents.length} pre-geocoded locations across Pasco &amp; Hillsborough County.
            </p>
          </div>

          {/* Map / List Toggle */}
          <div className="inline-flex rounded-full border-2 border-[#2A1512] bg-[#F6FFEA] p-1">
            <button
              type="button"
              aria-pressed={viewMode === "map"}
              onClick={() => setViewMode("map")}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold ${
                viewMode === "map" ? "bg-[#C93638] text-[#F6FFEA]" : "text-[#2A1512]"
              }`}
            >
              <MapIcon className="h-4 w-4" aria-hidden="true" />
              <span>Map View</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === "list"}
              onClick={() => setViewMode("list")}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold ${
                viewMode === "list" ? "bg-[#C93638] text-[#F6FFEA]" : "text-[#2A1512]"
              }`}
            >
              <List className="h-4 w-4" aria-hidden="true" />
              <span>List View</span>
            </button>
          </div>
        </div>

        {/* Date Presets & County */}
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t-2 border-[#2A1512]/10 pt-4">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#2A1512]">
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
              className={`rounded-full border-2 border-[#2A1512] px-3 py-1 text-xs font-bold ${
                datePreset === p.key ? "bg-[#FFDE96] shadow-[2px_2px_0px_#2A1512]" : "bg-[#FFFDF5]"
              }`}
            >
              {p.label}
            </button>
          ))}

          <select
            aria-label="Filter map by county"
            value={countyFilter}
            onChange={(e) => setCountyFilter(e.target.value as "all" | "Pasco" | "Hillsborough")}
            className="ml-auto rounded-full border-2 border-[#2A1512] bg-[#F6FFEA] px-3 py-1 text-xs font-bold text-[#2A1512]"
          >
            <option value="all">Pasco + Hillsborough</option>
            <option value="Pasco">Pasco County</option>
            <option value="Hillsborough">Hillsborough County</option>
          </select>
        </div>

        {datePreset === "custom" && (
          <div className="mt-3 flex flex-wrap items-center gap-3 rounded-2xl border border-[#2A1512] bg-[#F6FFEA] p-3">
            <label htmlFor="map-start-date" className="text-xs font-bold text-[#2A1512]">
              From:
              <input
                id="map-start-date"
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="ml-2 rounded-lg border border-[#2A1512] bg-[#FFFDF5] px-2 py-1 text-xs"
              />
            </label>
            <label htmlFor="map-end-date" className="text-xs font-bold text-[#2A1512]">
              To:
              <input
                id="map-end-date"
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="ml-2 rounded-lg border border-[#2A1512] bg-[#FFFDF5] px-2 py-1 text-xs"
              />
            </label>
          </div>
        )}

        {/* Category Chips */}
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter map by categories">
          {CATEGORIES.map((cat) => {
            const active = selectedCategories.includes(cat.key);
            return (
              <button
                key={cat.key}
                type="button"
                aria-pressed={active}
                onClick={() => toggleCategory(cat.key)}
                className={`rounded-full border-2 border-[#2A1512] px-3 py-1 text-xs font-bold ${
                  active ? "bg-[#62C4DA] shadow-[2px_2px_0px_#2A1512]" : "bg-[#FFFDF5]"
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
              className="text-xs font-bold text-[#C93638] underline"
            >
              Clear categories
            </button>
          )}
        </div>
      </section>

      {viewMode === "map" ? (
        <DynamicDiscoveryMap events={filteredEvents} onSelectEvent={openEventModal} />
      ) : filteredEvents.length === 0 ? (
        <div className="rounded-[24px] border-2 border-[#2A1512] bg-[#FFFDF5] p-10 text-center shadow-[4px_4px_0px_#2A1512]">
          <h2 className="font-serif text-xl font-bold text-[#C93638]">No events match those filters</h2>
          <p className="mt-2 text-sm text-[#2A1512]">
            Try switching the date range back to All Upcoming or clearing selected categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setDatePreset("all");
              setSelectedCategories([]);
              setCountyFilter("all");
            }}
            className="mt-4 rounded-full border-2 border-[#2A1512] bg-[#FFDE96] px-5 py-2 text-sm font-bold text-[#2A1512]"
          >
            Reset Map Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredEvents.map((ev, idx) => {
            const d = new Date(ev.start_time);
            const cardBg = idx % 2 === 0 ? "bg-[#FFDE96]" : "bg-[#62C4DA]";
            return (
              <article
                key={ev.id}
                className={`pin-surface flex flex-col justify-between p-4 text-[#2A1512] ${cardBg}`}
              >
                <div>
                  <span className="rounded-full border border-[#2A1512] bg-[#FFFDF5] px-2.5 py-0.5 text-xs font-bold">
                    {getCategoryLabel(ev.category[0])} · {ev.county}
                  </span>
                  <h2 className="mt-2 font-serif text-lg font-bold">{ev.title}</h2>
                  <p className="mt-1 text-xs font-semibold">{ev.location}</p>
                  <p className="text-xs text-[#2A1512]/85">{ev.address}</p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <span className="sticker-pill bg-[#FFFDF5] px-2.5 py-0.5 text-xs font-bold">
                    {d.toLocaleDateString("en-US", { month: "short", day: "numeric" })} · {ev.price_label}
                  </span>
                  <button
                    type="button"
                    onClick={() => openEventModal(ev)}
                    className="rounded-full border-2 border-[#2A1512] bg-[#C93638] px-3.5 py-1 text-xs font-bold text-[#F6FFEA]"
                  >
                    Flip Pin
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
