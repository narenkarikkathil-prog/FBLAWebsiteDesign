import React from "react";
import type { CategoryKey } from "@/types/sunroom";

interface IllustrationProps {
  category: CategoryKey;
  className?: string;
}

/**
 * Custom original flat "Corporate Memphis" SVGs in a calm editorial Sunroom palette:
 * Warm Canvas (#FAF7F2), Soft Peach (#FFDE96), Sky Blue (#62C4DA),
 * Coral Glow (#FA855A), Tomato Jam (#C93638), Dark Ink (#2A1512).
 */
export function CategoryIllustration({ category, className = "w-full h-44" }: IllustrationProps) {
  switch (category) {
    case "music":
      return (
        <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Community music illustration">
          <rect width="320" height="200" fill="#FAF7F2" rx="12" />
          <circle cx="246" cy="54" r="34" fill="#FFDE96" opacity="0.75" />
          <path d="M22 158 Q94 126 168 156 T300 144" fill="none" stroke="#62C4DA" strokeWidth="7" strokeLinecap="round" opacity="0.65" />
          <path d="M98 176 C100 134 114 114 128 114 C142 114 150 138 154 176" fill="#FA855A" opacity="0.88" stroke="#2A1512" strokeWidth="2" />
          <circle cx="126" cy="88" r="13" fill="#2A1512" />
          <path d="M110 118 Q138 136 168 114" fill="none" stroke="#2A1512" strokeWidth="5.5" strokeLinecap="round" />
          <ellipse cx="150" cy="126" rx="19" ry="12" transform="rotate(-18 150 126)" fill="#C93638" stroke="#2A1512" strokeWidth="2" />
          <circle cx="206" cy="68" r="7" fill="#C93638" />
          <path d="M213 68 V38 L234 32 V58" fill="none" stroke="#2A1512" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="227" cy="58" r="7" fill="#C93638" />
          <polygon points="44,46 62,74 30,72" fill="#62C4DA" opacity="0.75" stroke="#2A1512" strokeWidth="1.8" />
        </svg>
      );

    case "arts":
      return (
        <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Local arts and theater illustration">
          <rect width="320" height="200" fill="#FAF7F2" rx="12" />
          <circle cx="74" cy="60" r="32" fill="#62C4DA" opacity="0.55" />
          <path d="M30 166 Q110 134 175 162 T290 156" fill="none" stroke="#FFDE96" strokeWidth="9" strokeLinecap="round" />
          <line x1="185" y1="45" x2="152" y2="176" stroke="#2A1512" strokeWidth="3" strokeLinecap="round" />
          <line x1="195" y1="45" x2="228" y2="176" stroke="#2A1512" strokeWidth="3" strokeLinecap="round" />
          <rect x="150" y="54" width="82" height="66" rx="8" fill="#FFDE96" stroke="#2A1512" strokeWidth="2" />
          <circle cx="182" cy="80" r="13" fill="#FA855A" />
          <polygon points="184,114 218,114 202,86" fill="#C93638" opacity="0.9" />
          <circle cx="105" cy="82" r="12" fill="#2A1512" />
          <path d="M84 174 C84 128 96 104 110 104 C126 104 134 134 132 174" fill="#C93638" opacity="0.9" stroke="#2A1512" strokeWidth="2" />
          <path d="M112 114 Q138 104 162 88" fill="none" stroke="#2A1512" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );

    case "sports":
      return (
        <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Community sports and recreation illustration">
          <rect width="320" height="200" fill="#FAF7F2" rx="12" />
          <polygon points="240,28 290,94 214,98" fill="#62C4DA" opacity="0.55" />
          <path d="M22 162 C95 140 205 182 298 148" fill="none" stroke="#FFDE96" strokeWidth="9" strokeLinecap="round" />
          <circle cx="132" cy="64" r="13" fill="#2A1512" />
          <path d="M128 80 L108 128 L76 160" fill="none" stroke="#2A1512" strokeWidth="6" strokeLinecap="round" />
          <path d="M126 116 L166 144 L178 172" fill="none" stroke="#2A1512" strokeWidth="6" strokeLinecap="round" />
          <ellipse cx="125" cy="105" rx="15" ry="23" transform="rotate(-18 125 105)" fill="#FA855A" stroke="#2A1512" strokeWidth="2" />
          <path d="M138 92 L182 76" fill="none" stroke="#2A1512" strokeWidth="4.5" strokeLinecap="round" />
          <ellipse cx="195" cy="68" rx="13" ry="17" transform="rotate(-24 195 68)" fill="#C93638" stroke="#2A1512" strokeWidth="2" />
          <circle cx="228" cy="54" r="9" fill="#FFDE96" stroke="#2A1512" strokeWidth="2" />
        </svg>
      );

    case "food":
      return (
        <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Community food pantry and market illustration">
          <rect width="320" height="200" fill="#FAF7F2" rx="12" />
          <circle cx="255" cy="54" r="30" fill="#FFDE96" opacity="0.8" />
          <path d="M20 156 Q88 134 158 156 T298 154" fill="none" stroke="#62C4DA" strokeWidth="7" strokeLinecap="round" opacity="0.65" />
          <rect x="114" y="108" width="108" height="58" rx="10" fill="#FFDE96" stroke="#2A1512" strokeWidth="2" />
          <circle cx="144" cy="100" r="15" fill="#C93638" opacity="0.9" stroke="#2A1512" strokeWidth="1.8" />
          <circle cx="174" cy="94" r="17" fill="#FA855A" opacity="0.9" stroke="#2A1512" strokeWidth="1.8" />
          <circle cx="204" cy="102" r="13" fill="#62C4DA" opacity="0.9" stroke="#2A1512" strokeWidth="1.8" />
          <circle cx="76" cy="76" r="12" fill="#2A1512" />
          <path d="M56 170 C58 122 68 96 80 96 C94 96 104 128 100 170" fill="#62C4DA" opacity="0.8" stroke="#2A1512" strokeWidth="2" />
          <polygon points="246,118 280,118 263,86" fill="#C93638" opacity="0.85" stroke="#2A1512" strokeWidth="1.8" />
        </svg>
      );

    case "volunteering":
      return (
        <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Community volunteering illustration">
          <rect width="320" height="200" fill="#FAF7F2" rx="12" />
          <circle cx="160" cy="76" r="44" fill="#FFDE96" opacity="0.7" />
          <path d="M24 166 Q160 134 296 166" fill="none" stroke="#62C4DA" strokeWidth="7" strokeLinecap="round" opacity="0.65" />
          <circle cx="90" cy="82" r="12" fill="#2A1512" />
          <path d="M68 172 C70 128 80 104 92 104 C104 104 114 134 112 172" fill="#FA855A" opacity="0.9" stroke="#2A1512" strokeWidth="2" />
          <circle cx="230" cy="82" r="12" fill="#2A1512" />
          <path d="M208 172 C210 128 220 104 232 104 C244 104 254 134 252 172" fill="#62C4DA" opacity="0.85" stroke="#2A1512" strokeWidth="2" />
          <rect x="132" y="106" width="56" height="42" rx="8" fill="#C93638" opacity="0.9" stroke="#2A1512" strokeWidth="2" />
          <path d="M104 118 L134 122 M216 118 L186 122" stroke="#2A1512" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      );

    case "seniors":
      return (
        <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Seniors 60 plus social gathering illustration">
          <rect width="320" height="200" fill="#FAF7F2" rx="12" />
          <circle cx="66" cy="54" r="28" fill="#FFDE96" opacity="0.8" />
          <polygon points="244,38 284,78 234,88" fill="#FA855A" opacity="0.55" />
          <path d="M26 162 Q120 144 176 160 T296 156" fill="none" stroke="#FFDE96" strokeWidth="8" strokeLinecap="round" />
          <circle cx="102" cy="76" r="12" fill="#2A1512" />
          <circle cx="102" cy="70" r="9" fill="#FAF7F2" stroke="#2A1512" strokeWidth="2" />
          <path d="M78 168 C80 122 92 98 106 98 C122 98 130 126 128 168" fill="#62C4DA" opacity="0.85" stroke="#2A1512" strokeWidth="2" />
          <circle cx="218" cy="76" r="12" fill="#2A1512" />
          <path d="M194 168 C196 122 208 98 222 98 C238 98 246 126 244 168" fill="#C93638" opacity="0.88" stroke="#2A1512" strokeWidth="2" />
          <rect x="136" y="130" width="48" height="9" rx="4.5" fill="#FFDE96" stroke="#2A1512" strokeWidth="2" />
          <line x1="160" y1="139" x2="160" y2="168" stroke="#2A1512" strokeWidth="3" />
          <rect x="148" y="114" width="13" height="15" rx="3" fill="#FA855A" stroke="#2A1512" strokeWidth="1.8" />
        </svg>
      );

    case "kids":
      return (
        <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Kids and sensory friendly activities illustration">
          <rect width="320" height="200" fill="#FAF7F2" rx="12" />
          <circle cx="246" cy="56" r="32" fill="#62C4DA" opacity="0.55" />
          <path d="M22 156 Q96 126 166 154 T298 140" fill="none" stroke="#FA855A" strokeWidth="7" strokeLinecap="round" opacity="0.65" />
          <rect x="52" y="114" width="38" height="38" rx="6" fill="#FFDE96" stroke="#2A1512" strokeWidth="2" />
          <polygon points="50,114 92,114 71,84" fill="#C93638" opacity="0.9" stroke="#2A1512" strokeWidth="1.8" />
          <circle cx="164" cy="74" r="12" fill="#2A1512" />
          <path d="M144 140 C146 108 156 94 166 94 C178 94 186 112 184 140" fill="#FA855A" opacity="0.9" stroke="#2A1512" strokeWidth="2" />
          <path d="M144 108 L118 88 M184 108 L210 86" stroke="#2A1512" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="236" cy="134" r="17" fill="#FFDE96" stroke="#2A1512" strokeWidth="2" />
        </svg>
      );

    case "learning":
    default:
      return (
        <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Community learning and workshops illustration">
          <rect width="320" height="200" fill="#FAF7F2" rx="12" />
          <circle cx="74" cy="58" r="30" fill="#FFDE96" opacity="0.8" />
          <path d="M30 162 Q115 138 186 160 T296 152" fill="none" stroke="#62C4DA" strokeWidth="7" strokeLinecap="round" opacity="0.65" />
          <rect x="166" y="128" width="94" height="21" rx="6" fill="#62C4DA" opacity="0.85" stroke="#2A1512" strokeWidth="2" />
          <rect x="176" y="106" width="84" height="21" rx="6" fill="#FA855A" opacity="0.85" stroke="#2A1512" strokeWidth="2" />
          <rect x="184" y="84" width="70" height="21" rx="6" fill="#FFDE96" stroke="#2A1512" strokeWidth="2" />
          <circle cx="114" cy="78" r="12" fill="#2A1512" />
          <path d="M92 166 C94 122 104 98 116 98 C130 98 138 128 136 166" fill="#C93638" opacity="0.9" stroke="#2A1512" strokeWidth="2" />
          <polygon points="244,46 272,62 248,74" fill="#C93638" opacity="0.8" stroke="#2A1512" strokeWidth="1.8" />
        </svg>
      );
  }
}
