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
      <figure className={`relative w-full ${heightClass} overflow-hidden rounded-xl border border-[#E6DDD1] bg-[#FAF7F2]`}>
        <img
          src={imageUrl}
          alt={title}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
        {imageCredit && (
          <figcaption className="absolute bottom-1.5 right-1.5 max-w-[88%] truncate rounded-md border border-[#E6DDD1] bg-[#FFFFFF]/92 px-2 py-0.5 text-[10px] font-medium text-[#2A1512]">
            {imageCredit}
          </figcaption>
        )}
      </figure>
    );
  }

  return (
    <div className={`w-full ${heightClass} overflow-hidden rounded-xl border border-[#E6DDD1] bg-[#FAF7F2]`}>
      <CategoryIllustration category={primaryCategory} className="h-full w-full" />
    </div>
  );
}
