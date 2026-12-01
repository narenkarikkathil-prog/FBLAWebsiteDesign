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
      <div className="flex h-[540px] items-center justify-center rounded-2xl bg-[#F8F7FA] text-sm font-medium text-[#585163]">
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
    <div className="mx-auto max-w-7xl space-y-4 px-4 py-7 sm:px-6">
      {/* Streamlined Integrated Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-[-0.02em] text-[#1E0A3C] sm:text-3xl">
            {es ? "Mapa Vecinal" : "Neighborhood Map"}
          </h1>
          <p className="mt-0.5 text-xs text-[#585163] sm:text-sm">
            {es
              ? `${filteredEvents.length} eventos y ${filteredServices.length} servicios en 6 condados · OpenStreetMap`
              : `${filteredEvents.length} events and ${filteredServices.length} ongoing services across 6 counties · OpenStreetMap`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Inline Dropdowns: When & County */}
          <div className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] px-2.5">
            <Calendar className="h-3.5 w-3.5 text-[#D1410C]" aria-hidden="true" />
            <label htmlFor="map-when-select" className="visually-hidden">
              When
            </label>
            <select
              id="map-when-select"
              value={datePreset}
              onChange={(e) => setDatePreset(e.target.value as DatePreset)}
              className="cursor-pointer bg-transparent text-xs font-semibold text-[#1E0A3C] focus:outline-none"
            >
              <option value="all">All Upcoming</option>
              <option value="today">Today</option>
              <option value="7d">Next 7 Days</option>
              <option value="30d">Next 30 Days</option>
              <option value="custom">Custom Range</option>
            </select>
          </div>

          <select
            aria-label="Filter map by county"
            value={countyFilter}
            onChange={(e) => setCountyFilter(e.target.value as "all" | CountyRegion)}
            className="h-9 cursor-pointer rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] px-3 text-xs font-semibold text-[#1E0A3C]"
          >
            <option value="all">All Tampa Bay &amp; Nearby</option>
            <option value="Pasco">Pasco County</option>
            <option value="Hillsborough">Hillsborough County</option>
            <option value="Pinellas">Pinellas County</option>
            <option value="Hernando">Hernando County</option>
            <option value="Polk">Polk County</option>
            <option value="Manatee">Manatee County</option>
          </select>

          <button
            type="button"
            aria-pressed={showServices}
            onClick={() => setShowServices((prev) => !prev)}
            className={`h-9 cursor-pointer rounded-lg border px-3 text-xs font-semibold transition-colors ${
              showServices
                ? "border-[#D1410C] bg-[#FFF0EB] text-[#D1410C]"
                : "border-[#D2D0D7] bg-[#FFFFFF] text-[#585163]"
            }`}
          >
            {es ? "Servicios" : "Ongoing Services"}
          </button>

          {/* Segmented Map View / List View Toggle */}
          <div className="inline-flex h-9 items-center rounded-lg bg-[#F8F7FA] p-1">
            <button
              type="button"
              aria-pressed={viewMode === "map"}
              onClick={() => setViewMode("map")}
              className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-all ${
                viewMode === "map"
                  ? "bg-[#FFFFFF] text-[#1E0A3C] shadow-xs"
                  : "text-[#585163] hover:text-[#1E0A3C]"
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{es ? "Mapa" : "Map View"}</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === "list"}
              onClick={() => setViewMode("list")}
              className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-all ${
                viewMode === "list"
                  ? "bg-[#FFFFFF] text-[#1E0A3C] shadow-xs"
                  : "text-[#585163] hover:text-[#1E0A3C]"
              }`}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{es ? "Lista" : "List View"}</span>
            </button>
          </div>
        </div>
      </div>

      {datePreset === "custom" && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl bg-[#F8F7FA] p-3">
          <label htmlFor="map-start-date" className="text-xs font-semibold text-[#1E0A3C]">
            From:
            <input
              id="map-start-date"
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="ml-2 h-8 rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] px-2 text-xs"
            />
          </label>
          <label htmlFor="map-end-date" className="text-xs font-semibold text-[#1E0A3C]">
            To:
            <input
              id="map-end-date"
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="ml-2 h-8 rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] px-2 text-xs"
            />
          </label>
        </div>
      )}

      {/* Horizontal Scrollable Category Chips */}
      <div
        className="flex items-center gap-1.5 overflow-x-auto pb-1"
        role="group"
        aria-label="Filter map by categories"
      >
        {CATEGORIES.map((cat) => {
          const active = selectedCategories.includes(cat.key);
          return (
            <button
              key={cat.key}
              type="button"
              aria-pressed={active}
              onClick={() => toggleCategory(cat.key)}
              className={`h-8 shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors ${
                active
                  ? "bg-[#1E0A3C] text-white"
                  : "bg-[#F8F7FA] text-[#3A3247] hover:bg-[#EEEDF2]"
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
            className="ml-1 shrink-0 cursor-pointer text-xs font-semibold text-[#D1410C] hover:underline"
          >
            Clear
          </button>
        )}
      </div>

      {viewMode === "map" ? (
        <DynamicDiscoveryMap
          events={filteredEvents}
          services={filteredServices}
          onSelectEvent={openEventModal}
        />
      ) : filteredEvents.length === 0 ? (
        <div className="rounded-xl bg-[#F8F7FA] p-12 text-center">
          <h2 className="font-display text-lg font-bold text-[#1E0A3C]">No events match those filters</h2>
          <p className="mt-1.5 text-sm text-[#585163]">
            Try switching the date range back to All Upcoming or clearing selected categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setDatePreset("all");
              setSelectedCategories([]);
              setCountyFilter("all");
            }}
            className="mt-4 h-10 cursor-pointer rounded-lg bg-[#D1410C] px-5 text-sm font-semibold text-white hover:bg-[#B8380A]"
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
                className="editorial-card flex flex-col justify-between bg-[#FFFFFF] p-4 text-[#3A3247]"
              >
                <div>
                  <span className="inline-block rounded-md bg-[#F8F7FA] px-2 py-0.5 text-[11px] font-semibold text-[#585163]">
                    {getCategoryLabel(ev.category[0])} · {ev.county}
                  </span>
                  <h2 className="font-display mt-2 text-base font-bold text-[#1E0A3C]">{ev.title}</h2>
                  <p className="mt-1 text-xs font-medium text-[#585163]">{ev.location}</p>
                  <p className="text-xs text-[#716B7A]">{ev.address}</p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#EEEDF2] pt-3">
                  <span className="text-xs font-semibold text-[#D1410C]">
                    {d.toLocaleDateString("en-US", { month: "short", day: "numeric" })} · {ev.price_label}
                  </span>
                  <button
                    type="button"
                    onClick={() => openEventModal(ev)}
                    className="cursor-pointer rounded-lg bg-[#D1410C] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#B8380A]"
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
