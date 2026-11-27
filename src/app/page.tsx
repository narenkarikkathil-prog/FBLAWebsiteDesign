"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { MapPin, Search, SlidersHorizontal, Sun } from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";
import { computeEventScore } from "@/lib/scoring";
import { CATEGORIES } from "@/lib/constants";
import type { CategoryKey } from "@/types/sunroom";
import { EventPinCard } from "@/components/pins/EventPinCard";

export default function HomePage() {
  const {
    events,
    activeUser,
    userEvents,
    getFriendsGoingCount,
    setOnboardingOpen,
  } = useSunroom();

  const [selectedCategory, setSelectedCategory] = useState<CategoryKey | "all">("all");
  const [countyFilter, setCountyFilter] = useState<"all" | "Pasco" | "Hillsborough">("all");
  const [freeOnly, setFreeOnly] = useState(false);
  const [accessibleOnly, setAccessibleOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const starredCategories = useMemo(() => {
    const set = new Set<CategoryKey>();
    const starredIds = new Set(
      userEvents
        .filter((ue) => ue.user_id === activeUser.id && ue.starred)
        .map((ue) => ue.event_id),
    );
    for (const ev of events) {
      if (starredIds.has(ev.id)) {
        ev.category.forEach((c) => set.add(c));
      }
    }
    return set;
  }, [events, userEvents, activeUser.id]);

  const scoredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return events
      .filter((ev) => {
        if (selectedCategory !== "all" && !ev.category.includes(selectedCategory)) return false;
        if (countyFilter !== "all" && ev.county !== countyFilter) return false;
        if (freeOnly && ev.price > 0) return false;
        if (accessibleOnly && ev.access_needs.length === 0) return false;
        if (q) {
          const hay = `${ev.title} ${ev.org} ${ev.location} ${ev.description} ${ev.county}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .map((ev) => computeEventScore(ev, activeUser, getFriendsGoingCount(ev.id), starredCategories))
      .sort((a, b) => b.score - a.score);
  }, [
    events,
    selectedCategory,
    countyFilter,
    freeOnly,
    accessibleOnly,
    searchQuery,
    activeUser,
    getFriendsGoingCount,
    starredCategories,
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Local Warm Hero */}
      <section className="mb-8 rounded-[26px] border-2 border-[#2A1512] bg-[#FFFDF5] p-6 shadow-[6px_6px_0px_#2A1512] sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#2A1512] bg-[#FFDE96] px-3 py-1 text-xs font-bold text-[#2A1512]">
              <Sun className="h-3.5 w-3.5 text-[#C93638]" aria-hidden="true" />
              <span>Good afternoon, {activeUser.name} · Personalized for your neighborhood</span>
            </p>
            <h1 className="mt-3 font-serif text-3xl font-bold leading-tight text-[#C93638] sm:text-4xl">
              What&apos;s happening around Pasco &amp; Hillsborough
            </h1>
            <p className="mt-2 text-base font-medium text-[#2A1512]">
              From Elfers senior lunches and Lutz church picnics to NAMI support circles and Tampa sensory-friendly museum mornings—pinned in one sunny spot.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setOnboardingOpen(true)}
              className="rounded-full border-2 border-[#2A1512] bg-[#FA855A] px-4 py-2 text-sm font-bold text-[#2A1512] shadow-[3px_3px_0px_#2A1512] hover:bg-[#ff946d]"
            >
              Personalize My Pins
            </button>
            <Link
              href="/map"
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#2A1512] bg-[#62C4DA] px-4 py-2 text-sm font-bold text-[#2A1512] shadow-[3px_3px_0px_#2A1512] hover:bg-[#77cfe3]"
            >
              <MapPin className="h-4 w-4" aria-hidden="true" />
              <span>Open Map View</span>
            </Link>
          </div>
        </div>

        {/* Search & Quick Filters */}
        <div className="mt-6 flex flex-col gap-4 border-t-2 border-[#2A1512]/10 pt-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <label htmlFor="feed-search" className="visually-hidden">
                Search local events, churches, libraries, and support groups
              </label>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#2A1512]"
                aria-hidden="true"
              />
              <input
                id="feed-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Lutz, New Port Richey, Tampa, church, bingo, volunteer..."
                className="w-full rounded-full border-2 border-[#2A1512] bg-[#F6FFEA] py-2.5 pl-10 pr-4 text-sm font-medium text-[#2A1512] placeholder:text-[#4D2C26]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-[#2A1512]" aria-hidden="true" />
              <select
                aria-label="Filter by county"
                value={countyFilter}
                onChange={(e) => setCountyFilter(e.target.value as "all" | "Pasco" | "Hillsborough")}
                className="rounded-full border-2 border-[#2A1512] bg-[#FFFDF5] px-3 py-2 text-xs font-bold text-[#2A1512]"
              >
                <option value="all">Both Counties</option>
                <option value="Pasco">Pasco County</option>
                <option value="Hillsborough">Hillsborough County</option>
              </select>

              <button
                type="button"
                aria-pressed={freeOnly}
                onClick={() => setFreeOnly((p) => !p)}
                className={`rounded-full border-2 border-[#2A1512] px-3.5 py-2 text-xs font-bold ${
                  freeOnly ? "bg-[#C93638] text-[#F6FFEA]" : "bg-[#FFFDF5] text-[#2A1512]"
                }`}
              >
                Free Only
              </button>

              <button
                type="button"
                aria-pressed={accessibleOnly}
                onClick={() => setAccessibleOnly((p) => !p)}
                className={`rounded-full border-2 border-[#2A1512] px-3.5 py-2 text-xs font-bold ${
                  accessibleOnly ? "bg-[#62C4DA] text-[#2A1512]" : "bg-[#FFFDF5] text-[#2A1512]"
                }`}
              >
                Accessibility Info
              </button>
            </div>
          </div>

          {/* Category Chips */}
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter pins by category">
            <button
              type="button"
              aria-pressed={selectedCategory === "all"}
              onClick={() => setSelectedCategory("all")}
              className={`rounded-full border-2 border-[#2A1512] px-3.5 py-1.5 text-xs font-bold ${
                selectedCategory === "all"
                  ? "bg-[#C93638] text-[#F6FFEA] shadow-[2px_2px_0px_#2A1512]"
                  : "bg-[#FFFDF5] text-[#2A1512] hover:bg-[#FFDE96]"
              }`}
            >
              All ({events.length})
            </button>
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(cat.key)}
                  className={`rounded-full border-2 border-[#2A1512] px-3.5 py-1.5 text-xs font-bold ${
                    active
                      ? "bg-[#FFDE96] text-[#2A1512] shadow-[2px_2px_0px_#2A1512]"
                      : "bg-[#FFFDF5] text-[#2A1512] hover:bg-[#FFDE96]/60"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Masonry Board */}
      <section aria-label="Personalized community event board">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#4D2C26]">
          <span>
            Showing <strong className="text-[#2A1512]">{scoredEvents.length}</strong> curated community pins (sized L / M / S by your personal score)
          </span>
          <span>Click any pin to flip it open for full address, accessibility &amp; sign-up</span>
        </div>

        {scoredEvents.length === 0 ? (
          <div className="rounded-3xl border-2 border-[#2A1512] bg-[#FFFDF5] p-10 text-center">
            <h2 className="font-serif text-xl font-bold text-[#C93638]">No pins match those filters yet</h2>
            <p className="mt-2 text-sm text-[#2A1512]">
              Try clearing your search or switching back to Both Counties.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setCountyFilter("all");
                setFreeOnly(false);
                setAccessibleOnly(false);
                setSearchQuery("");
              }}
              className="mt-4 rounded-full border-2 border-[#2A1512] bg-[#FFDE96] px-5 py-2 text-sm font-bold text-[#2A1512]"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="masonry-grid">
            {scoredEvents.map((scored, idx) => (
              <EventPinCard key={scored.event.id} scored={scored} index={idx} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
