"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookmarkCheck,
  BookOpen,
  Building2,
  CalendarDays,
  MapPin,
  PlusCircle,
  Search,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";
import { computeEventScore } from "@/lib/scoring";
import { CATEGORIES } from "@/lib/constants";
import type { CategoryKey, CountyRegion, ServiceCategory } from "@/types/sunroom";
import { EventPinCard } from "@/components/pins/EventPinCard";
import { CrisisHelplineStrip } from "@/components/services/CrisisHelplineStrip";
import { ServiceCard } from "@/components/services/ServiceCard";
import { SERVICE_CATEGORY_META } from "@/lib/i18n";
import { SunroomIntroPage } from "@/components/intro/SunroomIntroPage";

export default function HomePage() {
  const {
    events,
    services,
    activeUser,
    isAuthenticated,
    userEvents,
    boards,
    getFriendsGoingCount,
    setOnboardingOpen,
    setSuggestModalOpen,
    locale,
    t,
  } = useSunroom();

  const [feedMode, setFeedMode] = useState<"events" | "services">("events");
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey | "all">("all");
  const [selectedServiceCategory, setSelectedServiceCategory] = useState<ServiceCategory | "all">("all");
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

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return services.filter((svc) => {
      if (selectedServiceCategory !== "all" && svc.service_category !== selectedServiceCategory) {
        return false;
      }
      if (countyFilter !== "all" && svc.county !== countyFilter) return false;
      if (accessibleOnly && svc.access_needs.length === 0) return false;
      if (q) {
        const hay = `${svc.name} ${svc.org} ${svc.description} ${svc.eligibility} ${svc.county}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [services, selectedServiceCategory, countyFilter, accessibleOnly, searchQuery]);

  const hubTabs = [
    {
      href: "/my-stuff",
      title: t("navMyStuff"),
      subtitle: locale === "es" ? `${savedCount} guardados o inscritos` : `${savedCount} saved or signed-up pins`,
      icon: BookmarkCheck,
      accent: "bg-[#FFDE96]/45",
    },
    {
      href: "/map",
      title: locale === "es" ? "Mapa Vecinal" : "Neighborhood Map",
      subtitle:
        locale === "es"
          ? `${events.length + services.length} lugares en 6 condados`
          : `${events.length + services.length} geocoded 6-county Tampa Bay spots`,
      icon: MapPin,
      accent: "bg-[#62C4DA]/25",
    },
    {
      href: "/social",
      title: locale === "es" ? "Círculos Comunitarios" : "Community Circles",
      subtitle:
        locale === "es"
          ? `${boards.length} tableros y mensajes`
          : `${boards.length} shared boards & neighbor DMs`,
      icon: Users,
      accent: "bg-[#FA855A]/25",
    },
    {
      href: "/sources",
      title: locale === "es" ? "Fuentes Verificadas" : "Cited Sources",
      subtitle: locale === "es" ? "Calendarios y organizaciones oficiales" : "Verified local calendars & org citations",
      icon: BookOpen,
      accent: "bg-[#F3EDE4]",
    },
    {
      href: "/about",
      title: locale === "es" ? "Planificación y Métricas" : "Planning & Metrics",
      subtitle: locale === "es" ? "Auditoría WCAG, personas y telemetría" : "WCAG audit, personas & live telemetry",
      icon: BarChart3,
      accent: "bg-[#FFDE96]/35",
    },
  ];

  if (!isAuthenticated) {
    return <SunroomIntroPage />;
  }

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 sm:py-10">
      {/* Calm Editorial Hero */}
      <section className="editorial-panel px-6 py-8 sm:px-10 sm:py-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C93638]">
              {isAuthenticated ? `${t("heroWelcomePrefix")} ${activeUser.name}` : "Guest Preview"} · {t("regionTagline")}
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#2A1512] sm:text-4xl">
              {t("heroGuestTitle")}
            </h1>
            <p className="mt-2 text-sm text-[#5E433D] sm:text-base">
              {t("heroSubtitle")}
            </p>
          </div>
          <div className="no-print flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setOnboardingOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D6C9B8] bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#2A1512] shadow-xs hover:border-[#C93638]"
            >
              <span>{t("tuneInterests")}</span>
            </button>
            <button
              type="button"
              onClick={() => setSuggestModalOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#C93638] px-4 py-2 text-xs font-semibold text-[#FAF7F2] shadow-xs hover:opacity-95"
            >
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              <span>{t("suggestResource")}</span>
            </button>
            <Link
              href="/account"
              className="inline-flex min-h-[44px] items-center rounded-full border border-[#D6C9B8] bg-[#FAF7F2] px-4 py-2 text-xs font-semibold text-[#2A1512] transition-colors hover:border-[#C93638]"
            >
              {isAuthenticated ? t("account") : t("signIn")}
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

      {/* 24/7 Crisis & Community Helplines */}
      <CrisisHelplineStrip />

      {/* Segmented Feed Mode: Events vs. Ongoing Services */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label={locale === "es" ? "Tipo de recurso" : "Resource type"}
          className="flex w-full flex-wrap gap-1 rounded-2xl border border-[#E6DDD1] bg-[#FFFFFF] p-1 shadow-xs sm:inline-flex sm:w-auto sm:rounded-full"
        >
          <button
            type="button"
            role="tab"
            aria-selected={feedMode === "events"}
            onClick={() => setFeedMode("events")}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
              feedMode === "events"
                ? "bg-[#2A1512] text-[#FAF7F2]"
                : "text-[#2A1512] hover:bg-[#F3EDE4]"
            }`}
          >
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            <span>
              {t("tabEvents")} ({events.length})
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={feedMode === "services"}
            onClick={() => setFeedMode("services")}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
              feedMode === "services"
                ? "bg-[#C93638] text-[#FAF7F2]"
                : "text-[#2A1512] hover:bg-[#F3EDE4]"
            }`}
          >
            <Building2 className="h-4 w-4" aria-hidden="true" />
            <span>
              {t("tabServices")} ({services.length})
            </span>
          </button>
        </div>
      </div>

      {/* Clean Filter & Search Controls */}
      <section aria-label="Filter community pins" className="no-print space-y-4">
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
              placeholder={feedMode === "events" ? t("searchPlaceholder") : t("serviceSearchPlaceholder")}
              className="w-full min-h-[44px] rounded-full border border-[#D6C9B8] bg-[#FFFFFF] py-2.5 pl-11 pr-4 text-sm text-[#2A1512] placeholder:text-[#5E433D]/75"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[#5E433D]" aria-hidden="true" />
            <select
              aria-label="Filter by county"
              value={countyFilter}
              onChange={(e) => setCountyFilter(e.target.value as "all" | CountyRegion)}
              className="min-h-[44px] w-full max-w-full rounded-full border border-[#D6C9B8] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#2A1512] sm:w-auto"
            >
              <option value="all">{t("allRegions")}</option>
              <option value="Pasco">Pasco County</option>
              <option value="Hillsborough">Hillsborough County</option>
              <option value="Pinellas">Pinellas County</option>
              <option value="Hernando">Hernando County</option>
              <option value="Polk">Polk County</option>
              <option value="Manatee">Manatee County</option>
            </select>

            {feedMode === "events" && (
              <button
                type="button"
                aria-pressed={freeOnly}
                onClick={() => setFreeOnly((p) => !p)}
                className={`min-h-[44px] rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  freeOnly
                    ? "border-[#C93638] bg-[#C93638] text-[#FAF7F2]"
                    : "border-[#D6C9B8] bg-[#FFFFFF] text-[#2A1512] hover:bg-[#F3EDE4]"
                }`}
              >
                {t("freeOnly")}
              </button>
            )}

            <button
              type="button"
              aria-pressed={accessibleOnly}
              onClick={() => setAccessibleOnly((p) => !p)}
              className={`min-h-[44px] rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${
                accessibleOnly
                  ? "border-[#2A1512] bg-[#FFDE96]/70 text-[#2A1512]"
                  : "border-[#D6C9B8] bg-[#FFFFFF] text-[#2A1512] hover:bg-[#F3EDE4]"
              }`}
            >
              {t("accessibilityInfo")}
            </button>
          </div>
        </div>

        {/* Category Pills */}
        {feedMode === "events" ? (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter pins by category">
            <button
              type="button"
              aria-pressed={selectedCategory === "all"}
              onClick={() => setSelectedCategory("all")}
              className={`min-h-[40px] rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                selectedCategory === "all"
                  ? "border-[#C93638] bg-[#C93638] text-[#FAF7F2]"
                  : "border-[#E6DDD1] bg-[#FFFFFF] text-[#2A1512] hover:bg-[#F3EDE4]"
              }`}
            >
              {t("allCategories")} ({events.length})
            </button>
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(cat.key)}
                  className={`min-h-[40px] rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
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
        ) : (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter services by category">
            <button
              type="button"
              aria-pressed={selectedServiceCategory === "all"}
              onClick={() => setSelectedServiceCategory("all")}
              className={`min-h-[40px] rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                selectedServiceCategory === "all"
                  ? "border-[#C93638] bg-[#C93638] text-[#FAF7F2]"
                  : "border-[#E6DDD1] bg-[#FFFFFF] text-[#2A1512] hover:bg-[#F3EDE4]"
              }`}
            >
              {t("allCategories")} ({services.length})
            </button>
            {(Object.keys(SERVICE_CATEGORY_META) as ServiceCategory[]).map((key) => {
              const active = selectedServiceCategory === key;
              const meta = SERVICE_CATEGORY_META[key];
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedServiceCategory(key)}
                  className={`min-h-[40px] rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "border-[#2A1512] bg-[#FFDE96] text-[#2A1512]"
                      : "border-[#E6DDD1] bg-[#FFFFFF] text-[#2A1512] hover:bg-[#F3EDE4]"
                  }`}
                >
                  {locale === "es" ? meta.es : meta.en}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Uniform Score-Ordered Grid */}
      {feedMode === "events" ? (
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
              <h2 className="font-serif text-xl font-semibold text-[#C93638]">{t("emptyEventsTitle")}</h2>
              <p className="mt-2 text-sm text-[#5E433D]">{t("emptyEventsHint")}</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("all");
                  setCountyFilter("all");
                  setFreeOnly(false);
                  setAccessibleOnly(false);
                  setSearchQuery("");
                }}
                className="mt-4 min-h-[44px] rounded-full bg-[#C93638] px-5 py-2 text-sm font-semibold text-[#FAF7F2]"
              >
                {t("resetFilters")}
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
      ) : (
        <section aria-label="Ongoing community services directory">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#5E433D]">
            <span>
              Showing <strong className="text-[#2A1512]">{filteredServices.length}</strong> verified ongoing organizations &amp; services
            </span>
            <span>Walk-in hours, eligibility, languages &amp; direct phone copy</span>
          </div>

          {filteredServices.length === 0 ? (
            <div className="editorial-panel p-12 text-center">
              <h2 className="font-serif text-xl font-semibold text-[#C93638]">{t("emptyServicesTitle")}</h2>
              <p className="mt-2 text-sm text-[#5E433D]">{t("emptyServicesHint")}</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedServiceCategory("all");
                  setCountyFilter("all");
                  setAccessibleOnly(false);
                  setSearchQuery("");
                }}
                className="mt-4 min-h-[44px] rounded-full bg-[#C93638] px-5 py-2 text-sm font-semibold text-[#FAF7F2]"
              >
                {t("resetFilters")}
              </button>
            </div>
          ) : (
            <div className="uniform-grid">
              {filteredServices.map((svc) => (
                <ServiceCard key={svc.id} service={svc} />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
