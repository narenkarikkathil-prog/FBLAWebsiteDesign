"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Plus, SlidersHorizontal, X } from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";
import { computeEventScore } from "@/lib/scoring";
import { CATEGORIES } from "@/lib/constants";
import type { CategoryKey, CountyRegion, ServiceCategory } from "@/types/sunroom";
import { EventPinCard } from "@/components/pins/EventPinCard";
import { CrisisHelplineStrip } from "@/components/services/CrisisHelplineStrip";
import { ServiceCard } from "@/components/services/ServiceCard";
import { SERVICE_CATEGORY_META } from "@/lib/i18n";
import { SunroomIntroPage } from "@/components/intro/SunroomIntroPage";
import { EmptyState } from "@/components/ui/EmptyState";
import { getTimeOfDayGreeting, normalizeTampaBayDate, TAMPA_BAY_TIMEZONE } from "@/lib/time";

type DiscoverTab = "all" | "for_you" | "today" | "weekend" | "services";
type SortOption = "relevance" | "date_asc" | "time_asc" | "price_asc";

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
  const [sortBy, setSortBy] = useState<SortOption>("relevance");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(16);
  const filterBtnRef = useRef<HTMLButtonElement>(null);
  const filterPopoverRef = useRef<HTMLDivElement>(null);
  const gridTopRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const updatePageSize = () => {
      const w = window.innerWidth;
      if (w < 640) setPageSize(8);
      else if (w < 1024) setPageSize(12);
      else if (w < 1280) setPageSize(15);
      else setPageSize(16);
    };
    updatePageSize();
    window.addEventListener("resize", updatePageSize);
    return () => window.removeEventListener("resize", updatePageSize);
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, selectedCategory, globalCountyFilter, freeOnly, accessibleOnly, sortBy, globalSearchQuery]);

  useEffect(() => {
    if (!filtersOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setFiltersOpen(false);
        filterBtnRef.current?.focus();
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (filterPopoverRef.current && !filterPopoverRef.current.contains(e.target as Node)) {
        setFiltersOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [filtersOpen]);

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
      .sort((a, b) => {
        if (sortBy === "date_asc") {
          const ta = normalizeTampaBayDate(a.event.start_time)?.getTime() ?? 0;
          const tb = normalizeTampaBayDate(b.event.start_time)?.getTime() ?? 0;
          return ta - tb;
        }
        if (sortBy === "time_asc") {
          const getMinutes = (iso: string) => {
            const d = normalizeTampaBayDate(iso);
            if (!d) return 0;
            const parts = new Intl.DateTimeFormat("en-US", {
              timeZone: TAMPA_BAY_TIMEZONE,
              hour: "numeric",
              minute: "2-digit",
              hour12: false,
            })
              .format(d)
              .split(":");
            return (Number(parts[0]) % 24) * 60 + Number(parts[1] ?? 0);
          };
          const diff = getMinutes(a.event.start_time) - getMinutes(b.event.start_time);
          if (diff !== 0) return diff;
          return (
            (normalizeTampaBayDate(a.event.start_time)?.getTime() ?? 0) -
            (normalizeTampaBayDate(b.event.start_time)?.getTime() ?? 0)
          );
        }
        if (sortBy === "price_asc") {
          if (a.event.price !== b.event.price) return a.event.price - b.event.price;
          return b.score - a.score;
        }
        return b.score - a.score;
      });
  }, [
    events,
    selectedCategory,
    globalCountyFilter,
    freeOnly,
    accessibleOnly,
    sortBy,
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
  const firstName = activeUser.name?.trim().split(/\s+/)[0] || (es ? "Vecino" : "Neighbor");
  const greeting = getTimeOfDayGreeting(locale);

  const TABS: { id: DiscoverTab; label: string }[] = [
    { id: "all", label: es ? "Todo" : "All" },
    { id: "for_you", label: es ? "Para ti" : "For you" },
    { id: "today", label: es ? "Hoy" : "Today" },
    { id: "weekend", label: es ? "Fin de semana" : "Weekend" },
    { id: "services", label: es ? `Servicios (${services.length})` : `Services (${services.length})` },
  ];

  const feedMode = activeTab === "services" ? "services" : "events";
  const activePopoverCount =
    (globalCountyFilter !== "all" ? 1 : 0) +
    (feedMode === "events" && freeOnly ? 1 : 0) +
    (feedMode === "events" && sortBy !== "relevance" ? 1 : 0) +
    (accessibleOnly ? 1 : 0);

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 sm:py-8">
      {/* Warm Personal Greeting Header (no eyebrow, no orphan wrap) */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-balance text-2xl font-extrabold tracking-[-0.025em] text-[#1E0A3C] sm:text-4xl">
            {isAuthenticated
              ? `${greeting}, ${firstName}`
              : es
                ? "Qué hay cerca en Tampa Bay"
                : "What's on around Tampa Bay"}
          </h1>
          <p className="mt-1 text-sm text-[#585163]">
            {es
              ? "Reuniones vecinales, clases y apoyo local en los 6 condados."
              : "Neighborhood gatherings, classes, and local help in the Greater Tampa Bay area."}
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOnboardingOpen(true)}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full bg-[#FFF0EB] px-3.5 text-xs font-semibold text-[#D1410C] transition-colors hover:bg-[#FFDE96]/55"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{es ? "Ajustar intereses" : "Tune interests"}</span>
          </button>
          <button
            type="button"
            onClick={() => setSuggestModalOpen(true)}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-full px-3 text-xs font-semibold text-[#585163] transition-colors hover:bg-[#F8F7FA] hover:text-[#1E0A3C]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{es ? "Sugerir recurso" : "Suggest a resource"}</span>
          </button>
        </div>
      </section>

      {/* Compact, Calm Helpline Pill */}
      <CrisisHelplineStrip />

      {/* Consolidated Navigation Tabs + Scrollable Category Chips + Filters Popover */}
      <section aria-label="Filter community pins" className="no-print space-y-3">
        <div className="border-b border-[#EEEDF2]">
          <div
            role="tablist"
            aria-label={es ? "Explorar vistas" : "Discover views"}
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
                  className={`min-h-[44px] shrink-0 cursor-pointer whitespace-nowrap border-b-2 pb-2.5 text-sm transition-colors ${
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

        <div className="flex items-center justify-between gap-3">
          {/* Scrollable Category Chip Row */}
          {feedMode === "events" ? (
            <div
              className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-1"
              role="group"
              aria-label="Filter pins by category"
            >
              <button
                type="button"
                aria-pressed={selectedCategory === "all"}
                onClick={() => setSelectedCategory("all")}
                className={`min-h-[36px] shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 text-xs font-semibold transition-colors ${
                  selectedCategory === "all"
                    ? "bg-[#1E0A3C] text-white"
                    : "bg-[#F8F7FA] text-[#3A3247] hover:bg-[#EEEDF2]"
                }`}
              >
                {t("allCategories")}
              </button>
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedCategory(cat.key)}
                    className={`min-h-[36px] shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-[#FFF0EB] text-[#D1410C]"
                        : "bg-[#F8F7FA] text-[#3A3247] hover:bg-[#EEEDF2]"
                    }`}
                  >
                    {es ? cat.labelEs : cat.label}
                  </button>
                );
              })}
            </div>
          ) : (
            <div
              className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-1"
              role="group"
              aria-label="Filter services by category"
            >
              <button
                type="button"
                aria-pressed={selectedServiceCategory === "all"}
                onClick={() => setSelectedServiceCategory("all")}
                className={`min-h-[36px] shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 text-xs font-semibold transition-colors ${
                  selectedServiceCategory === "all"
                    ? "bg-[#1E0A3C] text-white"
                    : "bg-[#F8F7FA] text-[#3A3247] hover:bg-[#EEEDF2]"
                }`}
              >
                {t("allCategories")}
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
                    className={`min-h-[36px] shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-[#FFF0EB] text-[#D1410C]"
                        : "bg-[#F8F7FA] text-[#3A3247] hover:bg-[#EEEDF2]"
                    }`}
                  >
                    {es ? meta.es : meta.en}
                  </button>
                );
              })}
            </div>
          )}

          {/* Single Filters Popover */}
          <div className="relative shrink-0" ref={filterPopoverRef}>
            <button
              ref={filterBtnRef}
              type="button"
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen((p) => !p)}
              className={`inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                activePopoverCount > 0
                  ? "border-[#D1410C] bg-[#FFF0EB] text-[#D1410C]"
                  : "border-[#EEEDF2] bg-[#FFFFFF] text-[#1E0A3C] hover:bg-[#F8F7FA]"
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{es ? "Filtros" : "Filters"}</span>
              {activePopoverCount > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D1410C] px-1 text-[10px] font-bold text-white">
                  {activePopoverCount}
                </span>
              )}
            </button>

            {filtersOpen && (
              <div
                role="dialog"
                aria-label={es ? "Filtros adicionales" : "More filters"}
                className="fixed left-4 right-4 z-40 mt-2 rounded-2xl border border-[#EEEDF2] bg-[#FFFFFF] p-4 shadow-[0_12px_32px_rgba(30,10,60,0.12)] sm:absolute sm:left-auto sm:right-0 sm:top-11 sm:mt-0 sm:w-72"
              >
                <div className="flex items-center justify-between pb-2.5">
                  <h2 className="font-display text-sm font-bold text-[#1E0A3C]">
                    {es ? "Filtros" : "Filters"}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setFiltersOpen(false);
                      filterBtnRef.current?.focus();
                    }}
                    aria-label={es ? "Cerrar filtros" : "Close filters"}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#585163] hover:bg-[#F8F7FA]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label htmlFor="discover-county-filter" className="block font-semibold text-[#1E0A3C]">
                      {es ? "Condado" : "County"}
                    </label>
                    <select
                      id="discover-county-filter"
                      value={globalCountyFilter}
                      onChange={(e) => setGlobalCountyFilter(e.target.value as "all" | CountyRegion)}
                      className="mt-1.5 w-full min-h-[38px] cursor-pointer rounded-xl border border-[#D2D0D7] bg-[#FFFFFF] px-3 text-xs font-medium text-[#1E0A3C]"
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
                    <div>
                      <label htmlFor="discover-sort-filter" className="block font-semibold text-[#1E0A3C]">
                        {es ? "Ordenar por" : "Sort by"}
                      </label>
                      <select
                        id="discover-sort-filter"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as SortOption)}
                        className="mt-1.5 w-full min-h-[38px] cursor-pointer rounded-xl border border-[#D2D0D7] bg-[#FFFFFF] px-3 py-0 text-xs font-medium text-[#1E0A3C]"
                      >
                        <option value="relevance">{es ? "Mejor coincidencia" : "Best match"}</option>
                        <option value="date_asc">{es ? "Fecha (más próximos)" : "Date (soonest first)"}</option>
                        <option value="time_asc">{es ? "Hora del día (más temprano)" : "Time of day (earliest)"}</option>
                        <option value="price_asc">{es ? "Precio (gratis primero)" : "Price (free & lowest)"}</option>
                      </select>
                    </div>
                  )}

                  {feedMode === "events" && (
                    <label className="flex min-h-[38px] cursor-pointer items-center justify-between rounded-xl bg-[#F8F7FA] px-3 py-2">
                      <span className="font-semibold text-[#1E0A3C]">{t("freeOnly")}</span>
                      <input
                        type="checkbox"
                        checked={freeOnly}
                        onChange={(e) => setFreeOnly(e.target.checked)}
                        className="h-4 w-4 accent-[#D1410C]"
                      />
                    </label>
                  )}

                  <label className="flex min-h-[38px] cursor-pointer items-center justify-between rounded-xl bg-[#F8F7FA] px-3 py-2">
                    <span className="font-semibold text-[#1E0A3C]">{t("accessibilityInfo")}</span>
                    <input
                      type="checkbox"
                      checked={accessibleOnly}
                      onChange={(e) => setAccessibleOnly(e.target.checked)}
                      className="h-4 w-4 accent-[#D1410C]"
                    />
                  </label>

                  {activePopoverCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setGlobalCountyFilter("all");
                        setFreeOnly(false);
                        setAccessibleOnly(false);
                        setSortBy("relevance");
                      }}
                      className="w-full min-h-[36px] cursor-pointer rounded-full bg-[#FFF0EB] px-3 text-xs font-semibold text-[#D1410C] hover:bg-[#FFDE96]/50"
                    >
                      {t("resetFilters")}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Uniform Pin Board with Minimalist Pagination */}
      {feedMode === "events" ? (
        <section ref={gridTopRef} aria-label="Community event pins">
          {globalSearchQuery.trim() && (
            <p className="mb-3 text-xs text-[#585163]">
              {scoredEvents.length} {es ? "resultados para" : "results for"} “{globalSearchQuery.trim()}”
            </p>
          )}

          {scoredEvents.length === 0 ? (
            <EmptyState
              title={t("emptyEventsTitle")}
              description={t("emptyEventsHint")}
              actionLabel={t("resetFilters")}
              onAction={() => {
                setActiveTab("all");
                setSelectedCategory("all");
                setGlobalCountyFilter("all");
                setFreeOnly(false);
                setAccessibleOnly(false);
                setGlobalSearchQuery("");
              }}
            />
          ) : (
            (() => {
              const totalPages = Math.max(1, Math.ceil(scoredEvents.length / pageSize));
              const safePage = Math.min(currentPage, totalPages);
              const startIdx = (safePage - 1) * pageSize;
              const pageItems = scoredEvents.slice(startIdx, startIdx + pageSize);

              const goToPage = (p: number) => {
                setCurrentPage(p);
                const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                gridTopRef.current?.scrollIntoView({
                  behavior: reduced ? "auto" : "smooth",
                  block: "start",
                });
              };

              const pageNumbers: (number | "ellipsis")[] = [];
              for (let p = 1; p <= totalPages; p++) {
                if (
                  p === 1 ||
                  p === totalPages ||
                  (p >= safePage - 1 && p <= safePage + 1)
                ) {
                  pageNumbers.push(p);
                } else if (pageNumbers[pageNumbers.length - 1] !== "ellipsis") {
                  pageNumbers.push("ellipsis");
                }
              }

              return (
                <>
                  <div className="uniform-grid">
                    {pageItems.map((scored, idx) => (
                      <EventPinCard
                        key={scored.event.id}
                        scored={scored}
                        rank={startIdx + idx}
                      />
                    ))}
                  </div>

                  {totalPages > 1 && (
                    <nav
                      aria-label={es ? "Paginación de eventos" : "Event pages"}
                      className="no-print mt-10 flex items-center justify-center gap-1.5"
                    >
                      <button
                        type="button"
                        disabled={safePage <= 1}
                        onClick={() => goToPage(safePage - 1)}
                        aria-label={es ? "Página anterior" : "Previous page"}
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#585163] transition-colors hover:bg-[#FFF0EB] hover:text-[#D1410C] disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      </button>

                      {pageNumbers.map((item, i) =>
                        item === "ellipsis" ? (
                          <span
                            key={`e-${i}`}
                            className="px-1 text-xs font-medium text-[#585163]"
                            aria-hidden="true"
                          >
                            ···
                          </span>
                        ) : (
                          <button
                            key={item}
                            type="button"
                            onClick={() => goToPage(item)}
                            aria-current={item === safePage ? "page" : undefined}
                            aria-label={`${es ? "Página" : "Page"} ${item}`}
                            className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                              item === safePage
                                ? "bg-[#1E0A3C] text-white"
                                : "bg-[#F8F7FA] text-[#585163] hover:bg-[#FFF0EB] hover:text-[#D1410C]"
                            }`}
                          >
                            {item}
                          </button>
                        ),
                      )}

                      <button
                        type="button"
                        disabled={safePage >= totalPages}
                        onClick={() => goToPage(safePage + 1)}
                        aria-label={es ? "Página siguiente" : "Next page"}
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#585163] transition-colors hover:bg-[#FFF0EB] hover:text-[#D1410C] disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </nav>
                  )}
                </>
              );
            })()
          )}
        </section>
      ) : (
        <section aria-label="Ongoing community services directory">
          {filteredServices.length === 0 ? (
            <EmptyState
              title={t("emptyServicesTitle")}
              description={t("emptyServicesHint")}
              actionLabel={t("resetFilters")}
              onAction={() => {
                setSelectedServiceCategory("all");
                setGlobalCountyFilter("all");
                setAccessibleOnly(false);
                setGlobalSearchQuery("");
              }}
            />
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
