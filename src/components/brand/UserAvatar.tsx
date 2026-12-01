"use client";

import React from "react";

export interface AbstractAvatarPreset {
  id: string;
  label: string;
}

export const ABSTRACT_AVATAR_PRESETS: AbstractAvatarPreset[] = [
  { id: "abstract-0", label: "Sunrise Arc" },
  { id: "abstract-1", label: "Bay Waves" },
  { id: "abstract-2", label: "Coral Orbit" },
  { id: "abstract-3", label: "Citrus Quarter" },
  { id: "abstract-4", label: "Dusk Horizon" },
  { id: "abstract-5", label: "Meadow Ribbon" },
  { id: "abstract-6", label: "Terracotta Prism" },
  { id: "abstract-7", label: "Gulf Breeze" },
  { id: "abstract-8", label: "Amber Rings" },
  { id: "abstract-9", label: "Plum Geometry" },
];

interface UserAvatarProps {
  name: string;
  userId?: string;
  username?: string;
  avatarPreset?: string;
  avatarUrl?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
}

function hashString(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i += 1) {
    h = (h * 31 + input.charCodeAt(i)) >>> 0;
  }
  return h;
}

function renderAbstractArt(presetId: string) {
  switch (presetId) {
    case "judge":
      // Two-color FBLA-inspired navy (#003366) & gold (#F4A900) abstract geometric art (no logo)
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <rect width="64" height="64" fill="#003366" />
          <path d="M0 44 L44 0 L64 0 L64 64 L0 64 Z" fill="#F4A900" opacity="0.22" />
          <circle cx="44" cy="20" r="18" fill="#F4A900" />
          <path d="M0 46 Q24 28 64 48 L64 64 L0 64 Z" fill="#003366" />
          <path d="M0 52 Q26 36 64 54" fill="none" stroke="#F4A900" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case "abstract-0":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <rect width="64" height="64" fill="#FFF0EB" />
          <circle cx="32" cy="40" r="22" fill="#FFDE96" />
          <path d="M0 44 H64 V64 H0 Z" fill="#D1410C" />
          <circle cx="48" cy="16" r="8" fill="#F05537" />
        </svg>
      );
    case "abstract-1":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <rect width="64" height="64" fill="#1E0A3C" />
          <path d="M0 24 Q16 10 32 24 T64 24 V64 H0 Z" fill="#62C4DA" />
          <path d="M0 42 Q18 28 36 42 T64 42 V64 H0 Z" fill="#FFDE96" />
          <circle cx="18" cy="14" r="6" fill="#F05537" />
        </svg>
      );
    case "abstract-2":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <rect width="64" height="64" fill="#F05537" />
          <circle cx="32" cy="32" r="22" fill="#FFF0EB" />
          <circle cx="32" cy="32" r="12" fill="#1E0A3C" />
          <circle cx="48" cy="16" r="10" fill="#FFDE96" opacity="0.9" />
        </svg>
      );
    case "abstract-3":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <rect width="64" height="64" fill="#FFDE96" />
          <path d="M0 0 H32 A32 32 0 0 1 0 32 Z" fill="#D1410C" />
          <path d="M64 64 H32 A32 32 0 0 1 64 32 Z" fill="#62C4DA" />
          <circle cx="44" cy="20" r="9" fill="#1E0A3C" />
        </svg>
      );
    case "abstract-4":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <rect width="64" height="64" fill="#3A3247" />
          <rect x="0" y="36" width="64" height="28" fill="#F05537" />
          <circle cx="32" cy="36" r="16" fill="#FFDE96" />
          <rect x="0" y="48" width="64" height="16" fill="#1E0A3C" />
        </svg>
      );
    case "abstract-5":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <rect width="64" height="64" fill="#F6FFEA" />
          <path d="M-4 52 C14 20 50 20 68 52" fill="none" stroke="#0F766E" strokeWidth="14" strokeLinecap="round" />
          <circle cx="22" cy="20" r="9" fill="#FFDE96" />
          <circle cx="46" cy="18" r="6" fill="#D1410C" />
        </svg>
      );
    case "abstract-6":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <rect width="64" height="64" fill="#D1410C" />
          <polygon points="0,64 32,10 64,64" fill="#FFDE96" />
          <polygon points="18,64 42,26 64,64" fill="#FFF0EB" opacity="0.85" />
          <circle cx="16" cy="16" r="7" fill="#62C4DA" />
        </svg>
      );
    case "abstract-7":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <rect width="64" height="64" fill="#62C4DA" />
          <circle cx="20" cy="22" r="14" fill="#FFFFFF" opacity="0.9" />
          <circle cx="46" cy="44" r="18" fill="#1E0A3C" />
          <circle cx="46" cy="44" r="7" fill="#FFDE96" />
        </svg>
      );
    case "abstract-8":
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <rect width="64" height="64" fill="#FFF0EB" />
          <circle cx="32" cy="32" r="24" fill="none" stroke="#F05537" strokeWidth="8" />
          <circle cx="32" cy="32" r="12" fill="#FFDE96" />
          <rect x="28" y="0" width="8" height="20" fill="#1E0A3C" />
        </svg>
      );
    case "abstract-9":
    default:
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <rect width="64" height="64" fill="#1E0A3C" />
          <rect x="8" y="8" width="24" height="24" rx="12" fill="#D1410C" />
          <rect x="32" y="32" width="24" height="24" rx="6" fill="#FFDE96" />
          <circle cx="44" cy="20" r="8" fill="#62C4DA" />
        </svg>
      );
  }
}

export function UserAvatar({
  name,
  userId,
  username,
  avatarPreset,
  avatarUrl,
  size = "md",
  className = "",
}: UserAvatarProps) {
  const dims = {
    xs: "h-6 w-6",
    sm: "h-8 w-8",
    md: "h-10 w-10",
    lg: "h-14 w-14",
    xl: "h-18 w-18",
  }[size];

  const isJudge = username === "fbla_judge" || userId === "demo-fbla-judge";
  const key = userId || name || "neighbor";
  const resolvedPreset =
    avatarPreset || (isJudge ? "judge" : `abstract-${hashString(key) % 10}`);

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ring-1 ring-[#EEEDF2] ${dims} ${className}`}
      aria-hidden="true"
    >
      {avatarUrl ? (
        <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
      ) : (
        renderAbstractArt(resolvedPreset)
      )}
    </span>
  );
}
