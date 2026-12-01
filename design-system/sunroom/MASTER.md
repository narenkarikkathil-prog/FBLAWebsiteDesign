# Sunroom Design System — Master Specification

> **Single Source of Truth** for Sunroom, a warm, Pinterest-style neighborhood bulletin board for 6 Tampa Bay counties (Pasco, Hillsborough, Pinellas, Hernando, Polk, Manatee).
> Page-specific overrides live in `design-system/sunroom/pages/<page>.md`.

---

## 1. Brand & Aesthetic Direction

- **Name:** Sunroom
- **Logo:** Sun over a horizon (`SunroomLogo`), `#FFDE96` sun fill, `#D1410C` stroke & wordmark, `#F05537` rays.
- **Voice & Feel:** Warm, hand-designed, local neighborhood bulletin board. Plain, neighborly language. No enterprise SaaS jargon ("marketplace", "realtime", "coordinate", "manage", "evidence-backed"), no em dashes (`—`), no instruction filler ("Click any card...", "Showing 100 events..."), and no competition/FBLA meta-text outside About & Sources (plus a single subtle "Judge mode" chip when signed in as judge).
- **Sun Motif:** Subtle recurring motif — warm sun glows, soft rising-sun arcs, or small ray accents on key moments (greeting, cluster markers, empty-state horizons). Never slapped on every box.
- **Illustrations:** Corporate Memphis-style inline SVG illustrations in the Sunroom palette for missing photos, empty states, and varied user avatars. Zero emoji as UI icons.

---

## 2. Color Tokens

| Role | Hex | CSS Variable | Usage |
| :--- | :--- | :--- | :--- |
| **Primary** | `#D1410C` | `--color-primary` / `--cta-primary` | Primary CTAs, active tabs, sun stroke, focus rings |
| **Primary Hover** | `#B8380A` | `--cta-primary-hover` | Hover state for primary buttons |
| **Coral** | `#F05537` | `--color-coral` | Sun rays, warm accents, subtle badges |
| **Peach** | `#FFDE96` | `--color-peach` | Sun fill, warm highlight pills, cluster glow |
| **Blush** | `#FFF0EB` | `--color-blush` | Soft warm tint blocks, active chip/nav backgrounds |
| **Sky Blue** | `#62C4DA` | `--color-sky` | Water/sky accents, map & illustration highlights |
| **Honeydew** | `#F6FFEA` | `--color-honeydew` | Soft success tints, passing status blocks |
| **Canvas** | `#FFFFFF` | `--bg-canvas` | Page background |
| **Card Surface** | `#FFFFFF` | `--surface-card` | Elevated pin cards, modals |
| **Subtle Surface** | `#F8F7FA` | `--surface-subtle` | Quiet secondary panels (used sparingly) |
| **Hairline Neutral** | `#EEEDF2` | `--border-hairline` | Subtle dividers, chip borders |
| **Ink Primary** | `#1E0A3C` | `--ink-primary` | Headings, primary titles |
| **Ink Body** | `#3A3247` | `--ink-body` | Body copy |
| **Ink Meta** | `#585163` | `--ink-secondary` | Secondary labels, dates, locations (WCAG AA compliant) |
| **Ink Muted** | `#6E6778` | `--ink-muted` | Quiet captions (only where >= 4.5:1 on white) |

### County & Marker Palette (Color-Blind-Safe + Shape Cue)
Events use **circle** markers; ongoing Services use **rounded-square/diamond** markers for shape distinction:
- **Pasco:** `#D1410C` (Terracotta)
- **Hillsborough:** `#1D4ED8` (Deep Bay Blue)
- **Pinellas:** `#0F766E` (Gulf Teal)
- **Hernando:** `#7C3AED` (Plum)
- **Polk:** `#B45309` (Citrus Amber)
- **Manatee:** `#BE185D` (Coral Berry)
- **Ongoing Service:** `#1E0A3C` (Deep Ink) with distinct square-pin shape + `S` / building cue

---

## 3. Typography

- **Display Font:** `Plus Jakarta Sans` (`--font-display`), weights 500, 600, 700, 800, tracking `-0.02em`.
- **Body Font:** `Inter` (`--font-sans`), weights 400, 500, 600, 700, line-height `1.55`.
- **Rules:**
  - No all-caps tiny eyebrows above page headings.
  - Use `text-balance` on page headings to prevent orphan word wraps (e.g. "Tampa Bay").
  - Respect user `data-text-scale` (`normal`, `large`, `xl`) and `data-spacing="dyslexia"`.

---

## 4. Spacing, Radius & Elevation

- **Radius:**
  - Pin cards & featured blocks: `16px` (`rounded-2xl`)
  - Modals & large sheets: `20px` (`rounded-[20px]`)
  - Chips, pills & small buttons: `9999px` (`rounded-full`) or `10px` (`rounded-[10px]`)
- **Surfaces (Vary Intentionally):**
  - **Content cards:** Clean white `#FFFFFF` with soft layered shadow (`0 2px 10px rgba(30, 10, 60, 0.06)`), no heavy gray borders.
  - **Emphasis blocks:** Tinted `#FFF0EB` (blush), `#FFDE96/30` (warm sun), or `#F6FFEA` (honeydew) — never generic `#F8F7FA` everywhere.
  - **Avoid card-in-card nesting** and bordered boxes around every group; use whitespace and typography for hierarchy.
- **Touch Targets:** Minimum `44px x 44px` (`min-h-[44px] min-w-[44px]`) on interactive buttons/links on touch/mobile.

---

## 5. Motion & Accessibility

- **Motion:** Subtle and purposeful — page-load stagger (`240ms`, `ease-out`), pin card hover lift (`-2px`), smooth 3D pin flip, gentle sun-ray accent.
- **Reduced Motion:** Honor both `@media (prefers-reduced-motion: reduce)` and `html[data-motion="reduced"]`.
- **High Contrast:** Honor `html[data-contrast="high"]` with `#0D041C` ink and `1.5px solid #1E0A3C` boundaries.
- **Timezone:** All Tampa Bay event dates and times MUST be formatted in `America/New_York` (`Intl.DateTimeFormat` with `timeZone: "America/New_York"`).

---

## 6. Pre-Delivery Checklist (Every Page)

- [ ] No all-caps eyebrow above the page header; unique header composition per page
- [ ] No FBLA/judge meta text outside `/about`, `/sources`, and the single "Judge mode" chip
- [ ] Warm, plain, local voice (no em dashes, no SaaS jargon, no filler instructions)
- [ ] Zero emoji as icons; inline SVG / Lucide icons only, with `aria-hidden="true"` when decorative
- [ ] All interactive controls have `cursor-pointer`, visible `:focus-visible`, and >=44px touch targets
- [ ] WCAG AA contrast (>=4.5:1 text, >=3:1 UI) and high-contrast/text-scale modes intact
- [ ] `prefers-reduced-motion` and `data-motion="reduced"` respected
- [ ] Verified at `375px`, `768px`, `1280px`, and `1536px` with zero horizontal overflow
