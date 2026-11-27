"use client";

import React from "react";
import Link from "next/link";
import { SunroomLogo } from "@/components/brand/SunroomLogo";
import { useSunroom } from "@/context/SunroomContext";

export function SiteFooter() {
  const { dataMode, events } = useSunroom();

  return (
    <footer className="mt-20 border-t border-[#E6DDD1] bg-[#FFFFFF] text-[#2A1512]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <SunroomLogo size="sm" />
          <p className="mt-3 text-sm leading-relaxed text-[#5E433D]">
            A calm neighborhood guide connecting Pasco &amp; Hillsborough County, Florida residents
            with libraries, seniors (60+) socials, church outreach, support circles, and sensory-friendly outings.
          </p>
          <p className="mt-3 text-xs font-medium text-[#5E433D]">
            {dataMode === "supabase" ? "Live Supabase Connected" : "Offline Snapshot Ready"} · {events.length} Curated Listings
          </p>
        </div>

        <div>
          <h2 className="font-serif text-base font-semibold text-[#2A1512]">Navigation</h2>
          <ul className="mt-3 space-y-2 text-sm text-[#5E433D]">
            <li><Link href="/" className="hover:text-[#C93638]">Discover Home</Link></li>
            <li><Link href="/map" className="hover:text-[#C93638]">Pasco &amp; Hillsborough Map</Link></li>
            <li><Link href="/my-stuff" className="hover:text-[#C93638]">My Stuff (Saved &amp; Going)</Link></li>
            <li><Link href="/social" className="hover:text-[#C93638]">Friends, Boards &amp; DMs</Link></li>
            <li><Link href="/account" className="hover:text-[#C93638]">Account Settings &amp; Sign In</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="font-serif text-base font-semibold text-[#2A1512]">FBLA 2026–2027 Evidence</h2>
          <ul className="mt-3 space-y-2 text-sm text-[#5E433D]">
            <li><Link href="/sources" className="hover:text-[#C93638]">Cited Event &amp; Art Sources</Link></li>
            <li><Link href="/about" className="hover:text-[#C93638]">Planning Rationale, WCAG &amp; Metrics</Link></li>
          </ul>
          <p className="mt-4 text-xs text-[#5E433D]">
            Original vector illustrations. Body text rendered in #2A1512 Dark Ink for WCAG AAA legibility.
          </p>
        </div>
      </div>
    </footer>
  );
}
