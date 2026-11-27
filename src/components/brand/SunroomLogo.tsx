"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

interface SunroomLogoProps {
  size?: "sm" | "md" | "lg";
  pulsing?: boolean;
  showWordmark?: boolean;
  className?: string;
}

export function SunroomLogo({
  size = "md",
  pulsing = false,
  showWordmark = true,
  className = "",
}: SunroomLogoProps) {
  const reducedMotion = useReducedMotion();

  const iconSizes = {
    sm: { width: 38, height: 28 },
    md: { width: 48, height: 36 },
    lg: { width: 88, height: 64 },
  }[size];

  const textClass = {
    sm: "text-xl",
    md: "text-2xl sm:text-[1.75rem]",
    lg: "text-4xl sm:text-5xl",
  }[size];

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <motion.svg
        width={iconSizes.width}
        height={iconSizes.height}
        viewBox="0 0 96 68"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        animate={
          pulsing && !reducedMotion
            ? { scale: [1, 1.14, 1], rotate: [0, -2, 2, 0] }
            : { scale: 1, rotate: 0 }
        }
        transition={{ duration: 0.7, ease: "easeInOut" }}
      >
        {/* 5 radiating sun rays in Coral Glow (#FA855A) */}
        <motion.g
          stroke="#FA855A"
          strokeWidth="4.8"
          strokeLinecap="round"
          animate={
            pulsing && !reducedMotion
              ? { opacity: [0.7, 1, 0.85, 1], scale: [0.95, 1.08, 1] }
              : { opacity: 1, scale: 1 }
          }
          transition={{ duration: 0.6 }}
          style={{ transformOrigin: "48px 54px" }}
        >
          <line x1="48" y1="6" x2="48" y2="16" />
          <line x1="25" y1="14" x2="31" y2="22" />
          <line x1="71" y1="14" x2="65" y2="22" />
          <line x1="11" y1="31" x2="20" y2="35" />
          <line x1="85" y1="31" x2="76" y2="35" />
        </motion.g>

        {/* Rising half-sun filled with Soft Peach (#FFDE96) and outlined in Coral Glow (#FA855A) */}
        <path
          d="M21 54 C21 38.5 33.1 26 48 26 C62.9 26 75 38.5 75 54 Z"
          fill="#FFDE96"
          stroke="#FA855A"
          strokeWidth="4.8"
          strokeLinejoin="round"
        />

        {/* Ground horizon line */}
        <line
          x1="10"
          y1="54"
          x2="86"
          y2="54"
          stroke="#FA855A"
          strokeWidth="4.8"
          strokeLinecap="round"
        />
      </motion.svg>

      {showWordmark && (
        <span
          className={`font-serif font-bold tracking-tight leading-none ${textClass}`}
          style={{ color: "#C93638" }}
        >
          Sunroom
        </span>
      )}
    </span>
  );
}
