"use client";

import React, { useEffect, useState } from "react";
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
 * Clean editorial media container with fallback chain:
 * 1. Event image (or credited organizer/Wikimedia photo)
 * 2. Custom palette-harmonized Corporate Memphis SVG illustration
 */
export function EventMedia({
  title,
  imageUrl,
  imageCredit,
  primaryCategory,
  heightClass = "h-44",
}: EventMediaProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [imageUrl]);

  if (imageUrl && !failed) {
    return (
      <div className={`relative w-full ${heightClass} overflow-hidden rounded-xl border border-[#E6DDD1] bg-[#FAF7F2]`}>
        <img
          src={imageUrl}
          alt={imageCredit ? `${title} — ${imageCredit}` : title}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div className={`w-full ${heightClass} overflow-hidden rounded-xl border border-[#E6DDD1] bg-[#FAF7F2]`}>
      <CategoryIllustration category={primaryCategory} className="h-full w-full" />
    </div>
  );
}
