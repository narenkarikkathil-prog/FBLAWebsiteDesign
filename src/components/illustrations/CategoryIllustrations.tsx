import React from "react";
import type { CategoryKey } from "@/types/sunroom";

interface IllustrationProps {
  category: CategoryKey;
  className?: string;
}

/**
 * Custom original flat "Corporate Memphis" SVGs crafted strictly in the Sunroom palette:
 * Honeydew (#F6FFEA), Soft Peach (#FFDE96), Sky Blue (#62C4DA),
 * Coral Glow (#FA855A), Tomato Jam (#C93638), Dark Ink (#2A1512).
 * Zero external/copyrighted artwork.
 */
export function CategoryIllustration({ category, className = "w-full h-44" }: IllustrationProps) {
  switch (category) {
    case "music":
      return (
        <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Community music illustration">
          <rect width="320" height="200" fill="#FFFDF5" rx="14" />
          <circle cx="246" cy="52" r="36" fill="#FFDE96" />
          <path d="M18 158 Q90 120 165 154 T305 142" fill="none" stroke="#62C4DA" strokeWidth="10" strokeLinecap="round" />
          {/* Long-limbed musician playing guitar */}
          <path d="M96 178 C98 134 114 114 128 114 C142 114 150 138 154 178" fill="#FA855A" stroke="#2A1512" strokeWidth="3" />
          <circle cx="126" cy="88" r="14" fill="#2A1512" />
          <path d="M108 118 Q138 136 168 114" fill="none" stroke="#2A1512" strokeWidth="7" strokeLinecap="round" />
          <ellipse cx="150" cy="126" rx="20" ry="13" transform="rotate(-18 150 126)" fill="#C93638" stroke="#2A1512" strokeWidth="2.5" />
          {/* Musical notes & triangle shapes */}
          <circle cx="206" cy="68" r="8" fill="#C93638" />
          <path d="M214 68 V36 L236 30 V58" fill="none" stroke="#2A1512" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="228" cy="58" r="8" fill="#C93638" />
          <polygon points="44,44 64,74 28,72" fill="#62C4DA" stroke="#2A1512" strokeWidth="2.5" />
        </svg>
      );

    case "arts":
      return (
        <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Local arts and theater illustration">
          <rect width="320" height="200" fill="#FFFDF5" rx="14" />
          <circle cx="72" cy="60" r="34" fill="#62C4DA" />
          <path d="M30 168 Q110 130 175 162 T290 156" fill="none" stroke="#FFDE96" strokeWidth="12" strokeLinecap="round" />
          {/* Easel & canvas */}
          <line x1="185" y1="45" x2="152" y2="176" stroke="#2A1512" strokeWidth="4" strokeLinecap="round" />
          <line x1="195" y1="45" x2="228" y2="176" stroke="#2A1512" strokeWidth="4" strokeLinecap="round" />
          <rect x="150" y="54" width="82" height="66" rx="8" fill="#FFDE96" stroke="#2A1512" strokeWidth="3" />
          <circle cx="182" cy="80" r="14" fill="#FA855A" />
          <polygon points="184,114 218,114 202,84" fill="#C93638" />
          {/* Painter figure */}
          <circle cx="105" cy="82" r="13" fill="#2A1512" />
          <path d="M84 176 C84 128 96 104 110 104 C126 104 134 134 132 176" fill="#C93638" stroke="#2A1512" strokeWidth="3" />
          <path d="M112 114 Q138 104 162 88" fill="none" stroke="#2A1512" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );

    case "sports":
      return (
        <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Community sports and recreation illustration">
          <rect width="320" height="200" fill="#FFFDF5" rx="14" />
          <polygon points="240,28 290,94 214,98" fill="#62C4DA" />
          <path d="M22 162 C95 140 205 182 298 148" fill="none" stroke="#FFDE96" strokeWidth="12" strokeLinecap="round" />
          {/* Dynamic runner / pickleball player */}
          <circle cx="132" cy="64" r="14" fill="#2A1512" />
          <path d="M128 80 L108 128 L74 162" fill="none" stroke="#2A1512" strokeWidth="8" strokeLinecap="round" />
          <path d="M126 116 L166 144 L178 174" fill="none" stroke="#2A1512" strokeWidth="8" strokeLinecap="round" />
          <ellipse cx="125" cy="105" rx="16" ry="24" transform="rotate(-18 125 105)" fill="#FA855A" stroke="#2A1512" strokeWidth="3" />
          <path d="M138 92 L182 76" fill="none" stroke="#2A1512" strokeWidth="6" strokeLinecap="round" />
          <ellipse cx="195" cy="68" rx="14" ry="18" transform="rotate(-24 195 68)" fill="#C93638" stroke="#2A1512" strokeWidth="3" />
          <circle cx="228" cy="54" r="10" fill="#FFDE96" stroke="#2A1512" strokeWidth="2.5" />
        </svg>
      );

    case "food":
      return (
        <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Community food pantry and market illustration">
          <rect width="320" height="200" fill="#FFFDF5" rx="14" />
          <circle cx="255" cy="54" r="32" fill="#FA855A" opacity="0.85" />
          <path d="M20 156 Q88 134 158 156 T298 154" fill="none" stroke="#62C4DA" strokeWidth="10" strokeLinecap="round" />
          {/* Market crate & produce */}
          <rect x="112" y="106" width="110" height="60" rx="10" fill="#FFDE96" stroke="#2A1512" strokeWidth="3" />
          <circle cx="142" cy="100" r="16" fill="#C93638" stroke="#2A1512" strokeWidth="2.5" />
          <circle cx="174" cy="94" r="18" fill="#FA855A" stroke="#2A1512" strokeWidth="2.5" />
          <circle cx="204" cy="102" r="14" fill="#62C4DA" stroke="#2A1512" strokeWidth="2.5" />
          {/* Neighbor carrying bag */}
          <circle cx="76" cy="76" r="13" fill="#2A1512" />
          <path d="M56 172 C58 122 68 96 80 96 C94 96 104 128 100 172" fill="#62C4DA" stroke="#2A1512" strokeWidth="3" />
          <polygon points="246,118 282,118 264,84" fill="#C93638" stroke="#2A1512" strokeWidth="2.5" />
        </svg>
      );

    case "volunteering":
      return (
        <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Community volunteering illustration">
          <rect width="320" height="200" fill="#FFFDF5" rx="14" />
          <circle cx="160" cy="76" r="46" fill="#FFDE96" />
          <path d="M24 166 Q160 132 296 166" fill="none" stroke="#62C4DA" strokeWidth="10" strokeLinecap="round" />
          {/* Two volunteers lifting a community box together */}
          <circle cx="90" cy="82" r="13" fill="#2A1512" />
          <path d="M68 174 C70 128 80 104 92 104 C104 104 114 134 112 174" fill="#FA855A" stroke="#2A1512" strokeWidth="3" />
          <circle cx="230" cy="82" r="13" fill="#2A1512" />
          <path d="M208 174 C210 128 220 104 232 104 C244 104 254 134 252 174" fill="#62C4DA" stroke="#2A1512" strokeWidth="3" />
          <rect x="130" y="106" width="60" height="44" rx="8" fill="#C93638" stroke="#2A1512" strokeWidth="3" />
          <path d="M104 118 L134 122 M216 118 L186 122" stroke="#2A1512" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );

    case "seniors":
      return (
        <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Seniors 60 plus social gathering illustration">
          <rect width="320" height="200" fill="#FFFDF5" rx="14" />
          <circle cx="66" cy="54" r="30" fill="#FFDE96" />
          <polygon points="244,36 286,78 232,88" fill="#FA855A" opacity="0.85" />
          <path d="M26 162 Q120 144 176 160 T296 156" fill="none" stroke="#FFDE96" strokeWidth="10" strokeLinecap="round" />
          {/* Two older adults conversing over coffee table */}
          <circle cx="102" cy="76" r="13" fill="#2A1512" />
          <circle cx="102" cy="70" r="10" fill="#FFFDF5" stroke="#2A1512" strokeWidth="2.5" />
          <path d="M78 170 C80 122 92 98 106 98 C122 98 130 126 128 170" fill="#62C4DA" stroke="#2A1512" strokeWidth="3" />
          <circle cx="218" cy="76" r="13" fill="#2A1512" />
          <path d="M194 170 C196 122 208 98 222 98 C238 98 246 126 244 170" fill="#C93638" stroke="#2A1512" strokeWidth="3" />
          <rect x="136" y="130" width="48" height="10" rx="5" fill="#FFDE96" stroke="#2A1512" strokeWidth="2.5" />
          <line x1="160" y1="140" x2="160" y2="170" stroke="#2A1512" strokeWidth="4" />
          <rect x="148" y="114" width="14" height="16" rx="3" fill="#FA855A" stroke="#2A1512" strokeWidth="2" />
        </svg>
      );

    case "kids":
      return (
        <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Kids and sensory friendly activities illustration">
          <rect width="320" height="200" fill="#FFFDF5" rx="14" />
          <circle cx="246" cy="56" r="34" fill="#62C4DA" />
          <path d="M22 156 Q96 124 166 154 T298 140" fill="none" stroke="#FA855A" strokeWidth="9" strokeLinecap="round" />
          {/* Playful blocks & child jumping */}
          <rect x="52" y="114" width="38" height="38" rx="6" fill="#FFDE96" stroke="#2A1512" strokeWidth="3" />
          <polygon points="50,114 92,114 71,82" fill="#C93638" stroke="#2A1512" strokeWidth="2.5" />
          <circle cx="164" cy="74" r="13" fill="#2A1512" />
          <path d="M144 140 C146 108 156 94 166 94 C178 94 186 112 184 140" fill="#FA855A" stroke="#2A1512" strokeWidth="3" />
          <path d="M144 108 L118 88 M184 108 L210 86" stroke="#2A1512" strokeWidth="6" strokeLinecap="round" />
          <circle cx="236" cy="134" r="18" fill="#FFDE96" stroke="#2A1512" strokeWidth="3" />
        </svg>
      );

    case "learning":
    default:
      return (
        <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Community learning and workshops illustration">
          <rect width="320" height="200" fill="#FFFDF5" rx="14" />
          <circle cx="74" cy="58" r="32" fill="#FFDE96" />
          <path d="M30 162 Q115 138 186 160 T296 152" fill="none" stroke="#62C4DA" strokeWidth="10" strokeLinecap="round" />
          {/* Stacked books & learner */}
          <rect x="166" y="128" width="94" height="22" rx="6" fill="#62C4DA" stroke="#2A1512" strokeWidth="3" />
          <rect x="176" y="106" width="84" height="22" rx="6" fill="#FA855A" stroke="#2A1512" strokeWidth="3" />
          <rect x="184" y="84" width="70" height="22" rx="6" fill="#FFDE96" stroke="#2A1512" strokeWidth="3" />
          <circle cx="114" cy="78" r="13" fill="#2A1512" />
          <path d="M92 168 C94 122 104 98 116 98 C130 98 138 128 136 168" fill="#C93638" stroke="#2A1512" strokeWidth="3" />
          <polygon points="244,44 274,62 248,74" fill="#C93638" stroke="#2A1512" strokeWidth="2.5" />
        </svg>
      );
  }
}
