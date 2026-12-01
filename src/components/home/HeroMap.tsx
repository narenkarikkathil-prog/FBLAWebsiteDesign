"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Accessibility, Calendar, MapPin } from "lucide-react";
import type { CountyRegion } from "@/types/sunroom";
import { useSunroom } from "@/context/SunroomContext";

export interface HeroMapProps {
  activeCounty: "all" | CountyRegion;
  onSelectCounty: (county: CountyRegion) => void;
  onSelectCard: (preset: {
    county: CountyRegion;
    tab: "all" | "services";
    accessibleOnly?: boolean;
  }) => void;
}

const COUNTY_EVENT_COUNTS: Record<CountyRegion, number> = {
  Hillsborough: 34,
  Pasco: 28,
  Pinellas: 19,
  Polk: 14,
  Manatee: 12,
  Hernando: 11,
};

const COUNTY_SHAPES: {
  id: CountyRegion;
  fips: string;
  label: string;
  path: string;
  hubX: number;
  hubY: number;
  labelX: number;
  labelY: number;
  fill: string;
  pulseDelay: number;
}[] = [
  {
    id: "Hernando",
    fips: "12053",
    label: "Hernando",
    path: "M286.1,134.9L258.4,134.9L258.4,141.8L209.9,141.9L199.0,142.0L199.1,141.9L199.6,140.7L198.8,138.2L199.9,137.0L200.9,133.9L201.0,133.2L200.7,131.9L200.2,131.3L200.3,128.3L200.5,127.0L201.1,126.6L202.1,124.3L201.4,123.5L201.4,122.8L202.0,120.6L202.4,117.0L201.1,114.5L202.1,111.8L201.8,109.7L202.4,104.7L203.5,100.5L235.4,100.5L235.4,105.1L257.0,104.8L264.7,120.0L286.1,128.0Z",
    hubX: 234.7,
    hubY: 121.0,
    labelX: 234.7,
    labelY: 133.5,
    fill: "#FFFDF9",
    pulseDelay: 0.3,
  },
  {
    id: "Pasco",
    fips: "12101",
    label: "Pasco",
    path: "M199.0,142.0L209.9,141.9L258.4,141.8L258.4,134.9L286.1,134.9L285.9,161.1L278.9,169.6L279.0,183.5L203.9,183.2L203.1,183.2L202.9,183.3L181.4,183.4L182.4,181.0L187.3,176.0L187.0,175.8L187.1,172.0L187.8,170.5L189.6,169.3L191.5,164.5L191.1,163.1L191.7,159.2L193.8,156.0L195.2,152.4L195.2,147.1L196.4,144.1L198.3,142.9Z",
    hubX: 238.7,
    hubY: 160.5,
    labelX: 238.7,
    labelY: 173.5,
    fill: "#FFF9F0",
    pulseDelay: 0,
  },
  {
    id: "Pinellas",
    fips: "12103",
    label: "Pinellas",
    path: "M179.1,216.3L177.9,215.6L178.1,207.5L178.9,205.8L178.9,203.6L178.4,202.2L177.6,200.7L177.0,199.1L177.4,197.7L177.8,197.2L178.4,197.4L178.9,199.9L179.5,201.6L180.2,204.8L180.0,208.7L179.1,209.3L179.0,210.3L179.7,211.9L180.0,214.8ZM199.0,258.6L198.9,258.9L196.9,258.0L194.1,258.2L193.4,259.3L192.8,262.6L193.0,263.7L193.8,265.7L194.3,266.4L196.3,267.7L195.3,269.8L191.4,271.7L190.9,271.0L190.8,270.1L190.8,269.6L190.6,268.0L190.7,256.9L190.4,255.1L189.6,253.1L188.5,252.3L187.5,250.9L186.3,247.3L184.4,244.8L183.5,243.6L179.2,240.1L178.1,238.7L175.6,233.7L175.2,232.3L175,228.6L175.4,224.8L176.4,220.6L177.7,216.6L178.6,217L179.0,217.5L177.8,221.6L176.7,225.0L177.6,225.0L179.2,222.2L180.9,218.1L181.3,217L182.4,212.2L183.1,208.9L183.1,205.6L184.5,201.8L184.3,193.9L184.6,191.6L184.7,190.5L184.0,187.7L183.4,186.5L182.2,186.7L180.9,186.2L181.4,183.4L202.9,183.3L203.2,204.6L203.2,216.0L193.7,217.2L193.2,217.6L192.7,218.9L193.0,219.9L193.1,220.1L193.2,220.6L193.2,220.7L194.6,222.0L197.2,222.5L198.1,223.9L200.1,224.4L206.1,224.8L205.2,225.9L205.5,227.9L208.6,230.6L214.5,229.0L214.5,229.4L214.6,233.1L210.2,233.2L210.7,235.4L211.5,236.6L211.9,239.6L209.0,242.4L206.8,245.4L205.7,249.5L206.5,252.9L206.4,253.8L205.3,256.3L204.4,257.4L202.7,258.0L201.2,257.7L201.2,257.6L200.6,257.4L200.4,257.3L200.2,257.2L200.1,257.1L200.0,257.1L200.0,257.1L199.9,257.1L199.8,257.1L199.7,257.1L199.2,257.0Z",
    hubX: 192.0,
    hubY: 201.0,
    labelX: 188.5,
    labelY: 244.0,
    fill: "#FFFDF9",
    pulseDelay: 0.9,
  },
  {
    id: "Hillsborough",
    fips: "12057",
    label: "Hillsborough",
    path: "M203.9,183.2L279.0,183.5L285.9,183.5L285.9,198L286.2,234.2L286.2,266.5L220.5,266.6L220.5,266.6L217.0,266.6L216.3,266.7L218.8,262.3L222.0,257.1L224.7,255.0L226.4,254.9L227.1,254.4L227.3,253.3L227.1,252.5L226.4,251.3L227.0,250.7L229.9,249.7L233.1,247.9L233.4,247.3L233.2,246.3L235.3,243.2L235.3,241.7L236.4,240.5L237.5,240.2L238.8,236.3L238.3,234.1L237.5,229.2L236.0,226.2L233.4,226.3L230.7,225.3L229.5,224.6L229.6,223.8L229.2,223.3L227.0,222.1L225.4,223.4L225.2,224.2L225.7,227.2L225.6,232.2L226.7,233.8L227.9,234.8L228.3,235.4L227.8,238.7L227.4,238.9L225.4,238.7L222.4,237.8L216.4,234.6L216.6,232.3L218.6,232.0L219.3,231.1L219.8,230.0L218.5,228.8L218.0,227.9L218.1,227.5L219.0,226.8L219.6,225.8L219.2,221.2L218.2,218.7L216.4,215.9L211.5,215.3L207.3,215.5L203.2,216.0L203.2,204.6L202.9,183.3L203.1,183.2Z",
    hubX: 251.5,
    hubY: 219.5,
    labelX: 253.5,
    labelY: 233.0,
    fill: "#FFF8EE",
    pulseDelay: 0.6,
  },
  {
    id: "Polk",
    fips: "12105",
    label: "Polk",
    path: "M319.0,153.4L341.6,155.7L341.6,169.6L356.4,171.2L360.2,178.9L360.1,188.1L369.7,188.1L369.8,197.2L380.9,197.2L380.4,208.8L390.2,223.0L391.2,232.4L404.3,238.9L415,266.0L413.5,267.0L354.7,266.4L286.2,266.5L286.2,234.2L285.9,198L285.9,183.5L279.0,183.5L278.9,169.6L285.9,161.1L299.6,156.0Z",
    hubX: 336.0,
    hubY: 214.0,
    labelX: 336.0,
    labelY: 227.5,
    fill: "#FFFDF9",
    pulseDelay: 1.2,
  },
  {
    id: "Manatee",
    fips: "12081",
    label: "Manatee",
    path: "M204.0,306.9L199.5,301.4L197.2,299.4L197.3,298.3L195,291.5L194.0,289.4L192.6,287.4L190.0,284.6L189.7,283.4L190.1,283.3L194.9,285.8L194.6,289.2L195.1,289.8L197.4,290.1L197.9,290L197.9,288.3L198.3,287.4L199.6,286.4L201.3,285.9L202.9,285.9L203.6,284.2L205.5,281.3L208.3,278.3L208.2,276.5L208.2,276.4L208.4,276.1L210.5,274.7L212.1,274.4L214.1,272.4L214.8,271.3L215.8,267.7L216.3,266.7L217.0,266.6L220.5,266.6L220.5,266.6L286.2,266.5L286.0,314.9L285.9,335.4L258.3,335.3L258.5,307.4Z",
    hubX: 249.8,
    hubY: 292.0,
    labelX: 249.8,
    labelY: 305.0,
    fill: "#FFF9F0",
    pulseDelay: 1.5,
  },
];

