"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Compass, BookmarkCheck, MapPin, Users, BookOpen, BarChart3, Sun } from "lucide-react";
import { SunroomLogo } from "@/components/brand/SunroomLogo";
import { useSunroom } from "@/context/SunroomContext";
import { trackMetric } from "@/lib/analytics";

const NAV_ITEMS = [
  { href: "/", label: "Feed", icon: Compass },
  { href: "/my-stuff", label: "My Stuff", icon: BookmarkCheck },
  { href: "/map", label: "Map", icon: MapPin },
  { href: "/social", label: "Social", icon: Users },
  { href: "/sources", label: "Sources", icon: BookOpen },
  { href: "/about", label: "About", icon: BarChart3 },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { activeUser, demoUsers, selectDemoUser, setOnboardingOpen, dataMode } = useSunroom();

  useEffect(() => {
    trackMetric("page_view");
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b-2 border-[#2A1512] bg-[#F6FFEA]">
      <a
        href="#main-content"
        className="visually-hidden fixed left-3 top-3 z-50 rounded-lg border-2 border-[#2A1512] bg-[#FFDE96] px-4 py-2 text-sm font-bold text-[#2A1512] shadow-[3px_3px_0px_#2A1512]"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex shrink-0 items-center gap-2.5">
          <Link href="/" aria-label="Sunroom Home" className="rounded-lg py-0.5">
            <SunroomLogo size="sm" />
          </Link>
          <span className="hidden rounded-full border border-[#2A1512] bg-[#FFDE96] px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-[#2A1512] 2xl:inline-block">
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
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border-2 px-2.5 py-1.5 text-xs font-semibold transition-colors xl:px-3 xl:text-sm ${
                  active
                    ? "border-[#2A1512] bg-[#FFDE96] text-[#2A1512] shadow-[2px_2px_0px_#2A1512]"
                    : "border-transparent text-[#2A1512] hover:border-[#2A1512] hover:bg-[#FFFDF5]"
                }`}
              >
                <Icon className="h-3.5 w-3.5 xl:h-4 xl:w-4" aria-hidden="true" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Controls: Demo Switcher & Personalize */}
        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <label htmlFor="demo-user-select" className="visually-hidden">
            Switch demo neighbor profile
          </label>
          <select
            id="demo-user-select"
            value={activeUser.id}
            onChange={(e) => selectDemoUser(e.target.value)}
            className="max-w-[140px] rounded-full border-2 border-[#2A1512] bg-[#FFFDF5] px-2.5 py-1.5 text-xs font-semibold text-[#2A1512]"
            title={`Data mode: ${dataMode === "supabase" ? "Live Supabase" : "Offline Demo Snapshot"}`}
          >
            {demoUsers.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setOnboardingOpen(true)}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#2A1512] bg-[#FA855A] px-3 py-1.5 text-xs font-bold text-[#2A1512] shadow-[2px_2px_0px_#2A1512] hover:bg-[#ff946d]"
          >
            <Sun className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tune Interests</span>
          </button>
        </div>

        {/* Mobile / Tablet Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex items-center justify-center rounded-xl border-2 border-[#2A1512] bg-[#FFDE96] p-2 text-[#2A1512] shadow-[2px_2px_0px_#2A1512] lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile / Tablet Nav Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t-2 border-[#2A1512] bg-[#FFFDF5] px-4 py-4 lg:hidden"
        >
          <nav aria-label="Mobile" className="flex flex-col gap-2">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-2 rounded-xl border-2 px-3 py-2.5 text-sm font-semibold ${
                    active
                      ? "border-[#2A1512] bg-[#FFDE96] text-[#2A1512]"
                      : "border-transparent text-[#2A1512] hover:bg-[#F6FFEA]"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-[#2A1512]/20 pt-3">
            <label htmlFor="mobile-demo-user-select" className="text-xs font-bold text-[#2A1512]">
              Active Neighbor Profile
            </label>
            <select
              id="mobile-demo-user-select"
              value={activeUser.id}
              onChange={(e) => selectDemoUser(e.target.value)}
              className="rounded-xl border-2 border-[#2A1512] bg-[#F6FFEA] px-3 py-2 text-sm font-semibold text-[#2A1512]"
            >
              {demoUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setOnboardingOpen(true);
              }}
              className="rounded-xl border-2 border-[#2A1512] bg-[#FA855A] px-4 py-2.5 text-sm font-bold text-[#2A1512] shadow-[2px_2px_0px_#2A1512]"
            >
              Tune Interests &amp; Accessibility
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
