"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Menu,
  X,
  Search,
  MapPin,
  UserCircle2,
  LogIn,
  Bell,
  RotateCcw,
  Check,
  Languages,
} from "lucide-react";
import { SunroomLogo } from "@/components/brand/SunroomLogo";
import { UserAvatar } from "@/components/brand/UserAvatar";
import { useSunroom } from "@/context/SunroomContext";
import { trackMetric } from "@/lib/analytics";
import type { TranslationKey } from "@/lib/i18n";
import type { CountyRegion } from "@/types/sunroom";

const NAV_ITEMS: { href: string; labelKey: TranslationKey }[] = [
  { href: "/", labelKey: "navDiscover" },
  { href: "/my-stuff", labelKey: "navMyStuff" },
  { href: "/map", labelKey: "navMap" },
  { href: "/social", labelKey: "navSocial" },
  { href: "/groups", labelKey: "navGroups" },
  { href: "/sources", labelKey: "navSources" },
  { href: "/about", labelKey: "navMetrics" },
];

const COUNTIES: CountyRegion[] = [
  "Pasco",
  "Hillsborough",
  "Pinellas",
  "Hernando",
  "Polk",
  "Manatee",
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);
  const notifContainerRef = useRef<HTMLDivElement>(null);
  const notifBellRef = useRef<HTMLButtonElement>(null);
  const a11yContainerRef = useRef<HTMLDivElement>(null);
  const a11yBtnRef = useRef<HTMLButtonElement>(null);

  const {
    events,
    activeUser,
    isAuthenticated,
    isAdmin,
    dismissedAlerts,
    dismissStatusAlert,
    restoreStatusAlert,
    userNotifications,
    acceptFriend,
    declineFriend,
    dismissUserNotification,
    undismissUserNotification,
    clearAllNotifications,
    openEventModal,
    locale,
    setLocale,
    textSize,
    setTextSize,
    highContrast,
    setHighContrast,
    dyslexiaSpacing,
    setDyslexiaSpacing,
    limitMotion,
    setLimitMotion,
    resetA11ySettings,
    globalSearchQuery,
    setGlobalSearchQuery,
    globalCountyFilter,
    setGlobalCountyFilter,
    signupFlowActive,
    t,
  } = useSunroom();

  useEffect(() => {
    trackMetric("page_view");
  }, [pathname]);

  useEffect(() => {
    if (!notifOpen && !a11yOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (notifOpen) {
          setNotifOpen(false);
          notifBellRef.current?.focus();
        }
        if (a11yOpen) {
          setA11yOpen(false);
          a11yBtnRef.current?.focus();
        }
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (notifOpen && notifContainerRef.current && !notifContainerRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (a11yOpen && a11yContainerRef.current && !a11yContainerRef.current.contains(e.target as Node)) {
        setA11yOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [notifOpen, a11yOpen]);

  const scheduleEvents = events.filter((ev) => ev.status !== "active");
  const dismissedKeys = new Set(
    dismissedAlerts.map((d) => `${d.event_id}|${d.status_version}`),
  );
  const unreadAlerts = scheduleEvents.filter(
    (ev) => !dismissedKeys.has(`${ev.id}|${ev.status_updated_at}`),
  );
  const dismissedNotifications = scheduleEvents.filter((ev) =>
    dismissedKeys.has(`${ev.id}|${ev.status_updated_at}`),
  );

  const activeUserNotifs = userNotifications.filter((n) => !n.dismissed);
  const dismissedUserNotifs = userNotifications.filter((n) => Boolean(n.dismissed));
  const unreadUserNotifs = activeUserNotifs.filter((n) => !n.read);
  const totalUnreadCount = unreadAlerts.length + unreadUserNotifs.length;
  const totalDismissedCount = dismissedNotifications.length + dismissedUserNotifs.length;
  const hasAnyActiveNotifications = unreadAlerts.length > 0 || activeUserNotifs.length > 0;

  const es = locale === "es";

  const formatStatus = (status: string) =>
    status === "cancelled"
      ? es
        ? "Cancelado"
        : "Cancelled"
      : status === "postponed"
        ? es
          ? "Pospuesto"
          : "Postponed"
        : es
          ? "Cambio de Hora"
          : "Time Changed";

  const statusPillClass = (status: string) => {
    if (status === "cancelled") {
      return "bg-[#FEF2F2] text-[#C93638]";
    }
    if (status === "postponed") {
      return "bg-[#FFF8E6] text-[#7A4F01]";
    }
    return "bg-[#FFF0EB] text-[#D1410C]";
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pathname !== "/") {
      router.push("/");
    }
  };

  if (signupFlowActive) return null;

  return (
    <header className="sticky top-0 z-[1100] border-b border-[#EEEDF2] bg-[#FFFFFF]">
      <a
        href="#main-content"
        className="visually-hidden fixed left-3 top-3 z-50 rounded-lg border border-[#EEEDF2] bg-[#FFFFFF] px-4 py-2 text-sm font-semibold text-[#1E0A3C] shadow-md"
      >
        {t("skipToContent")}
      </a>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Left: Wordmark + Integrated Search Bar */}
        <div className="flex min-w-0 flex-1 items-center gap-6 overflow-hidden lg:gap-8">
          <Link
            href="/"
            aria-label="Sunroom Home"
            className="shrink-0 rounded-lg py-0.5 max-[400px]:scale-95 max-[400px]:origin-left"
          >
            <SunroomLogo size="sm" />
          </Link>

          <form
            onSubmit={handleSearchSubmit}
            role="search"
            aria-label={locale === "es" ? "Buscar eventos y recursos" : "Search events and resources"}
            className="hidden h-10 w-full max-w-[280px] min-w-0 items-center overflow-hidden rounded-full border border-[#EEEDF2] bg-[#F8F7FA] pl-3.5 pr-1 transition-colors focus-within:border-[#D2D0D7] focus-within:bg-[#FFFFFF] focus-within:shadow-[0_2px_8px_rgba(30,10,60,0.06)] md:flex"
          >
            <Search className="mr-2 h-3.5 w-3.5 shrink-0 text-[#716B7A]" aria-hidden="true" />
            <label htmlFor="header-search-input" className="visually-hidden">
              {locale === "es" ? "Buscar eventos y recursos" : "Search events & resources"}
            </label>
            <input
              id="header-search-input"
              type="search"
              value={globalSearchQuery}
              onChange={(e) => setGlobalSearchQuery(e.target.value)}
              placeholder={locale === "es" ? "Buscar eventos y recursos..." : "Search events & resources..."}
              className="min-w-0 flex-1 bg-transparent text-xs font-medium text-[#1E0A3C] placeholder:text-[#716B7A] focus:outline-none"
            />
            <button
              type="submit"
              aria-label={locale === "es" ? "Buscar" : "Search"}
              className="ml-1 inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#D1410C] text-white transition-colors hover:bg-[#B8380A]"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </form>
        </div>

        {/* Center-Right: Clean Text Navigation Links with Active Bottom Border */}
        <nav aria-label="Primary" className="hidden h-full shrink-0 items-center gap-0.5 xl:flex">
          {NAV_ITEMS.map(({ href, labelKey }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex h-full shrink-0 items-center whitespace-nowrap border-b-2 px-2.5 text-[13px] transition-colors ${
                  active
                    ? "border-[#D1410C] font-semibold text-[#1E0A3C]"
                    : "border-transparent font-medium text-[#585163] hover:text-[#1E0A3C]"
                }`}
              >
                {t(labelKey)}
              </Link>
            );
          })}
          {isAdmin && (
            <Link
              href="/admin"
              aria-current={pathname === "/admin" ? "page" : undefined}
              className={`inline-flex h-full shrink-0 items-center whitespace-nowrap border-b-2 px-2.5 text-[13px] transition-colors ${
                pathname === "/admin"
                  ? "border-[#1E0A3C] font-bold text-[#1E0A3C]"
                  : "border-transparent font-semibold text-[#D1410C] hover:text-[#1E0A3C]"
              }`}
            >
              Admin
            </Link>
          )}
        </nav>

        {/* Right Controls: Aa/EN + Notifications + Account */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Accessibility & Language Popover */}
          <div className="relative" ref={a11yContainerRef}>
            <button
              ref={a11yBtnRef}
              type="button"
              onClick={() => {
                setNotifOpen(false);
                setA11yOpen((prev) => !prev);
              }}
              aria-expanded={a11yOpen}
              aria-label={t("a11yButtonLabel")}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-[#3A3247] transition-colors hover:bg-[#F8F7FA] hover:text-[#1E0A3C]"
            >
              <Languages className="h-4 w-4 text-[#D1410C]" aria-hidden="true" />
              <span className="hidden min-[390px]:inline">Aa /</span>
              <span>{locale.toUpperCase()}</span>
            </button>

            {a11yOpen && (
              <div
                role="dialog"
                aria-label={t("a11yTitle")}
                className="fixed left-4 right-4 top-16 z-[1150] rounded-xl border border-[#EEEDF2] bg-[#FFFFFF] p-4 text-[#3A3247] shadow-[0_12px_32px_rgba(30,10,60,0.12)] sm:absolute sm:left-auto sm:right-0 sm:top-11 sm:w-88"
              >
                <div className="flex items-center justify-between border-b border-[#EEEDF2] pb-2.5">
                  <h2 className="font-display text-sm font-bold text-[#1E0A3C]">
                    {t("a11yTitle")}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setA11yOpen(false);
                      a11yBtnRef.current?.focus();
                    }}
                    aria-label="Close accessibility menu"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#585163] hover:bg-[#F8F7FA] hover:text-[#1E0A3C]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-3.5 space-y-4 text-xs">
                  {/* Segmented Language Control */}
                  <div>
                    <span className="block font-semibold text-[#1E0A3C]">{t("languageLabel")}</span>
                    <div className="mt-1.5 grid grid-cols-2 rounded-lg bg-[#F8F7FA] p-1">
                      {(["en", "es"] as const).map((code) => (
                        <button
                          key={code}
                          type="button"
                          aria-pressed={locale === code}
                          onClick={() => setLocale(code)}
                          className={`min-h-[34px] cursor-pointer rounded-md px-3 py-1 font-semibold transition-all ${
                            locale === code
                              ? "bg-[#FFFFFF] text-[#1E0A3C] shadow-xs"
                              : "text-[#585163] hover:text-[#1E0A3C]"
                          }`}
                        >
                          {code === "en" ? "English" : "Español"}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Segmented Text Size Control */}
                  <div>
                    <span className="block font-semibold text-[#1E0A3C]">{t("textSizeLabel")}</span>
                    <div className="mt-1.5 grid grid-cols-3 rounded-lg bg-[#F8F7FA] p-1">
                      {(
                        [
                          { id: "default", label: t("textSizeDefault") },
                          { id: "large", label: t("textSizeLarge") },
                          { id: "xl", label: t("textSizeXL") },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={textSize === opt.id}
                          onClick={() => setTextSize(opt.id)}
                          className={`min-h-[34px] cursor-pointer rounded-md px-2 py-1 font-semibold transition-all ${
                            textSize === opt.id
                              ? "bg-[#FFFFFF] text-[#D1410C] shadow-xs"
                              : "text-[#585163] hover:text-[#1E0A3C]"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Modern Toggle Switches */}
                  <div className="space-y-2.5 border-t border-[#EEEDF2] pt-3">
                    <label className="flex min-h-[36px] cursor-pointer items-center justify-between gap-3">
                      <span className="font-medium text-[#3A3247]">{t("highContrastLabel")}</span>
                      <span className="relative inline-flex items-center">
                        <input
                          type="checkbox"
                          checked={highContrast}
                          onChange={(e) => setHighContrast(e.target.checked)}
                          className="peer sr-only"
                        />
                        <span className="h-5 w-9 rounded-full bg-[#D2D0D7] transition-colors peer-checked:bg-[#D1410C] peer-focus-visible:ring-2 peer-focus-visible:ring-[#D1410C] peer-focus-visible:ring-offset-2" />
                        <span className="pointer-events-none absolute left-0.5 h-4 w-4 rounded-full bg-white shadow-xs transition-transform peer-checked:translate-x-4" />
                      </span>
                    </label>

                    <label className="flex min-h-[36px] cursor-pointer items-center justify-between gap-3">
                      <span className="font-medium text-[#3A3247]">{t("dyslexiaSpacingLabel")}</span>
                      <span className="relative inline-flex items-center">
                        <input
                          type="checkbox"
                          checked={dyslexiaSpacing}
                          onChange={(e) => setDyslexiaSpacing(e.target.checked)}
                          className="peer sr-only"
                        />
                        <span className="h-5 w-9 rounded-full bg-[#D2D0D7] transition-colors peer-checked:bg-[#D1410C] peer-focus-visible:ring-2 peer-focus-visible:ring-[#D1410C] peer-focus-visible:ring-offset-2" />
                        <span className="pointer-events-none absolute left-0.5 h-4 w-4 rounded-full bg-white shadow-xs transition-transform peer-checked:translate-x-4" />
                      </span>
                    </label>

                    <label className="flex min-h-[36px] cursor-pointer items-center justify-between gap-3">
                      <span className="font-medium text-[#3A3247]">{t("limitMotionLabel")}</span>
                      <span className="relative inline-flex items-center">
                        <input
                          type="checkbox"
                          checked={limitMotion}
                          onChange={(e) => setLimitMotion(e.target.checked)}
                          className="peer sr-only"
                        />
                        <span className="h-5 w-9 rounded-full bg-[#D2D0D7] transition-colors peer-checked:bg-[#D1410C] peer-focus-visible:ring-2 peer-focus-visible:ring-[#D1410C] peer-focus-visible:ring-offset-2" />
                        <span className="pointer-events-none absolute left-0.5 h-4 w-4 rounded-full bg-white shadow-xs transition-transform peer-checked:translate-x-4" />
                      </span>
                    </label>
                  </div>

                  <button
                    type="button"
                    onClick={resetA11ySettings}
                    className="w-full min-h-[38px] cursor-pointer rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] px-3 py-1.5 font-semibold text-[#585163] transition-colors hover:bg-[#F8F7FA] hover:text-[#1E0A3C]"
                  >
                    {t("resetA11y")}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Notifications Bell */}
          <div className="relative" ref={notifContainerRef}>
            <button
              ref={notifBellRef}
              type="button"
              onClick={() => {
                setA11yOpen(false);
                setNotifOpen((prev) => !prev);
              }}
              aria-expanded={notifOpen}
              aria-label={`${t("notifications")} (${totalUnreadCount} active, ${totalDismissedCount} dismissed)`}
              className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#3A3247] transition-colors hover:bg-[#F8F7FA] hover:text-[#1E0A3C]"
            >
              <Bell className="h-4.5 w-4.5" aria-hidden="true" />
              {totalUnreadCount > 0 ? (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D1410C] px-1 text-[10px] font-bold text-white">
                  {totalUnreadCount}
                </span>
              ) : totalDismissedCount > 0 ? (
                <span
                  className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#F05537]"
                  aria-hidden="true"
                />
              ) : null}
            </button>

            {notifOpen && (
              <div
                role="dialog"
                aria-label="Schedule notifications and dismissed alerts"
                className="fixed left-4 right-4 top-16 z-[1150] max-h-[75dvh] overflow-y-auto rounded-xl border border-[#EEEDF2] bg-[#FFFFFF] p-4 text-[#3A3247] shadow-[0_12px_32px_rgba(30,10,60,0.12)] sm:absolute sm:left-auto sm:right-0 sm:top-11 sm:w-96"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[#EEEDF2] pb-2.5">
                  <h2 className="font-display text-sm font-bold text-[#1E0A3C]">
                    {t("notifications")}
                  </h2>
                  <div className="flex items-center gap-1.5">
                    {hasAnyActiveNotifications && (
                      <button
                        type="button"
                        onClick={clearAllNotifications}
                        className="cursor-pointer rounded-md bg-[#F8F7FA] px-2.5 py-1 text-[11px] font-semibold text-[#D1410C] transition-colors hover:bg-[#FFF0EB]"
                      >
                        {es ? "Borrar Todo" : "Clear All"}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        notifBellRef.current?.focus();
                      }}
                      aria-label={es ? "Cerrar notificaciones" : "Close notifications"}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#585163] hover:bg-[#F8F7FA]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Friend Requests & Circle Notifications */}
                {activeUserNotifs.length > 0 && (
                  <div className="mt-3 border-b border-[#EEEDF2] pb-3">
                    <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#D1410C]">
                      {es ? "Actividad de Amigos y Círculos" : "Friend & Circle Activity"} ({activeUserNotifs.length})
                    </p>
                    <div className="divide-y divide-[#EEEDF2]">
                      {activeUserNotifs.map((notif) => (
                        <div key={notif.id} className="py-2.5 first:pt-1 last:pb-1">
                          <p className="text-xs font-medium text-[#1E0A3C]">{notif.message}</p>
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            {notif.type === "friend_request" && notif.related_id ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => acceptFriend(notif.related_id!)}
                                  className="cursor-pointer rounded-md bg-[#D1410C] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#B8380A]"
                                >
                                  {es ? "Aceptar" : "Accept"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => declineFriend(notif.related_id!)}
                                  className="cursor-pointer rounded-md border border-[#D2D0D7] bg-[#FFFFFF] px-2.5 py-1 text-[11px] font-semibold text-[#3A3247] hover:bg-[#F8F7FA]"
                                >
                                  {es ? "Rechazar" : "Decline"}
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => dismissUserNotification(notif.id)}
                                className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[#585163] hover:text-[#1E0A3C]"
                              >
                                <Check className="h-3 w-3" aria-hidden="true" />
                                <span>{es ? "Descartar" : "Dismiss"}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Unread / Active Schedule Alerts */}
                <div className="mt-3">
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#716B7A]">
                    {es ? "Avisos Activos" : "Active Updates"} ({unreadAlerts.length})
                  </p>
                  {unreadAlerts.length === 0 ? (
                    <p className="rounded-lg bg-[#F8F7FA] p-3 text-xs text-[#585163]">
                      {es
                        ? "Todos los avisos de horario actuales han sido revisados."
                        : "All current schedule notices have been reviewed."}
                    </p>
                  ) : (
                    <div className="divide-y divide-[#EEEDF2]">
                      {unreadAlerts.map((ev) => (
                        <div key={ev.id} className="py-2.5 first:pt-1 last:pb-1">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusPillClass(ev.status)}`}
                            >
                              {formatStatus(ev.status)}
                            </span>
                            <button
                              type="button"
                              onClick={() => dismissStatusAlert(ev)}
                              className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-[#716B7A] hover:text-[#1E0A3C]"
                            >
                              <Check className="h-3 w-3" aria-hidden="true" />
                              <span>{es ? "Descartar" : "Dismiss"}</span>
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setNotifOpen(false);
                              openEventModal(ev);
                            }}
                            className="mt-1 block cursor-pointer text-left text-xs font-semibold text-[#1E0A3C] hover:text-[#D1410C]"
                          >
                            {ev.title}
                          </button>
                          {ev.status_note && (
                            <p className="mt-0.5 text-xs text-[#585163]">{ev.status_note}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Dismissed Notifications History */}
                <div className="mt-3 border-t border-[#EEEDF2] pt-3">
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#716B7A]">
                    {es ? "Descartadas" : "Dismissed"} ({totalDismissedCount})
                  </p>
                  {totalDismissedCount === 0 ? (
                    <p className="rounded-lg bg-[#F8F7FA] p-3 text-xs text-[#585163]">
                      {es
                        ? "Aún no hay notificaciones ni avisos descartados."
                        : "No dismissed notifications or schedule alerts yet."}
                    </p>
                  ) : (
                    <div className="divide-y divide-[#EEEDF2]">
                      {dismissedUserNotifs.map((notif) => (
                        <div key={notif.id} className="py-2.5 first:pt-1 last:pb-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-block rounded-full bg-[#F8F7FA] px-2 py-0.5 text-[10px] font-semibold text-[#585163]">
                              {es ? "Actividad" : "Circle Activity"}
                            </span>
                            <button
                              type="button"
                              onClick={() => undismissUserNotification(notif.id)}
                              className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[#585163] hover:text-[#D1410C]"
                            >
                              <RotateCcw className="h-3 w-3" aria-hidden="true" />
                              <span>{es ? "Restaurar" : "Undismiss"}</span>
                            </button>
                          </div>
                          <p className="mt-1 text-xs font-medium text-[#585163]">{notif.message}</p>
                        </div>
                      ))}
                      {dismissedNotifications.map((ev) => (
                        <div key={ev.id} className="py-2.5 first:pt-1 last:pb-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-block rounded-full bg-[#F8F7FA] px-2 py-0.5 text-[10px] font-semibold text-[#585163]">
                              {formatStatus(ev.status)}
                            </span>
                            <button
                              type="button"
                              onClick={() => restoreStatusAlert(ev)}
                              className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[#585163] hover:text-[#D1410C]"
                            >
                              <RotateCcw className="h-3 w-3" aria-hidden="true" />
                              <span>{es ? "Restaurar" : "Undismiss"}</span>
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setNotifOpen(false);
                              openEventModal(ev);
                            }}
                            className="mt-1 block cursor-pointer text-left text-xs font-semibold text-[#1E0A3C] hover:text-[#D1410C]"
                          >
                            {ev.title}
                          </button>
                          {ev.status_note && (
                            <p className="mt-0.5 text-xs text-[#585163]">{ev.status_note}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Account Button (desktop) */}
          <div className="hidden items-center gap-1.5 xl:inline-flex">
            {isAuthenticated && activeUser.username === "fbla_judge" && (
              <span className="rounded-full bg-[#FFF0EB] px-2.5 py-0.5 text-[11px] font-semibold text-[#D1410C]">
                {es ? "Modo juez" : "Judge mode"}
              </span>
            )}
            <Link
              href="/account"
              aria-current={pathname === "/account" ? "page" : undefined}
              className="inline-flex h-10 items-center gap-2 rounded-full px-2.5 text-[13px] font-semibold text-[#1E0A3C] transition-colors hover:bg-[#FFF0EB]"
            >
              {isAuthenticated ? (
                <>
                  <UserAvatar
                    name={activeUser.name}
                    userId={activeUser.id}
                    username={activeUser.username}
                    avatarPreset={activeUser.avatar_preset}
                    avatarUrl={activeUser.avatar_url}
                    size="xs"
                  />
                  <span>{t("account")}</span>
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4 text-[#D1410C]" aria-hidden="true" />
                  <span>{t("signIn")}</span>
                </>
              )}
            </Link>
          </div>

          {/* Mobile / Tablet Menu Button */}
          <button
            type="button"
            onClick={() => {
              setA11yOpen(false);
              setNotifOpen(false);
              setMobileOpen((prev) => !prev);
            }}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-[#1E0A3C] hover:bg-[#F8F7FA] xl:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Right Slide-Out Mobile / Tablet Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="mobile-drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reducedMotion ? 0.1 : 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-[1200] bg-[#1E0A3C]/40 backdrop-blur-[2px] xl:hidden"
              aria-hidden="true"
            />
            <motion.aside
              key="mobile-drawer-panel"
              id="mobile-nav-drawer"
              aria-label="Mobile navigation"
              initial={reducedMotion ? { opacity: 0 } : { x: "100%" }}
              animate={reducedMotion ? { opacity: 1 } : { x: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { x: "100%" }}
              transition={{
                duration: reducedMotion ? 0.12 : 0.24,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="fixed inset-y-0 right-0 z-[1250] flex w-[82vw] max-w-[320px] flex-col bg-[#FFFFFF] shadow-2xl xl:hidden"
            >
              <div className="flex h-16 items-center justify-between border-b border-[#EEEDF2] px-5">
                <SunroomLogo size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#585163] hover:bg-[#F8F7FA] hover:text-[#1E0A3C]"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-4">
                <form
                  onSubmit={(e) => {
                    handleSearchSubmit(e);
                    setMobileOpen(false);
                  }}
                  className="mb-4 flex h-10 items-center rounded-lg border border-[#D2D0D7] bg-[#F8F7FA] px-3 md:hidden"
                >
                  <Search className="mr-2 h-4 w-4 shrink-0 text-[#716B7A]" aria-hidden="true" />
                  <input
                    type="search"
                    value={globalSearchQuery}
                    onChange={(e) => setGlobalSearchQuery(e.target.value)}
                    placeholder={locale === "es" ? "Buscar eventos y recursos" : "Search events & resources"}
                    className="min-w-0 flex-1 bg-transparent text-xs font-medium text-[#1E0A3C] placeholder:text-[#716B7A] focus:outline-none"
                  />
                </form>

                <nav aria-label="Mobile" className="flex flex-col gap-1">
                  {NAV_ITEMS.map(({ href, labelKey }) => {
                    const active = pathname === href;
                    return (
                      <Link
                        key={href}
                        href={href}
                        onClick={() => setMobileOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={`flex min-h-[44px] items-center rounded-lg px-3.5 py-2.5 text-sm ${
                          active
                            ? "bg-[#FFF0EB] font-semibold text-[#D1410C]"
                            : "font-medium text-[#3A3247] hover:bg-[#F8F7FA]"
                        }`}
                      >
                        <span>{t(labelKey)}</span>
                      </Link>
                    );
                  })}
                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      aria-current={pathname === "/admin" ? "page" : undefined}
                      className={`flex min-h-[44px] items-center rounded-lg px-3.5 py-2.5 text-sm ${
                        pathname === "/admin"
                          ? "bg-[#1E0A3C] font-semibold text-white"
                          : "font-semibold text-[#D1410C] hover:bg-[#FFF0EB]"
                      }`}
                    >
                      <span>Admin Portal</span>
                    </Link>
                  )}
                </nav>
              </div>

              <div className="border-t border-[#EEEDF2] p-4">
                <Link
                  href="/account"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center gap-2.5 rounded-lg bg-[#F8F7FA] px-3.5 py-2.5 text-sm font-semibold text-[#1E0A3C] hover:bg-[#EEEDF2]"
                >
                  <UserCircle2 className="h-4 w-4 text-[#D1410C]" aria-hidden="true" />
                  <span>{isAuthenticated ? `${t("account")} (${activeUser.name})` : t("signIn")}</span>
                </Link>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