/* Simple Corporate Memphis-style SVG Thumbnails in Palette Colors */
function FoodBasketThumb() {
  return (
    <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0 rounded-lg bg-[#FFF0EB] p-1" aria-hidden="true">
      <circle cx="14" cy="14" r="5" fill="#F05537" />
      <circle cx="22" cy="14" r="4.5" fill="#FFDE96" />
      <path d="M18 9 C18 6, 22 6, 22 8" stroke="#1E0A3C" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M7 17 L29 17 L26 28 L10 28 Z" fill="#D1410C" />
      <path d="M6 17 L30 17" stroke="#1E0A3C" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M12 22 L24 22" stroke="#FFDE96" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function YogaPoseThumb() {
  return (
    <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0 rounded-lg bg-[#FFF8E6] p-1" aria-hidden="true">
      <circle cx="18" cy="18" r="11" fill="#FFDE96" opacity="0.65" />
      <circle cx="18" cy="10" r="3.2" fill="#1E0A3C" />
      <path d="M18 14 L18 22" stroke="#D1410C" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M10 15 Q18 18 26 15" stroke="#1E0A3C" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M18 22 L12 28 M18 22 L24 28" stroke="#1E0A3C" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function CardClubThumb() {
  return (
    <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0 rounded-lg bg-[#F0F9FB] p-1" aria-hidden="true">
      <rect x="8" y="9" width="13" height="18" rx="2.5" fill="#FFFFFF" stroke="#1E0A3C" strokeWidth="1.5" transform="rotate(-8 14 18)" />
      <rect x="15" y="9" width="13" height="18" rx="2.5" fill="#FFDE96" stroke="#1E0A3C" strokeWidth="1.5" transform="rotate(8 21 18)" />
      <circle cx="21.5" cy="18" r="2.6" fill="#D1410C" />
    </svg>
  );
}

export function HeroMap({ activeCounty, onSelectCounty, onSelectCard }: HeroMapProps) {
  const { locale } = useSunroom();
  const es = locale === "es";
  const reducedMotion = useReducedMotion();
  const [hoveredCounty, setHoveredCounty] = useState<CountyRegion | null>(null);

  const highlightedCounty = hoveredCounty ?? (activeCounty !== "all" ? activeCounty : null);

  const getPinRadius = (county: CountyRegion, isActive: boolean) => {
    const count = COUNTY_EVENT_COUNTS[county];
    const base = 2.8 + (count / 34) * 2.0; // ~3.4 to 4.8px
    return isActive ? base + 1.1 : base;
  };

  return (
    <div
      className="relative flex flex-col justify-between overflow-hidden rounded-[24px] border border-[#EEEDF2] bg-[#FFFFFF] p-4 shadow-[0_8px_32px_rgba(30,10,60,0.04)] sm:min-h-[430px] sm:p-5 lg:min-h-[455px]"
      aria-label="Interactive 6-County Tampa Bay resource map preview"
    >
      {/* Warm Sunrise Glow + Subtle Masked Grid Background */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="sunroom-sunrise-glow" cx="54%" cy="46%" r="58%">
            <stop offset="0%" stopColor="#FFDE96" stopOpacity="0.38" />
            <stop offset="50%" stopColor="#FFF0EB" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="sunroom-grid-fade" cx="52%" cy="48%" r="54%">
            <stop offset="0%" stopColor="white" stopOpacity="1" />
            <stop offset="70%" stopColor="white" stopOpacity="0.45" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id="sunroom-grid-mask">
            <rect width="100%" height="100%" fill="url(#sunroom-grid-fade)" />
          </mask>
          <pattern id="sunroom-topo-grid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#1E0A3C" strokeOpacity="0.07" strokeWidth="1" />
          </pattern>
        </defs>

        <rect width="100%" height="100%" fill="url(#sunroom-sunrise-glow)" />
        <rect width="100%" height="100%" fill="url(#sunroom-topo-grid)" mask="url(#sunroom-grid-mask)" />

        {/* Subtle Coral Concentric Sunrise Rings & Rays */}
        <g stroke="#F05537" strokeOpacity="0.14" fill="none">
          <circle cx="54%" cy="46%" r="75" strokeWidth="1" />
          <circle cx="54%" cy="46%" r="128" strokeWidth="1" strokeDasharray="3 5" />
          <circle cx="54%" cy="46%" r="185" strokeWidth="0.9" />
          <line x1="54%" y1="46%" x2="88%" y2="12%" strokeWidth="0.8" />
          <line x1="54%" y1="46%" x2="94%" y2="48%" strokeWidth="0.8" />
          <line x1="54%" y1="46%" x2="84%" y2="86%" strokeWidth="0.8" />
          <line x1="54%" y1="46%" x2="20%" y2="14%" strokeWidth="0.8" />
        </g>
      </svg>

      {/* Main 6-County SVG Map + Water + Leader Lines */}
      <div className="relative z-10 flex w-full flex-1 items-center justify-center">
        <svg
          viewBox="0 0 560 440"
          className="h-auto max-h-[410px] w-full"
          role="group"
          aria-label="Tampa Bay 6-County interactive map"
        >
          <defs>
            <filter id="sunroom-land-shadow" x="-10%" y="-10%" width="125%" height="125%">
              <feDropShadow dx="0" dy="5" stdDeviation="6" floodColor="#1E0A3C" floodOpacity="0.08" />
            </filter>
            <linearGradient id="sunroom-water-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#62C4DA" stopOpacity="0.17" />
              <stop offset="100%" stopColor="#62C4DA" stopOpacity="0.06" />
            </linearGradient>
          </defs>

          {/* Gulf of Mexico & Tampa Bay Water Silhouette */}
          <path
            d="M 85,78 C 125,75 162,85 198,95 C 202,115 194,142 182,165 C 174,182 178,198 182,216 C 188,204 202,192 214,204 C 226,216 232,235 224,252 C 214,268 196,274 188,288 C 186,306 204,322 222,344 C 175,358 115,352 75,326 C 45,270 42,140 85,78 Z"
            fill="url(#sunroom-water-grad)"
            aria-hidden="true"
          />

          {/* Subtle Tampa Bay Label */}
          <text
            x="162"
            y="282"
            textAnchor="middle"
            fontSize="7.5"
            fontStyle="italic"
            letterSpacing="0.08em"
            fill="#2E7D90"
            opacity="0.72"
            style={{ pointerEvents: "none" }}
          >
            Tampa Bay
          </text>

          {/* Dashed Leader Lines from Edge Cards to County Pins (Desktop/Tablet) */}
          <g className="hidden sm:block" aria-hidden="true">
            {/* Card 1 (Top-Left) -> Pasco */}
            <path
              d={`M 184 68 Q 214 96 238.7 160.5`}
              fill="none"
              stroke={highlightedCounty === "Pasco" ? "#D1410C" : "#D2D0D7"}
              strokeWidth={highlightedCounty === "Pasco" ? "1.6" : "1.15"}
              strokeDasharray="4 4"
              className="transition-colors duration-200"
            />
            {/* Card 2 (Top-Right) -> Hillsborough */}
            <path
              d={`M 365 74 Q 308 118 251.5 219.5`}
              fill="none"
              stroke={highlightedCounty === "Hillsborough" ? "#D1410C" : "#D2D0D7"}
              strokeWidth={highlightedCounty === "Hillsborough" ? "1.6" : "1.15"}
              strokeDasharray="4 4"
              className="transition-colors duration-200"
            />
            {/* Card 3 (Bottom-Left) -> Pasco (Hudson) */}
            <path
              d={`M 184 362 Q 160 272 238.7 160.5`}
              fill="none"
              stroke={highlightedCounty === "Pasco" ? "#D1410C" : "#D2D0D7"}
              strokeWidth={highlightedCounty === "Pasco" ? "1.6" : "1.15"}
              strokeDasharray="4 4"
              className="transition-colors duration-200"
            />
          </g>

          {/* 6 Real County Boundaries with Drop Shadow */}
          <g filter="url(#sunroom-land-shadow)">
            {COUNTY_SHAPES.map((county) => {
              const isActive = highlightedCounty === county.id;
              const isDimmed = highlightedCounty !== null && !isActive;
              const pinR = getPinRadius(county.id, isActive);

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
                  style={{ opacity: isDimmed ? 0.65 : 1 }}
                  className="cursor-pointer transition-opacity duration-200 focus:outline-none"
                >
                  <path
                    d={county.path}
                    fill={isActive ? "#FFF0EB" : county.fill}
                    stroke={isActive ? "#D1410C" : "#DFD6CC"}
                    strokeWidth={isActive ? "1.8" : "1.15"}
                    strokeLinejoin="round"
                    className="transition-colors duration-200"
                  />

                  {/* Slow Pulse Ring on County Hub */}
                  {!reducedMotion && (
                    <motion.circle
                      cx={county.hubX}
                      cy={county.hubY}
                      fill="none"
                      stroke="#D1410C"
                      strokeWidth="1.2"
                      initial={{ r: pinR, opacity: 0 }}
                      animate={{
                        r: [pinR, pinR + 7, pinR + 13],
                        opacity: [0, 0.3, 0],
                      }}
                      transition={{
                        duration: 4.2,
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
                    r={pinR}
                    fill={isActive ? "#D1410C" : "#F05537"}
                    className="transition-all duration-200"
                  />

                  <text
                    x={county.labelX}
                    y={county.labelY}
                    textAnchor="middle"
                    fontSize="8.5"
                    letterSpacing="0.03em"
                    fontWeight={isActive ? "700" : "500"}
                    fill={isActive ? "#D1410C" : "#585163"}
                    style={{ pointerEvents: "none", fontFamily: "var(--font-sans), Inter, sans-serif" }}
                  >
                    {county.label}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Floating Mini Pinterest-Style Cards: stacked below on mobile (<640px), positioned in corners on sm+ */}
      <div className="relative z-20 mt-3 grid gap-2.5 sm:pointer-events-none sm:static sm:mt-0 sm:block">
        {/* Card 1: Top-Left · Pasco Food Pantry */}
        <motion.button
          type="button"
          onMouseEnter={() => setHoveredCounty("Pasco")}
          onMouseLeave={() => setHoveredCounty(null)}
          onClick={() => onSelectCard({ county: "Pasco", tab: "services" })}
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={
            reducedMotion
              ? { opacity: 1 }
              : { opacity: 1, y: [0, -5, 0] }
          }
          transition={
            reducedMotion
              ? { duration: 0.15 }
              : {
                  opacity: { duration: 0.35, delay: 0.05 },
                  y: { duration: 5.8, repeat: Infinity, ease: "easeInOut", delay: 0 },
                }
          }
          className={`pointer-events-auto relative z-20 flex w-full cursor-pointer items-center gap-2.5 rounded-[14px] border bg-[#FFFFFF]/95 p-2.5 text-left shadow-[0_8px_22px_rgba(30,10,60,0.08)] backdrop-blur-xs transition-all hover:scale-[1.02] sm:absolute sm:left-3 sm:top-3 sm:w-[200px] ${
            highlightedCounty === "Pasco" ? "border-[#D1410C] ring-2 ring-[#D1410C]/15" : "border-[#EEEDF2]"
          }`}
        >
          <FoodBasketThumb />
          <div className="min-w-0 flex-1">
            <span className="inline-block rounded-full bg-[#ECFDF5] px-2 py-0.5 text-[9.5px] font-bold text-[#2E6F5E]">
              {es ? "Sin Cita" : "Walk-In Service"}
            </span>
            <p className="font-display mt-0.5 truncate text-[11.5px] font-bold leading-snug text-[#1E0A3C]">
              {es ? "Despensa · Pasco" : "Food Pantry · Pasco"}
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-[10px] font-medium text-[#585163]">
              <MapPin className="h-2.5 w-2.5 text-[#2E6F5E]" aria-hidden="true" />
              <span>{es ? "Abierto · Gratis" : "Open Now · Free"}</span>
            </p>
          </div>
        </motion.button>

        {/* Card 2: Top-Right · Hillsborough Sunset Yoga */}
        <motion.button
          type="button"
          onMouseEnter={() => setHoveredCounty("Hillsborough")}
          onMouseLeave={() => setHoveredCounty(null)}
          onClick={() => onSelectCard({ county: "Hillsborough", tab: "all" })}
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={
            reducedMotion
              ? { opacity: 1 }
              : { opacity: 1, y: [0, -6, 0] }
          }
          transition={
            reducedMotion
              ? { duration: 0.15 }
              : {
                  opacity: { duration: 0.35, delay: 0.15 },
                  y: { duration: 6.4, repeat: Infinity, ease: "easeInOut", delay: 1.4 },
                }
          }
          className={`pointer-events-auto relative z-20 flex w-full cursor-pointer items-center gap-2.5 rounded-[14px] border bg-[#FFFFFF]/95 p-2.5 text-left shadow-[0_8px_22px_rgba(30,10,60,0.08)] backdrop-blur-xs transition-all hover:scale-[1.02] sm:absolute sm:right-3 sm:top-4 sm:w-[200px] ${
            highlightedCounty === "Hillsborough" ? "border-[#D1410C] ring-2 ring-[#D1410C]/15" : "border-[#EEEDF2]"
          }`}
        >
          <YogaPoseThumb />
          <div className="min-w-0 flex-1">
            <span className="inline-block rounded-full bg-[#FFF0EB] px-2 py-0.5 text-[9.5px] font-bold text-[#D1410C]">
              {es ? "Próximo Evento" : "Upcoming Event"}
            </span>
            <p className="font-display mt-0.5 truncate text-[11.5px] font-bold leading-snug text-[#1E0A3C]">
              {es ? "Yoga · Hillsborough" : "Sunset Yoga · Tampa"}
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-[10px] font-medium text-[#585163]">
              <Calendar className="h-2.5 w-2.5 text-[#D1410C]" aria-hidden="true" />
              <span>{es ? "Mar · 6:00 PM" : "Tue · 6:00 PM"}</span>
            </p>
          </div>
        </motion.button>

        {/* Card 3: Bottom-Left · Senior (60+) Hudson (Pasco) */}
        <motion.button
          type="button"
          onMouseEnter={() => setHoveredCounty("Pasco")}
          onMouseLeave={() => setHoveredCounty(null)}
          onClick={() => onSelectCard({ county: "Pasco", tab: "all", accessibleOnly: true })}
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={
            reducedMotion
              ? { opacity: 1 }
              : { opacity: 1, y: [0, -4.5, 0] }
          }
          transition={
            reducedMotion
              ? { duration: 0.15 }
              : {
                  opacity: { duration: 0.35, delay: 0.25 },
                  y: { duration: 5.4, repeat: Infinity, ease: "easeInOut", delay: 2.6 },
                }
          }
          className={`pointer-events-auto relative z-20 flex w-full cursor-pointer items-center gap-2.5 rounded-[14px] border bg-[#FFFFFF]/95 p-2.5 text-left shadow-[0_8px_22px_rgba(30,10,60,0.08)] backdrop-blur-xs transition-all hover:scale-[1.02] sm:absolute sm:bottom-3 sm:left-3 sm:w-[205px] ${
            highlightedCounty === "Pasco" ? "border-[#D1410C] ring-2 ring-[#D1410C]/15" : "border-[#EEEDF2]"
          }`}
        >
          <CardClubThumb />
          <div className="min-w-0 flex-1">
            <span className="inline-block rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[9.5px] font-bold text-[#1D4ED8]">
              {es ? "Adultos (60+)" : "Senior (60+)"}
            </span>
            <p className="font-display mt-0.5 truncate text-[11.5px] font-bold leading-snug text-[#1E0A3C]">
              {es ? "Club CARES · Hudson" : "CARES Club · Hudson"}
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-[10px] font-medium text-[#585163]">
              <Accessibility className="h-2.5 w-2.5 text-[#1D4ED8]" aria-hidden="true" />
              <span>{es ? "Accesible" : "Wheelchair Access"}</span>
            </p>
          </div>
        </motion.button>
      </div>
    </div>
  );
}
