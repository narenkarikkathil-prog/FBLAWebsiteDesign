"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookmarkCheck,
  BookOpen,
  MapPin,
  Search,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";
import { computeEventScore } from "@/lib/scoring";
import { CATEGORIES } from "@/lib/constants";
import type { CategoryKey, CountyRegion } from "@/types/sunroom";
import { EventPinCard } from "@/components/pins/EventPinCard";

export default function HomePage() {
  const {
    events,
    activeUser,
    isAuthenticated,
    userEvents,
    boards,
    getFriendsGoingCount,
    setOnboardingOpen,
  } = useSunroom();

  const [selectedCategory, setSelectedCategory] = useState<CategoryKey | "all">("all");
  const [countyFilter, setCountyFilter] = useState<"all" | CountyRegion>("all");
  const [freeOnly, setFreeOnly] = useState(false);
  const [accessibleOnly, setAccessibleOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const savedCount = useMemo(
    () =>
      userEvents.filter(
        (ue) => ue.user_id === activeUser.id && (ue.signed_up || ue.starred || ue.bookmarked),
      ).length,
    [userEvents, activeUser.id],
  );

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

  // Sort uniform cards strictly by personalized relevance score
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

  const hubTabs = [
    {
      href: "/my-stuff",
      title: "My Stuff",
      subtitle: `${savedCount} saved or signed-up pins`,
      icon: BookmarkCheck,
      accent: "bg-[#FFDE96]/45",
    },
    {
      href: "/map",
      title: "Neighborhood Map",
      subtitle: `${events.length} geocoded Pasco & Hillsborough spots`,
      icon: MapPin,
      accent: "bg-[#62C4DA]/25",
    },
    {
      href: "/social",
      title: "Community Circles",
      subtitle: `${boards.length} shared boards & neighbor DMs`,
      icon: Users,
      accent: "bg-[#FA855A]/25",
    },
    {
      href: "/sources",
      title: "Cited Sources",
      subtitle: "Verified local calendars & org citations",
      icon: BookOpen,
      accent: "bg-[#F3EDE4]",
    },
    {
      href: "/about",
      title: "Planning & Metrics",
      subtitle: "WCAG audit, personas & live telemetry",
      icon: BarChart3,
      accent: "bg-[#FFDE96]/35",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 sm:py-10">
      {/* Calm Editorial Hero */}
      <section className="editorial-panel px-6 py-8 sm:px-10 sm:py-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C93638]">
              {isAuthenticated ? `Welcome back, ${activeUser.name}` : "Guest Preview"} · Pasco &amp; Hillsborough, FL
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#2A1512] sm:text-4xl">
              Your neighborhood calendar, arranged with warmth.
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[#5E433D]">
              Libraries, seniors (60+) socials, church outreach, support circles, and sensory-friendly mornings—sorted by what fits you best.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setOnboardingOpen(true)}
              className="rounded-full bg-[#C93638] px-5 py-2.5 text-sm font-semibold text-[#FAF7F2] transition-colors hover:bg-[#b02c2e]"
            >
              Tune Interests
            </button>
            <Link
              href="/account"
              className="rounded-full border border-[#D6C9B8] bg-[#FAF7F2] px-5 py-2.5 text-sm font-semibold text-[#2A1512] transition-colors hover:border-[#C93638]"
            >
              {isAuthenticated ? "Account Settings" : "Sign In"}
            </Link>
          </div>
        </div>

        {/* Organized Hub Tabs Strip */}
        <nav aria-label="Workspace sections" className="mt-8 grid gap-3 border-t border-[#EFE8DC] pt-6 sm:grid-cols-2 lg:grid-cols-5">
          {hubTabs.map(({ href, title, subtitle, icon: Icon, accent }) => (
            <Link
              key={href}
              href={href}
              className="group flex items-start justify-between gap-3 rounded-2xl border border-[#ECE4D8] bg-[#FAF7F2]/70 p-3.5 transition-all hover:border-[#C93638]/50 hover:bg-[#FFFFFF]"
            >
              <div className="flex items-start gap-3">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${accent} text-[#2A1512]`}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-serif text-sm font-semibold text-[#2A1512] group-hover:text-[#C93638]">
                    {title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#5E433D]">{subtitle}</p>
                </div>
              </div>
              <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-[#5E433D] opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:text-[#C93638] group-hover:opacity-100" aria-hidden="true" />
            </Link>
          ))}
        </nav>
      </section>

      {/* Clean Filter & Search Controls */}
      <section aria-label="Filter community pins" className="space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <label htmlFor="feed-search" className="visually-hidden">
              Search local events, churches, libraries, and support groups
            </label>
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5E433D]"
              aria-hidden="true"
            />
            <input
              id="feed-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Lutz, New Port Richey, Tampa, church, seniors, volunteer..."
              className="w-full rounded-full border border-[#D6C9B8] bg-[#FFFFFF] py-2.5 pl-11 pr-4 text-sm text-[#2A1512] placeholder:text-[#5E433D]/75"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[#5E433D]" aria-hidden="true" />
            <select
              aria-label="Filter by county"
              value={countyFilter}
              onChange={(e) => setCountyFilter(e.target.value as "all" | CountyRegion)}
              className="rounded-full border border-[#D6C9B8] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#2A1512]"
            >
              <option value="all">All Regions</option>
              <option value="Pasco">Pasco County</option>
              <option value="Hillsborough">Hillsborough County</option>
              <option value="Pinellas">Pinellas County</option>
              <option value="Hernando">Hernando County</option>
              <option value="Polk">Polk County</option>
              <option value="Manatee">Manatee County</option>
            </select>

            <button
              type="button"
              aria-pressed={freeOnly}
              onClick={() => setFreeOnly((p) => !p)}
              className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${
                freeOnly
                  ? "border-[#C93638] bg-[#C93638] text-[#FAF7F2]"
                  : "border-[#D6C9B8] bg-[#FFFFFF] text-[#2A1512] hover:bg-[#F3EDE4]"
              }`}
            >
              Free Only
            </button>

            <button
              type="button"
              aria-pressed={accessibleOnly}
              onClick={() => setAccessibleOnly((p) => !p)}
              className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${
                accessibleOnly
                  ? "border-[#2A1512] bg-[#FFDE96]/70 text-[#2A1512]"
                  : "border-[#D6C9B8] bg-[#FFFFFF] text-[#2A1512] hover:bg-[#F3EDE4]"
              }`}
            >
              Accessibility Info
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter pins by category">
          <button
            type="button"
            aria-pressed={selectedCategory === "all"}
            onClick={() => setSelectedCategory("all")}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              selectedCategory === "all"
                ? "border-[#C93638] bg-[#C93638] text-[#FAF7F2]"
                : "border-[#E6DDD1] bg-[#FFFFFF] text-[#2A1512] hover:bg-[#F3EDE4]"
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
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "border-[#2A1512] bg-[#FFDE96] text-[#2A1512]"
                    : "border-[#E6DDD1] bg-[#FFFFFF] text-[#2A1512] hover:bg-[#F3EDE4]"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Uniform Score-Ordered Grid */}
      <section aria-label="Personalized community event board">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#5E433D]">
          <span>
            Showing <strong className="text-[#2A1512]">{scoredEvents.length}</strong> listings sorted by relevance for{" "}
            <strong className="text-[#2A1512]">{isAuthenticated ? activeUser.name : "Guest Preview"}</strong>
          </span>
          <span>Click any card to flip for full details &amp; registration</span>
        </div>

        {scoredEvents.length === 0 ? (
          <div className="editorial-panel p-12 text-center">
            <h2 className="font-serif text-xl font-semibold text-[#C93638]">No listings match those filters</h2>
            <p className="mt-2 text-sm text-[#5E433D]">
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
              className="mt-4 rounded-full bg-[#C93638] px-5 py-2 text-sm font-semibold text-[#FAF7F2]"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="uniform-grid">
            {scoredEvents.map((scored, idx) => (
              <EventPinCard key={scored.event.id} scored={scored} rank={idx} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
