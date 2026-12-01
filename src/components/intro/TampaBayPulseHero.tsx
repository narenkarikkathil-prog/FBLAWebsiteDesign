"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Accessibility, Calendar, MapPin } from "lucide-react";
import type { CountyRegion } from "@/types/sunroom";

interface TampaBayPulseHeroProps {
  activeCounty: "all" | CountyRegion;
  onSelectCounty: (county: CountyRegion) => void;
  onSelectCard: (preset: { county: CountyRegion; tab: "all" | "services"; accessibleOnly?: boolean }) => void;
}

const COUNTY_SHAPES: {
  id: CountyRegion;
  label: string;
  path: string;
  hubX: number;
  hubY: number;
  labelX: number;
  labelY: number;
  pulseDelay: number;
}[] = [
  {
    id: "Hernando",
    label: "Hernando",
    path: "M96 36 L194 32 L202 84 L104 88 Z",
    hubX: 150,
    hubY: 58,
    labelX: 150,
    labelY: 62,
    pulseDelay: 0.2,
  },
  {
    id: "Pasco",
    label: "Pasco",
    path: "M92 92 L206 88 L212 148 L88 152 Z",
    hubX: 150,
    hubY: 120,
    labelX: 150,
    labelY: 124,
    pulseDelay: 0,
  },
  {
    id: "Pinellas",
    label: "Pinellas",
    path: "M72 156 L112 156 L114 238 L80 250 L64 204 Z",
    hubX: 90,
    hubY: 196,
    labelX: 90,
    labelY: 200,
    pulseDelay: 0.6,
  },
  {
    id: "Hillsborough",
    label: "Hillsborough",
    path: "M120 156 L214 152 L218 246 L142 252 L118 214 Z",
    hubX: 168,
    hubY: 196,
    labelX: 168,
    labelY: 200,
    pulseDelay: 0.4,
  },
  {
    id: "Polk",
    label: "Polk",
    path: "M214 96 L316 90 L328 212 L224 220 Z",
    hubX: 270,
    hubY: 152,
    labelX: 270,
    labelY: 156,
    pulseDelay: 0.8,
  },
  {
    id: "Manatee",
    label: "Manatee",
    path: "M132 258 L244 252 L252 316 L142 322 Z",
    hubX: 192,
    hubY: 286,
    labelX: 192,
    labelY: 290,
    pulseDelay: 1.0,
  },
];

