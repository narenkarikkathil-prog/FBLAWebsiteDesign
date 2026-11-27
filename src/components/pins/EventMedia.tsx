"use client";

import React, { useState } from "react";
import type { CategoryKey } from "@/types/sunroom";
import { CategoryIllustration } from "@/components/illustrations/CategoryIllustrations";

interface EventMediaProps {
  title: string;
  imageUrl?: string | null;
  imageCredit?: string | null;
  primaryCategory: CategoryKey;
  heightClass?: string;
}

/**
 * Enforces the required media fallback chain:
 * 1. Event image (or credited organizer/Wikimedia CC photo)
 * 2. Custom Corporate Memphis SVG illustration for the primary category
 */
export function EventMedia({
  title,
  imageUrl,
  imageCredit,
  primaryCategory,
  heightClass = "h-40",
}: EventMediaProps) {
  const [failed, setFailed] = useState(false);

  if (imageUrl && !failed) {
    return (
      <figure className={`relative w-full ${heightClass} overflow-hidden rounded-xl border-2 border-[#2A1512] bg-[#FFFDF5]`}>
        <img
          src={imageUrl}
          alt={title}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
        {imageCredit && (
          <figcaption className="absolute bottom-1.5 right-1.5 rounded bg-[#FFFDF5]/95 px-2 py-0.5 text-[10px] font-medium text-[#2A1512] border border-[#2A1512]">
            {imageCredit}
          </figcaption>
        )}
      </figure>
    );
  }

  return (
    <div className={`w-full ${heightClass} overflow-hidden rounded-xl border-2 border-[#2A1512] bg-[#FFFDF5]`}>
      <CategoryIllustration category={primaryCategory} className="h-full w-full" />
    </div>
  );
}
