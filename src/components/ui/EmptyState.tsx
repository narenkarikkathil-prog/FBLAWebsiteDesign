"use client";

import React from "react";
import Link from "next/link";

interface EmptyStateProps {
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  variant?: "sun" | "calendar" | "chat";
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  variant = "sun",
}: EmptyStateProps) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-6 py-12 text-center">
      <svg
        viewBox="0 0 240 140"
        className="mb-5 h-32 w-56"
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="240" height="140" rx="20" fill="#FFF0EB" />
        {/* Warm sun over horizon */}
        <circle cx="120" cy="82" r="34" fill="#FFDE96" />
        <g stroke="#F05537" strokeWidth="3" strokeLinecap="round">
          <line x1="120" y1="30" x2="120" y2="40" />
          <line x1="82" y1="44" x2="90" y2="52" />
          <line x1="158" y1="44" x2="150" y2="52" />
          <line x1="66" y1="74" x2="77" y2="77" />
          <line x1="174" y1="74" x2="163" y2="77" />
        </g>
        {/* Horizon hills */}
        <path d="M16 114 Q74 86 128 106 T224 102 L224 126 L16 126 Z" fill="#62C4DA" opacity="0.55" />
        <line x1="24" y1="108" x2="216" y2="108" stroke="#D1410C" strokeWidth="3" strokeLinecap="round" />
        {variant === "calendar" && (
          <g>
            <rect x="98" y="64" width="44" height="38" rx="8" fill="#FFFFFF" stroke="#1E0A3C" strokeWidth="2.5" />
            <rect x="98" y="64" width="44" height="12" rx="6" fill="#D1410C" />
            <circle cx="112" cy="88" r="3" fill="#F05537" />
            <circle cx="128" cy="88" r="3" fill="#62C4DA" />
          </g>
        )}
        {variant === "chat" && (
          <g>
            <rect x="86" y="60" width="52" height="30" rx="10" fill="#FFFFFF" stroke="#1E0A3C" strokeWidth="2.5" />
            <circle cx="102" cy="75" r="3" fill="#D1410C" />
            <circle cx="112" cy="75" r="3" fill="#F05537" />
            <circle cx="122" cy="75" r="3" fill="#62C4DA" />
          </g>
        )}
      </svg>

      <h2 className="font-display text-lg font-bold text-[#1E0A3C]">{title}</h2>
      {description && (
        <p className="mt-1.5 text-sm leading-relaxed text-[#585163]">{description}</p>
      )}
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#D1410C] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B8380A]"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && !actionHref && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-[#D1410C] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B8380A]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
