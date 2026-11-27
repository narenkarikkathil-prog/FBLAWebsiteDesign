"use client";

import React from "react";
import Link from "next/link";
import { SunroomLogo } from "@/components/brand/SunroomLogo";
import { useSunroom } from "@/context/SunroomContext";

export function SiteFooter() {
  const { dataMode, events } = useSunroom();

  return (
    <footer className="mt-16 border-t-2 border-[#2A1512] bg-[#FFFDF5] text-[#2A1512]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <SunroomLogo size="sm" />
          <p className="mt-3 text-sm leading-relaxed text-[#4D2C26]">
            A sunny neighborhood pinboard connecting Pasco &amp; Hillsborough County, Florida residents
            with libraries, senior (60+) socials, church outreach, support circles, and sensory-friendly outings.
          </p>
          <p className="mt-2 inline-block rounded-full border border-[#2A1512] bg-[#FFDE96] px-2.5 py-0.5 text-xs font-semibold text-[#2A1512]">
            {dataMode === "supabase" ? "Live Supabase Connected" : "Offline Snapshot Active"} · {events.length} Curated Pins
          </p>
        </div>

        <div>
          <h2 className="font-serif text-lg font-bold text-[#C93638]">Explore Sunroom</h2>
          <ul className="mt-3 space-y-1.5 text-sm font-medium">
            <li><Link href="/" className="underline decoration-[#FA855A] underline-offset-4 hover:text-[#C93638]">Neighborhood Feed</Link></li>
            <li><Link href="/map" className="underline decoration-[#FA855A] underline-offset-4 hover:text-[#C93638]">Pasco &amp; Hillsborough Map</Link></li>
            <li><Link href="/my-stuff" className="underline decoration-[#FA855A] underline-offset-4 hover:text-[#C93638]">My Stuff (Saved &amp; Signed Up)</Link></li>
            <li><Link href="/social" className="underline decoration-[#FA855A] underline-offset-4 hover:text-[#C93638]">Friends, Group Boards &amp; DMs</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="font-serif text-lg font-bold text-[#C93638]">FBLA 2026–2027 Evidence</h2>
          <ul className="mt-3 space-y-1.5 text-sm font-medium">
            <li><Link href="/sources" className="underline decoration-[#FA855A] underline-offset-4 hover:text-[#C93638]">Cited Event &amp; Media Sources</Link></li>
            <li><Link href="/about" className="underline decoration-[#FA855A] underline-offset-4 hover:text-[#C93638]">Planning Rationale, WCAG &amp; Metrics</Link></li>
          </ul>
          <p className="mt-4 text-xs text-[#4D2C26]">
            All custom illustrations are original Sunroom SVGs. Body copy uses #2A1512 dark ink for WCAG AAA readability.
          </p>
        </div>
      </div>
    </footer>
  );
}
