"use client";

import React, { useMemo, useState } from "react";
import {
  MapPin,
  PlusCircle,
  SlidersHorizontal,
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

type DiscoverTab = "all" | "for_you" | "today" | "weekend" | "services";

export default function HomePage() {
  const {
    events,
    services,
    activeUser,
    isAuthenticated,
    guestBrowsing,
    userEvents,
    getFriendsGoingCount,
    setOnboardingOpen,
    setSuggestModalOpen,
    globalSearchQuery,
    setGlobalSearchQuery,
    globalCountyFilter,
    setGlobalCountyFilter,
    locale,
    t,
  } = useSunroom();

  const [activeTab, setActiveTab] = useState<DiscoverTab>("all");
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey | "all">("all");
  const [selectedServiceCategory, setSelectedServiceCategory] = useState<ServiceCategory | "all">("all");
  const [freeOnly, setFreeOnly] = useState(false);
  const [accessibleOnly, setAccessibleOnly] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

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
    const q = globalSearchQuery.trim().toLowerCase();
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const endOfToday = startOfToday + 24 * 60 * 60 * 1000;

    return events
      .filter((ev) => {
        if (selectedCategory !== "all" && !ev.category.includes(selectedCategory)) return false;
        if (globalCountyFilter !== "all" && ev.county !== globalCountyFilter) return false;
        if (freeOnly && ev.price > 0) return false;
        if (accessibleOnly && ev.access_needs.length === 0) return false;
        if (q) {
          const hay = `${ev.title} ${ev.org} ${ev.location} ${ev.description} ${ev.county}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (activeTab === "today") {
          const ts = new Date(ev.start_time).getTime();
          if (ts < startOfToday || ts >= endOfToday) return false;
        } else if (activeTab === "weekend") {
          const d = new Date(ev.start_time).getDay();
          if (d !== 0 && d !== 5 && d !== 6) return false;
        }
        return true;
      })
      .map((ev) => computeEventScore(ev, activeUser, getFriendsGoingCount(ev.id), starredCategories))
      .filter((scored) => (activeTab === "for_you" ? scored.score >= 0.45 : true))
      .sort((a, b) => b.score - a.score);
  }, [
    events,
    selectedCategory,
    globalCountyFilter,
    freeOnly,
    accessibleOnly,
    globalSearchQuery,
    activeTab,
    activeUser,
    getFriendsGoingCount,
    starredCategories,
  ]);

  const filteredServices = useMemo(() => {
    const q = globalSearchQuery.trim().toLowerCase();
    return services.filter((svc) => {
      if (selectedServiceCategory !== "all" && svc.service_category !== selectedServiceCategory) {
        return false;
      }
      if (globalCountyFilter !== "all" && svc.county !== globalCountyFilter) return false;
      if (accessibleOnly && svc.access_needs.length === 0) return false;
      if (q) {
        const hay = `${svc.name} ${svc.org} ${svc.description} ${svc.eligibility} ${svc.county}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [services, selectedServiceCategory, globalCountyFilter, accessibleOnly, globalSearchQuery]);

  if (!isAuthenticated && !guestBrowsing) {
    return <SunroomIntroPage />;
  }

  const es = locale === "es";
  const TABS: { id: DiscoverTab; label: string }[] = [
    { id: "all", label: es ? "Todos" : "All" },
    { id: "for_you", label: es ? "Para Ti" : "For You" },
    { id: "today", label: es ? "Hoy" : "Today" },
    { id: "weekend", label: es ? "Este Fin de Semana" : "This Weekend" },
    { id: "services", label: es ? `Servicios (${services.length})` : `Ongoing Services (${services.length})` },
  ];

  const feedMode = activeTab === "services" ? "services" : "events";

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-6 sm:py-9">
      {/* Clean Editorial Hero Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#D1410C]">
            {t("heroWelcomePrefix")} {activeUser.name} · {t("regionTagline")}
          </p>
          <h1 className="font-display mt-1.5 text-2xl font-extrabold tracking-[-0.025em] text-[#1E0A3C] sm:text-4xl">
            {es
              ? "Encuentra tu próximo evento o recurso en Tampa Bay"
              : "Find your next local event or resource in Tampa Bay"}
          </h1>
          <p className="mt-1.5 text-sm text-[#585163]">
            {t("heroSubtitle")}
          </p>
        </div>

        <div className="no-print flex shrink-0 flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setOnboardingOpen(true)}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#1E0A3C] transition-colors hover:bg-[#F8F7FA]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#585163]" aria-hidden="true" />
            <span>{t("tuneInterests")}</span>
          </button>
          <button
            type="button"
            onClick={() => setSuggestModalOpen(true)}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-[#D1410C] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#B8380A]"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            <span>{t("suggestResource")}</span>
          </button>
        </div>
      </section>

      {/* Low-Profile 24/7 Crisis & Community Helplines Strip */}
      <CrisisHelplineStrip />

      {/* Horizontal Underline Tabs */}
      <div className="no-print border-b border-[#EEEDF2]">
        <div
          role="tablist"
          aria-label={es ? "Explorar categorías" : "Discover views"}
          className="-mb-px flex items-center gap-4 overflow-x-auto sm:gap-6"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 cursor-pointer whitespace-nowrap border-b-2 pb-3 text-sm transition-colors ${
                  active
                    ? "border-[#D1410C] font-bold text-[#1E0A3C]"
                    : "border-transparent font-medium text-[#585163] hover:text-[#1E0A3C]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Compact Category & Utility Filter Strip (Collapsible on Phone) */}
      <section aria-label="Filter community pins" className="no-print space-y-3">
        {/* Mobile Compact Filter Bar (< 640px) */}
        <div className="flex items-center justify-between gap-2 sm:hidden">
          <button
            type="button"
            aria-expanded={mobileFiltersOpen}
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] px-3 text-xs font-semibold text-[#1E0A3C]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#D1410C]" aria-hidden="true" />
            <span>{es ? "Filtros" : "Filters"}</span>
            {(selectedCategory !== "all" ||
              selectedServiceCategory !== "all" ||
              globalCountyFilter !== "all" ||
              freeOnly ||
              accessibleOnly) && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D1410C] px-1 text-[10px] font-bold text-white">
                {(selectedCategory !== "all" || selectedServiceCategory !== "all" ? 1 : 0) +
                  (globalCountyFilter !== "all" ? 1 : 0) +
                  (freeOnly ? 1 : 0) +
                  (accessibleOnly ? 1 : 0)}
              </span>
            )}
          </button>

          <div
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 ${
              globalCountyFilter !== "all"
                ? "border-[#D1410C] bg-[#FFF0EB] text-[#D1410C]"
                : "border-[#D2D0D7] bg-[#FFFFFF] text-[#3A3247]"
            }`}
          >
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <select
              aria-label="Filter by county on mobile"
              value={globalCountyFilter}
              onChange={(e) => setGlobalCountyFilter(e.target.value as "all" | CountyRegion)}
              className="max-w-[140px] cursor-pointer truncate bg-transparent text-xs font-semibold focus:outline-none"
            >
              <option value="all">{t("allRegions")}</option>
              <option value="Pasco">Pasco</option>
              <option value="Hillsborough">Hillsborough</option>
              <option value="Pinellas">Pinellas</option>
              <option value="Hernando">Hernando</option>
              <option value="Polk">Polk</option>
              <option value="Manatee">Manatee</option>
            </select>
          </div>
        </div>

        <div
          className={`${
            mobileFiltersOpen ? "flex" : "hidden"
          } flex-col gap-3 rounded-xl bg-[#F8F7FA] p-3 sm:flex sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:rounded-none sm:bg-transparent sm:p-0`}
        >
        {feedMode === "events" ? (
          <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0" role="group" aria-label="Filter pins by category">
            <button
              type="button"
              aria-pressed={selectedCategory === "all"}
              onClick={() => setSelectedCategory("all")}
              className={`h-8 shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors ${
                selectedCategory === "all"
                  ? "bg-[#1E0A3C] text-white"
                  : "bg-[#F8F7FA] text-[#3A3247] hover:bg-[#EEEDF2]"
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
                  className={`h-8 shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-[#FFF0EB] text-[#D1410C]"
                      : "bg-[#F8F7FA] text-[#3A3247] hover:bg-[#EEEDF2]"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0" role="group" aria-label="Filter services by category">
            <button
              type="button"
              aria-pressed={selectedServiceCategory === "all"}
              onClick={() => setSelectedServiceCategory("all")}
              className={`h-8 cursor-pointer rounded-lg px-3 text-xs font-semibold transition-colors ${
                selectedServiceCategory === "all"
                  ? "bg-[#1E0A3C] text-white"
                  : "bg-[#F8F7FA] text-[#3A3247] hover:bg-[#EEEDF2]"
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
                  className={`h-8 cursor-pointer rounded-lg px-3 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-[#FFF0EB] text-[#D1410C]"
                      : "bg-[#F8F7FA] text-[#3A3247] hover:bg-[#EEEDF2]"
                  }`}
                >
                  {locale === "es" ? meta.es : meta.en}
                </button>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <div
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 transition-colors ${
              globalCountyFilter !== "all"
                ? "border-[#D1410C] bg-[#FFF0EB] text-[#D1410C]"
                : "border-[#D2D0D7] bg-[#FFFFFF] text-[#3A3247] hover:bg-[#F8F7FA]"
            }`}
          >
            <MapPin
              className={`h-3.5 w-3.5 shrink-0 ${
                globalCountyFilter !== "all" ? "text-[#D1410C]" : "text-[#716B7A]"
              }`}
              aria-hidden="true"
            />
            <label htmlFor="discover-county-filter" className="visually-hidden">
              Filter by county
            </label>
            <select
              id="discover-county-filter"
              aria-label="Filter by county"
              value={globalCountyFilter}
              onChange={(e) => setGlobalCountyFilter(e.target.value as "all" | CountyRegion)}
              className="cursor-pointer bg-transparent pr-1 text-xs font-semibold focus:outline-none"
            >
              <option value="all">{t("allRegions")}</option>
              <option value="Pasco">Pasco County</option>
              <option value="Hillsborough">Hillsborough County</option>
              <option value="Pinellas">Pinellas County</option>
              <option value="Hernando">Hernando County</option>
              <option value="Polk">Polk County</option>
              <option value="Manatee">Manatee County</option>
            </select>
          </div>

          {feedMode === "events" && (
            <button
              type="button"
              aria-pressed={freeOnly}
              onClick={() => setFreeOnly((p) => !p)}
              className={`h-8 cursor-pointer rounded-lg border px-3 text-xs font-semibold transition-colors ${
                freeOnly
                  ? "border-[#0F766E] bg-[#ECFDF5] text-[#0F766E]"
                  : "border-[#D2D0D7] bg-[#FFFFFF] text-[#3A3247] hover:bg-[#F8F7FA]"
              }`}
            >
              {t("freeOnly")}
            </button>
          )}

          <button
            type="button"
            aria-pressed={accessibleOnly}
            onClick={() => setAccessibleOnly((p) => !p)}
            className={`h-8 cursor-pointer rounded-lg border px-3 text-xs font-semibold transition-colors ${
              accessibleOnly
                ? "border-[#D1410C] bg-[#FFF0EB] text-[#D1410C]"
                : "border-[#D2D0D7] bg-[#FFFFFF] text-[#3A3247] hover:bg-[#F8F7FA]"
            }`}
          >
            {t("accessibilityInfo")}
          </button>
        </div>
        </div>
      </section>

      {/* 3-4 Column Responsive Marketplace Grid */}
      {feedMode === "events" ? (
        <section aria-label="Personalized community event board">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#716B7A]">
            <span>
              Showing <strong className="font-semibold text-[#1E0A3C]">{scoredEvents.length}</strong>{" "}
              events sorted by relevance
              {globalSearchQuery.trim() ? ` for “${globalSearchQuery.trim()}”` : ""}
            </span>
            <span>Click any card for details &amp; registration</span>
          </div>

          {scoredEvents.length === 0 ? (
            <div className="rounded-xl bg-[#F8F7FA] p-12 text-center">
              <h2 className="font-display text-lg font-bold text-[#1E0A3C]">{t("emptyEventsTitle")}</h2>
              <p className="mt-1.5 text-sm text-[#585163]">{t("emptyEventsHint")}</p>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("all");
                  setSelectedCategory("all");
                  setGlobalCountyFilter("all");
                  setFreeOnly(false);
                  setAccessibleOnly(false);
                  setGlobalSearchQuery("");
                }}
                className="mt-4 h-10 cursor-pointer rounded-lg bg-[#D1410C] px-5 text-sm font-semibold text-white hover:bg-[#B8380A]"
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
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#716B7A]">
            <span>
              Showing <strong className="font-semibold text-[#1E0A3C]">{filteredServices.length}</strong>{" "}
              verified ongoing organizations &amp; services
            </span>
            <span>Walk-in hours, eligibility, languages &amp; direct phone copy</span>
          </div>

          {filteredServices.length === 0 ? (
            <div className="rounded-xl bg-[#F8F7FA] p-12 text-center">
              <h2 className="font-display text-lg font-bold text-[#1E0A3C]">{t("emptyServicesTitle")}</h2>
              <p className="mt-1.5 text-sm text-[#585163]">{t("emptyServicesHint")}</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedServiceCategory("all");
                  setGlobalCountyFilter("all");
                  setAccessibleOnly(false);
                  setGlobalSearchQuery("");
                }}
                className="mt-4 h-10 cursor-pointer rounded-lg bg-[#D1410C] px-5 text-sm font-semibold text-white hover:bg-[#B8380A]"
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