export function TampaBayPulseHero({
  activeCounty,
  onSelectCounty,
  onSelectCard,
}: TampaBayPulseHeroProps) {
  const reducedMotion = useReducedMotion();
  const [hoveredCounty, setHoveredCounty] = useState<CountyRegion | null>(null);

  const highlightedCounty = hoveredCounty ?? (activeCounty !== "all" ? activeCounty : null);

  return (
    <div
      className="relative overflow-hidden rounded-[24px] p-4 sm:min-h-[380px] sm:p-6"
      style={{
        background: "radial-gradient(circle at 70% 30%, #FFF1E6 0%, #F8F7FA 65%, #FFFFFF 100%)",
      }}
      aria-label="Interactive 6-County Tampa Bay resource map preview"
    >
      {/* Subtle Topographic / Grid SVG at 4% Opacity */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.04]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="sunroom-topo-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#1E0A3C" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#sunroom-topo-grid)" />
        <circle cx="72%" cy="32%" r="90" fill="none" stroke="#1E0A3C" strokeWidth="1.2" />
        <circle cx="72%" cy="32%" r="150" fill="none" stroke="#1E0A3C" strokeWidth="1" />
        <circle cx="72%" cy="32%" r="215" fill="none" stroke="#1E0A3C" strokeWidth="1" />
      </svg>

      {/* Stylized 6-County Tampa Bay Vector Map */}
      <div className="relative z-10 mx-auto flex max-w-[300px] items-center justify-center sm:h-full sm:max-w-[380px]">
        <svg
          viewBox="0 0 380 350"
          className="h-auto w-full drop-shadow-[0_4px_16px_rgba(30,10,60,0.05)]"
          role="group"
          aria-label="Tampa Bay 6-County interactive silhouette"
        >
          {COUNTY_SHAPES.map((county) => {
            const isActive = highlightedCounty === county.id;
            return (
              <g
                key={county.id}
                role="button"
                tabIndex={0}
                aria-label={`Filter by ${county.label} County`}
                onClick={() => onSelectCounty(county.id)}
                onMouseEnter={() => setHoveredCounty(county.id)}
                onMouseLeave={() => setHoveredCounty(null)}
                onFocus={() => setHoveredCounty(county.id)}
                onBlur={() => setHoveredCounty(null)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectCounty(county.id);
                  }
                }}
                className="cursor-pointer focus:outline-none"
              >
                <path
                  d={county.path}
                  fill={isActive ? "#FFF0EB" : "#FFFFFF"}
                  stroke={isActive ? "#D1410C" : "#E2DFE8"}
                  strokeWidth={isActive ? "2" : "1.5"}
                  strokeLinejoin="round"
                  className="transition-colors duration-200"
                />

                {/* Gentle Flicker-Free Pulse Ring on County Hub */}
                {!reducedMotion && (
                  <motion.circle
                    cx={county.hubX}
                    cy={county.hubY}
                    fill="none"
                    stroke="#D1410C"
                    strokeWidth="1.25"
                    initial={{ r: 4, opacity: 0 }}
                    animate={{
                      r: [4, 12, 18],
                      opacity: [0, 0.32, 0],
                    }}
                    transition={{
                      duration: 3.6,
                      times: [0, 0.35, 1],
                      repeat: Infinity,
                      delay: county.pulseDelay,
                      ease: "easeInOut",
                    }}
                  />
                )}

                <circle
                  cx={county.hubX}
                  cy={county.hubY}
                  r={isActive ? 4.5 : 3.2}
                  fill={isActive ? "#D1410C" : "#F05537"}
                  className="transition-all duration-200"
                />

                <text
                  x={county.labelX}
                  y={county.labelY + 14}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight={isActive ? "700" : "600"}
                  fill={isActive ? "#D1410C" : "#585163"}
                  style={{ pointerEvents: "none", fontFamily: "var(--font-sans), Inter, sans-serif" }}
                >
                  {county.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Floating Live Resource Cards: stacked cleanly on mobile (<640px), floating near hubs on iPad/Desktop (sm+) */}
      <div className="relative z-20 mt-3 grid gap-2.5 sm:static sm:mt-0 sm:block">
        {/* Card 1: Walk-In Service · Pasco County */}
        <motion.button
          type="button"
          onMouseEnter={() => setHoveredCounty("Pasco")}
          onMouseLeave={() => setHoveredCounty(null)}
          onClick={() => onSelectCard({ county: "Pasco", tab: "services" })}
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 14, scale: 0.96 }}
          animate={
            reducedMotion
              ? { opacity: 1 }
              : {
                  opacity: 1,
                  scale: 1,
                  y: [0, -5, 0],
                }
          }
          transition={
            reducedMotion
              ? { duration: 0.15 }
              : {
                  opacity: { duration: 0.4, delay: 0.05 },
                  scale: { type: "spring", stiffness: 240, damping: 22, delay: 0.05 },
                  y: { duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0 },
                }
          }
          className="w-full cursor-pointer rounded-[14px] border border-[#EEEDF2] bg-[#FFFFFF] p-2.5 text-left shadow-[0_8px_24px_rgba(30,10,60,0.08)] transition-transform hover:scale-[1.02] sm:absolute sm:left-4 sm:top-4 sm:max-w-[205px]"
        >
          <span className="inline-block rounded-full bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-bold text-[#2E6F5E]">
            Walk-In Service
          </span>
          <p className="font-display mt-1 text-xs font-bold leading-snug text-[#1E0A3C]">
            Community Food Pantry · Pasco County
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-[#585163]">
            <MapPin className="h-3 w-3 text-[#2E6F5E]" aria-hidden="true" />
            <span>Open Now · Free</span>
          </p>
        </motion.button>

        {/* Card 2: Upcoming Event · Hillsborough */}
        <motion.button
          type="button"
          onMouseEnter={() => setHoveredCounty("Hillsborough")}
          onMouseLeave={() => setHoveredCounty(null)}
          onClick={() => onSelectCard({ county: "Hillsborough", tab: "all" })}
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 14, scale: 0.96 }}
          animate={
            reducedMotion
              ? { opacity: 1 }
              : {
                  opacity: 1,
                  scale: 1,
                  y: [0, -6, 0],
                }
          }
          transition={
            reducedMotion
              ? { duration: 0.15 }
              : {
                  opacity: { duration: 0.4, delay: 0.15 },
                  scale: { type: "spring", stiffness: 240, damping: 22, delay: 0.15 },
                  y: { duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1.5 },
                }
          }
          className="w-full cursor-pointer rounded-[14px] border border-[#EEEDF2] bg-[#FFFFFF] p-2.5 text-left shadow-[0_8px_24px_rgba(30,10,60,0.08)] transition-transform hover:scale-[1.02] sm:absolute sm:right-4 sm:top-28 sm:max-w-[210px]"
        >
          <span className="inline-block rounded-full bg-[#FFF0EB] px-2 py-0.5 text-[10px] font-bold text-[#D1410C]">
            Upcoming Event
          </span>
          <p className="font-display mt-1 text-xs font-bold leading-snug text-[#1E0A3C]">
            Waterfront Sunset Yoga · Hillsborough
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-[#585163]">
            <Calendar className="h-3 w-3 text-[#D1410C]" aria-hidden="true" />
            <span>Tue · 6:00 PM</span>
          </p>
        </motion.button>

        {/* Card 3: Senior (60+) · Hudson (Pasco) */}
        <motion.button
          type="button"
          onMouseEnter={() => setHoveredCounty("Pasco")}
          onMouseLeave={() => setHoveredCounty(null)}
          onClick={() => onSelectCard({ county: "Pasco", tab: "all", accessibleOnly: true })}
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 14, scale: 0.96 }}
          animate={
            reducedMotion
              ? { opacity: 1 }
              : {
                  opacity: 1,
                  scale: 1,
                  y: [0, -5, 0],
                }
          }
          transition={
            reducedMotion
              ? { duration: 0.15 }
              : {
                  opacity: { duration: 0.4, delay: 0.25 },
                  scale: { type: "spring", stiffness: 240, damping: 22, delay: 0.25 },
                  y: { duration: 6, repeat: Infinity, ease: "easeInOut", delay: 3 },
                }
          }
          className="w-full cursor-pointer rounded-[14px] border border-[#EEEDF2] bg-[#FFFFFF] p-2.5 text-left shadow-[0_8px_24px_rgba(30,10,60,0.08)] transition-transform hover:scale-[1.02] sm:absolute sm:bottom-4 sm:left-5 sm:max-w-[215px]"
        >
          <span className="inline-block rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-bold text-[#1D4ED8]">
            Senior (60+)
          </span>
          <p className="font-display mt-1 text-xs font-bold leading-snug text-[#1E0A3C]">
            CARES Enrichment &amp; Card Club · Hudson
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-[#585163]">
            <Accessibility className="h-3 w-3 text-[#1D4ED8]" aria-hidden="true" />
            <span>Wheelchair Accessible</span>
          </p>
        </motion.button>
      </div>
    </div>
  );
}
