"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Compass, BookmarkCheck, MapPin, Users, BookOpen, BarChart3, UserCircle2, LogIn } from "lucide-react";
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
  const { activeUser, isAuthenticated } = useSunroom();

  useEffect(() => {
    trackMetric("page_view");
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E6DDD1] bg-[#FAF7F2]">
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

        {/* Desktop Nav — refined minimal links */}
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
                    ? "bg-[#FFFFFF] text-[#C93638] font-semibold ring-1 ring-[#E6DDD1] shadow-xs"
                    : "text-[#2A1512] hover:bg-[#F3EDE4]"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Single Clean Account Button (no 3-name dropdown clutter) */}
        <div className="hidden shrink-0 items-center lg:flex">
          <Link
            href="/account"
            aria-current={pathname === "/account" ? "page" : undefined}
            className="inline-flex items-center gap-2 rounded-full border border-[#E6DDD1] bg-[#FFFFFF] px-3.5 py-1.5 text-sm font-medium text-[#2A1512] shadow-xs transition-colors hover:border-[#C93638]"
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
        </div>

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
