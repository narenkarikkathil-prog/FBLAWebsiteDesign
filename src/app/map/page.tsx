"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Calendar, MapPin } from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";
import { CATEGORIES } from "@/lib/constants";
import type { CategoryKey, CountyRegion } from "@/types/sunroom";
import { formatEventDate, formatEventTime } from "@/lib/time";
import { EmptyState } from "@/components/ui/EmptyState";
import { COUNTY_COLORS } from "@/components/map/DiscoveryMap";

const DynamicDiscoveryMap = dynamic(
  () => import("@/components/map/DiscoveryMap").then((m) => m.DiscoveryMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[360px] items-center justify-center rounded-2xl bg-[#FFF0EB]/50 text-sm font-medium text-[#585163] sm:h-[480px] lg:h-[580px]">
        Loading Tampa Bay map...
      </div>
    ),
  },
);

type DatePreset = "all" | "today" | "7d" | "30d" | "custom";

export default function MapDiscoveryPage() {
  const { events, services, openEventModal, locale } = useSunroom();
  const es = locale === "es";

  const [showServices, setShowServices] = useState(true);
  const [datePreset, setDatePreset] = useState<DatePreset>("all");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<CategoryKey[]>([]);
  const [countyFilter, setCountyFilter] = useState<"all" | CountyRegion>("all");
  const [visibleIds, setVisibleIds] = useState<Set<string> | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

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

  const inViewEvents = useMemo(() => {
    if (!visibleIds) return filteredEvents;
    return filteredEvents.filter((ev) => visibleIds.has(ev.id));
  }, [filteredEvents, visibleIds]);

  return (
    <div className="mx-auto max-w-7xl space-y-4 px-4 py-6 sm:px-6">
      {/* Compact Single-Row Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1 className="font-display text-2xl font-extrabold tracking-[-0.02em] text-[#1E0A3C] sm:text-3xl">
            {es ? "Mapa vecinal" : "Neighborhood map"}
          </h1>
          <p className="text-xs font-medium text-[#585163] sm:text-sm">
            {es
              ? `${filteredEvents.length} eventos y ${filteredServices.length} servicios en 6 condados`
              : `${filteredEvents.length} events & ${filteredServices.length} services across 6 counties`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#EEEDF2] bg-[#FFFFFF] px-3">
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
              <option value="all">{es ? "Próximos" : "All upcoming"}</option>
              <option value="today">{es ? "Hoy" : "Today"}</option>
              <option value="7d">{es ? "7 días" : "Next 7 days"}</option>
              <option value="30d">{es ? "30 días" : "Next 30 days"}</option>
              <option value="custom">{es ? "Fechas" : "Custom dates"}</option>
            </select>
          </div>

          <select
            aria-label="Filter map by county"
            value={countyFilter}
            onChange={(e) => setCountyFilter(e.target.value as "all" | CountyRegion)}
            className="h-[38px] cursor-pointer rounded-full border border-[#EEEDF2] bg-[#FFFFFF] px-3 py-0 text-xs font-semibold leading-none text-[#1E0A3C]"
          >
            <option value="all">{es ? "Los 6 condados" : "All 6 counties"}</option>
            <option value="Pasco">Pasco</option>
            <option value="Hillsborough">Hillsborough</option>
            <option value="Pinellas">Pinellas</option>
            <option value="Hernando">Hernando</option>
            <option value="Polk">Polk</option>
            <option value="Manatee">Manatee</option>
          </select>

          <button
            type="button"
            aria-pressed={showServices}
            onClick={() => setShowServices((prev) => !prev)}
            className={`min-h-[38px] cursor-pointer rounded-full px-3.5 text-xs font-semibold transition-colors ${
              showServices
                ? "bg-[#FFF0EB] text-[#D1410C]"
                : "bg-[#F8F7FA] text-[#585163]"
            }`}
          >
            {es ? "Servicios" : "Services"}
          </button>
        </div>
      </div>

      {datePreset === "custom" && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-[#FFF0EB]/55 p-3">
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

      {/* Scrollable Category Chips */}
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
              className={`min-h-[36px] shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 text-xs font-semibold transition-colors ${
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
            {es ? "Limpiar" : "Clear"}
          </button>
        )}
      </div>

      {/* Synced Map + Side Panel (desktop) / Bottom List (mobile) */}
      <div className="grid gap-4 lg:grid-cols-[1.55fr_1fr] lg:items-start">
        <DynamicDiscoveryMap
          events={filteredEvents}
          services={filteredServices}
          highlightedEventId={highlightedId}
          onSelectEvent={openEventModal}
          onVisibleEventsChange={setVisibleIds}
        />

        <aside
          aria-label={es ? "Eventos visibles en el mapa" : "Events in current map view"}
          className="flex max-h-[580px] flex-col overflow-hidden rounded-2xl bg-[#FFFFFF] shadow-[0_2px_12px_rgba(30,10,60,0.06)]"
        >
          <div className="flex items-center justify-between border-b border-[#EEEDF2] px-4 py-3">
            <h2 className="font-display text-sm font-bold text-[#1E0A3C]">
              {es ? "En esta vista" : "In this map view"}
            </h2>
            <span className="rounded-full bg-[#FFF0EB] px-2.5 py-0.5 text-xs font-semibold text-[#D1410C]">
              {inViewEvents.length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-3">
            {inViewEvents.length === 0 ? (
              <EmptyState
                title={es ? "No hay eventos en esta zona" : "No events in this map area"}
                description={
                  es
                    ? "Aleja el mapa o quita un filtro para ver más lugares."
                    : "Zoom out or clear a filter to see more nearby spots."
                }
                actionLabel={es ? "Limpiar filtros" : "Reset filters"}
                onAction={() => {
                  setDatePreset("all");
                  setSelectedCategories([]);
                  setCountyFilter("all");
                }}
              />
            ) : (
              <div className="space-y-2">
                {inViewEvents.map((ev) => {
                  const color = COUNTY_COLORS[ev.county] ?? "#1E0A3C";
                  const active = highlightedId === ev.id;
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      onMouseEnter={() => setHighlightedId(ev.id)}
                      onMouseLeave={() => setHighlightedId(null)}
                      onFocus={() => setHighlightedId(ev.id)}
                      onClick={() => openEventModal(ev)}
                      className={`w-full cursor-pointer rounded-xl p-3 text-left transition-colors ${
                        active ? "bg-[#FFF0EB]" : "bg-[#F8F7FA]/65 hover:bg-[#FFF0EB]/70"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                        <span className="inline-flex items-center gap-1.5 text-[#585163]">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: color }}
                            aria-hidden="true"
                          />
                          {ev.county}
                        </span>
                        <span className="text-[#D1410C]">
                          {formatEventDate(ev.start_time, locale)} · {formatEventTime(ev.start_time, locale)}
                        </span>
                      </div>
                      <p className="font-display mt-1 line-clamp-2 text-sm font-bold text-[#1E0A3C]">
                        {ev.title}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-[#585163]">
                        <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span className="truncate">{ev.location}</span>
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
