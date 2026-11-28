"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  Compass,
  BookmarkCheck,
  MapPin,
  Users,
  BookOpen,
  BarChart3,
  UserCircle2,
  LogIn,
  Bell,
  RotateCcw,
  Check,
} from "lucide-react";
import { SunroomLogo } from "@/components/brand/SunroomLogo";
import { useSunroom } from "@/context/SunroomContext";
import { trackMetric } from "@/lib/analytics";

const NAV_ITEMS = [
  { href: "/", label: "Discover", icon: Compass },
  { href: "/my-stuff", label: "My Stuff", icon: BookmarkCheck },
  { href: "/map", label: "Map", icon: MapPin },
  { href: "/social", label: "Social", icon: Users },
  { href: "/sources", label: "Sources", icon: BookOpen },
  { href: "/about", label: "Metrics", icon: BarChart3 },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifContainerRef = useRef<HTMLDivElement>(null);
  const notifBellRef = useRef<HTMLButtonElement>(null);

  const {
    events,
    activeUser,
    isAuthenticated,
    dismissedAlerts,
    dismissStatusAlert,
    restoreStatusAlert,
    userNotifications,
    acceptFriend,
    declineFriend,
    dismissUserNotification,
    openEventModal,
  } = useSunroom();

  useEffect(() => {
    trackMetric("page_view");
  }, [pathname]);

  // Close notifications popover on Escape or click outside
  useEffect(() => {
    if (!notifOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setNotifOpen(false);
        notifBellRef.current?.focus();
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (notifContainerRef.current && !notifContainerRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [notifOpen]);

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

  const unreadUserNotifs = userNotifications.filter((n) => !n.read);
  const totalUnreadCount = unreadAlerts.length + unreadUserNotifs.length;

  const formatStatus = (status: string) =>
    status === "cancelled"
      ? "Cancelled"
      : status === "postponed"
        ? "Postponed"
        : "Time Changed";

  return (
    <header className="sticky top-0 z-[1100] border-b border-[#E6DDD1] bg-[#FAF7F2]">
      <a
        href="#main-content"
        className="visually-hidden fixed left-3 top-3 z-50 rounded-full border border-[#E6DDD1] bg-[#FFFFFF] px-4 py-2 text-sm font-semibold text-[#2A1512] shadow-md"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex shrink-0 items-center gap-3">
          <Link href="/" aria-label="Sunroom Home" className="rounded-lg py-0.5">
            <SunroomLogo size="sm" />
          </Link>
          <span className="hidden text-xs font-medium text-[#5E433D] xl:inline-block">
            Pasco &amp; Hillsborough, FL
          </span>
        </div>

        {/* Desktop Nav */}
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#FFFFFF] font-semibold text-[#C93638] ring-1 ring-[#E6DDD1] shadow-xs"
                    : "text-[#2A1512] hover:bg-[#F3EDE4]"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Controls: Notifications Bell + Account Button */}
        <div className="flex shrink-0 items-center gap-2">
          {/* Notifications Bell (visible on all viewports) */}
          <div className="relative" ref={notifContainerRef}>
            <button
              ref={notifBellRef}
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-expanded={notifOpen}
              aria-label={`Notifications (${totalUnreadCount} active, ${dismissedNotifications.length} dismissed)`}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E6DDD1] bg-[#FFFFFF] text-[#2A1512] shadow-xs transition-colors hover:border-[#C93638]"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {totalUnreadCount > 0 ? (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C93638] px-1 text-[10px] font-bold text-[#FAF7F2]">
                  {totalUnreadCount}
                </span>
              ) : dismissedNotifications.length > 0 ? (
                <span
                  className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#FA855A]"
                  aria-hidden="true"
                />
              ) : null}
            </button>

            {notifOpen && (
              <div
                role="dialog"
                aria-label="Schedule notifications and dismissed alerts"
                className="fixed left-4 right-4 top-16 z-[1150] max-h-[75dvh] overflow-y-auto rounded-2xl border border-[#E6DDD1] bg-[#FFFFFF] p-4 text-[#2A1512] shadow-xl sm:absolute sm:left-auto sm:right-0 sm:top-11 sm:w-96"
              >
                <div className="flex items-center justify-between border-b border-[#EFE8DC] pb-2.5">
                  <h2 className="font-serif text-base font-semibold text-[#2A1512]">
                    Notifications
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      notifBellRef.current?.focus();
                    }}
                    aria-label="Close notifications"
                    className="rounded-full p-1 text-[#5E433D] hover:bg-[#FAF7F2]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Friend Requests & Circle Notifications */}
                {userNotifications.length > 0 && (
                  <div className="mt-3 space-y-2 border-b border-[#EFE8DC] pb-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C93638]">
                      Friend &amp; Circle Activity ({userNotifications.length})
                    </p>
                    {userNotifications.map((notif) => (
                      <div
                        key={notif.id}
                        className="rounded-xl border border-[#62C4DA]/45 bg-[#62C4DA]/15 p-3"
                      >
                        <p className="text-xs font-semibold text-[#2A1512]">{notif.message}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          {notif.type === "friend_request" && notif.related_id ? (
                            <>
                              <button
                                type="button"
                                onClick={() => acceptFriend(notif.related_id!)}
                                className="rounded-full bg-[#C93638] px-2.5 py-0.5 text-[11px] font-semibold text-[#FAF7F2]"
                              >
                                Accept
                              </button>
                              <button
                                type="button"
                                onClick={() => declineFriend(notif.related_id!)}
                                className="rounded-full border border-[#D6C9B8] bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-semibold text-[#2A1512]"
                              >
                                Decline
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => dismissUserNotification(notif.id)}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5E433D] hover:text-[#2A1512]"
                            >
                              <Check className="h-3 w-3" aria-hidden="true" />
                              <span>Dismiss</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Unread / Active Schedule Alerts */}
                <div className="mt-3 space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5E433D]">
                    Active Updates ({unreadAlerts.length})
                  </p>
                  {unreadAlerts.length === 0 ? (
                    <p className="rounded-xl bg-[#FAF7F2] p-2.5 text-xs text-[#5E433D]">
                      All current schedule notices have been reviewed.
                    </p>
                  ) : (
                    unreadAlerts.map((ev) => (
                      <div
                        key={ev.id}
                        className="rounded-xl border border-[#FFDE96] bg-[#FFDE96]/30 p-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="rounded-full bg-[#C93638] px-2 py-0.5 text-[10px] font-semibold text-[#FAF7F2]">
                            {formatStatus(ev.status)}
                          </span>
                          <button
                            type="button"
                            onClick={() => dismissStatusAlert(ev)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5E433D] hover:text-[#2A1512]"
                          >
                            <Check className="h-3 w-3" aria-hidden="true" />
                            <span>Dismiss</span>
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            openEventModal(ev);
                          }}
                          className="mt-1.5 block text-left font-serif text-sm font-semibold text-[#2A1512] hover:text-[#C93638]"
                        >
                          {ev.title}
                        </button>
                        {ev.status_note && (
                          <p className="mt-0.5 text-xs text-[#5E433D]">{ev.status_note}</p>
                        )}
                      </div>
                    ))
                  )}
                </div>

                {/* Dismissed Notifications History */}
                <div className="mt-4 space-y-2 border-t border-[#EFE8DC] pt-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5E433D]">
                    Dismissed Updates ({dismissedNotifications.length})
                  </p>
                  {dismissedNotifications.length === 0 ? (
                    <p className="rounded-xl bg-[#FAF7F2] p-2.5 text-xs text-[#5E433D]">
                      No dismissed timing or postponement alerts yet. When you dismiss a banner alert, you can always revisit or restore it here.
                    </p>
                  ) : (
                    dismissedNotifications.map((ev) => (
                      <div
                        key={ev.id}
                        className="rounded-xl border border-[#E6DDD1] bg-[#FAF7F2] p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-[#F3EDE4] px-2 py-0.5 text-[10px] font-semibold text-[#2A1512]">
                            {formatStatus(ev.status)}
                          </span>
                          <button
                            type="button"
                            onClick={() => restoreStatusAlert(ev)}
                            className="inline-flex items-center gap-1 rounded-full border border-[#D6C9B8] bg-[#FFFFFF] px-2 py-0.5 text-[11px] font-semibold text-[#2A1512] hover:border-[#C93638]"
                          >
                            <RotateCcw className="h-3 w-3" aria-hidden="true" />
                            <span>Restore</span>
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            openEventModal(ev);
                          }}
                          className="mt-1.5 block text-left font-serif text-sm font-semibold text-[#2A1512] hover:text-[#C93638]"
                        >
                          {ev.title}
                        </button>
                        {ev.status_note && (
                          <p className="mt-0.5 text-xs text-[#5E433D]">{ev.status_note}</p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Account Button (desktop) */}
          <Link
            href="/account"
            aria-current={pathname === "/account" ? "page" : undefined}
            className="hidden items-center gap-2 rounded-full border border-[#E6DDD1] bg-[#FFFFFF] px-3.5 py-1.5 text-sm font-medium text-[#2A1512] shadow-xs transition-colors hover:border-[#C93638] lg:inline-flex"
          >
            {isAuthenticated ? (
              <>
                <span
                  className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold"
                  style={{
                    backgroundColor: activeUser.avatar_color,
                    color: activeUser.avatar_color === "#C93638" ? "#FAF7F2" : "#2A1512",
                  }}
                  aria-hidden="true"
                >
                  {activeUser.name[0]}
                </span>
                <span>Account</span>
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4 text-[#C93638]" aria-hidden="true" />
                <span>Sign In</span>
              </>
            )}
          </Link>

          {/* Mobile / Tablet Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex items-center justify-center rounded-xl border border-[#E6DDD1] bg-[#FFFFFF] p-2 text-[#2A1512] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-[#E6DDD1] bg-[#FFFFFF] px-4 py-4 lg:hidden"
        >
          <nav aria-label="Mobile" className="flex flex-col gap-1.5">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    active ? "bg-[#FAF7F2] font-semibold text-[#C93638]" : "text-[#2A1512] hover:bg-[#FAF7F2]"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{label}</span>
                </Link>
              );
            })}
            <Link
              href="/account"
              onClick={() => setMobileOpen(false)}
              className="mt-2 flex items-center gap-2.5 rounded-xl border border-[#E6DDD1] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-semibold text-[#2A1512]"
            >
              <UserCircle2 className="h-4 w-4 text-[#C93638]" aria-hidden="true" />
              <span>{isAuthenticated ? `Account (${activeUser.name})` : "Sign In"}</span>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
