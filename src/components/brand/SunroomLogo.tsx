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
    sm: { width: 32, height: 24 },
    md: { width: 44, height: 32 },
    lg: { width: 80, height: 58 },
  }[size];

  const textClass = {
    sm: "text-xl",
    md: "text-2xl",
    lg: "text-4xl sm:text-5xl",
  }[size];

  return (
    <span className={`inline-flex items-center gap-2 select-none ${className}`}>
      <motion.svg
        width={iconSizes.width}
        height={iconSizes.height}
        viewBox="0 0 96 68"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        animate={
          pulsing && !reducedMotion
            ? { scale: [1, 1.12, 1], rotate: [0, -2, 2, 0] }
            : { scale: 1, rotate: 0 }
        }
        transition={{ duration: 0.7, ease: "easeInOut" }}
      >
        <motion.g
          stroke="#F05537"
          strokeWidth="5"
          strokeLinecap="round"
          animate={
            pulsing && !reducedMotion
              ? { opacity: [0.75, 1, 0.85, 1], scale: [0.95, 1.06, 1] }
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

        <path
          d="M21 54 C21 38.5 33.1 26 48 26 C62.9 26 75 38.5 75 54 Z"
          fill="#FFDE96"
          stroke="#D1410C"
          strokeWidth="5"
          strokeLinejoin="round"
        />

        <line
          x1="10"
          y1="54"
          x2="86"
          y2="54"
          stroke="#D1410C"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </motion.svg>

      {showWordmark && (
        <span
          className={`font-display font-extrabold tracking-[-0.03em] leading-none text-[#D1410C] ${textClass}`}
        >
          sunroom
        </span>
      )}
    </span>
  );
}
