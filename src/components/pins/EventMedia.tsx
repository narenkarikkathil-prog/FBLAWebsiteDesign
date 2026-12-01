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
  roundedClass?: string;
}

/**
 * Clean marketplace media container with fallback chain:
 * 1. Event image (or credited organizer/Wikimedia photo)
 * 2. Custom palette-harmonized SVG illustration
 */
export function EventMedia({
  title,
  imageUrl,
  imageCredit,
  primaryCategory,
  heightClass = "aspect-[2/1]",
  roundedClass = "rounded-t-xl",
}: EventMediaProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [imageUrl]);

  if (imageUrl && !failed) {
    return (
      <div className={`relative w-full ${heightClass} overflow-hidden ${roundedClass} bg-[#F8F7FA]`}>
        <img
          src={imageUrl}
          alt={imageCredit ? `${title} — ${imageCredit}` : title}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div className={`relative w-full ${heightClass} overflow-hidden ${roundedClass} bg-[#F8F7FA]`}>
      <CategoryIllustration category={primaryCategory} className="h-full w-full" />
    </div>
  );
}
