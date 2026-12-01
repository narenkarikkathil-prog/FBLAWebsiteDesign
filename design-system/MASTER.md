# Sunroom Design System Master File (`design-system/MASTER.md`)

> **Consumer-Marketplace Aesthetic (Eventbrite-Inspired)**
> Clean `#FFFFFF` primary canvas, `#F8F7FA` subtle secondary bands, `#EEEDF2` hairline dividers, borderless elevated cards, geometric/humanist sans-serif typography (`Plus Jakarta Sans` + `Inter`), horizontal underline tabs, and vibrant coral-orange (`#D1410C` / `#F05537`) & deep ink (`#1E0A3C`) actions.

---

**Project:** Sunroom — Tampa Bay 6-County Local Events & Community Discovery Platform
**Generated:** 2026-11-30
**Pattern:** Consumer Marketplace & Editorial Discovery Grid (Eventbrite-modeled)
**Target Audience:** Tampa Bay & surrounding 6-county residents, families, seniors (60+), and community organizers

---

## 1. Color Palette & Surfaces

| Role | Hex | CSS Variable | Usage |
| :--- | :--- | :--- | :--- |
| **Primary Canvas** | `#FFFFFF` | `--bg-canvas` | Main page background, elevated cards, modals, sticky header |
| **Secondary Band / Subtle Surface** | `#F8F7FA` | `--surface-subtle` | Secondary sections, stat blocks, summary sidebars, chat thread container |
| **Hover Surface** | `#F4F2F8` | `--surface-hover` | Subtle row/menu hover background |
| **Hairline Divider** | `#EEEDF2` | `--border-hairline` | 1px structural dividers, header bottom border, table/list separators |
| **Input Border** | `#D2D0D7` | `--border-input` | Form inputs, selects, textareas |
| **Primary Ink (Headings)** | `#1E0A3C` | `--ink-primary` | Display headings, primary nav active state, deep ink buttons |
| **Body Ink** | `#3A3247` | `--ink-body` | Primary body copy, card titles |
| **Secondary Metadata** | `#585163` | `--ink-secondary` | Event dates, venues, secondary labels |
| **Muted Captions** | `#716B7A` | `--ink-muted` | Helper text, timestamps, counts, placeholders |
| **Primary CTA (Coral-Orange)** | `#D1410C` | `--cta-primary` | Primary action buttons, active underline tab indicators, focus accents |
| **Primary CTA Hover** | `#B8380A` | `--cta-primary-hover` | Hover state for primary coral-orange CTAs |
| **Vibrant Accent** | `#F05537` | `--accent-coral` | Badges, brand sun mark, live indicators |
| **Soft Coral Tint** | `#FFF0EB` | `--tint-coral` | Subtle active chips, status highlights |
| **Notice Banner Background** | `#FFF8E6` | `--banner-notice` | Slim postponement / schedule alert strip |
| **Notice / Warning Ink** | `#7A4F01` | `--ink-warning` | Warning pill text |
| **Success / Free Badge** | `#0F766E` | `--ink-success` | Free / Verified / Signed Up indicators (`#ECFDF5` tint) |
| **Destructive / Cancelled** | `#C93638` | `--ink-danger` | Cancelled status pills, destructive actions (`#FEF2F2` tint) |

### Anti-Patterns (Eliminated)
- **NO** warm cream/beige page backgrounds (`#FAF6F0`, `#FAF7F2`, `#F3EDE4`).
- **NO** nested 1px bordered boxes inside cards or redundant wrapper containers.
- **NO** heavy pill outlines (`border-radius: 9999px` with thick borders) for primary navigation or tab filters.
- **NO** serif display fonts (`Fraunces` removed).

---

## 2. Typography

- **Display / Headings:** `Plus Jakarta Sans` (`--font-display`), weights `600`, `700`, `800`, letter-spacing `-0.02em`.
- **Body / UI:** `Inter` (`--font-sans`), weights `400`, `500`, `600`, `700`.
- **Scale:**
  - **Hero H1:** `clamp(1.75rem, 3vw, 2.5rem)` (`28px–40px`), `font-weight: 800`, `letter-spacing: -0.025em`, `line-height: 1.15`, `#1E0A3C`
  - **Page H1:** `1.75rem–2rem` (`28px–32px`), `font-weight: 800`, `letter-spacing: -0.02em`, `#1E0A3C`
  - **Section H2:** `1.25rem–1.5rem` (`20px–24px`), `font-weight: 700`, `letter-spacing: -0.02em`, `#1E0A3C`
  - **Card Title:** `1rem` (`16px`), `font-weight: 700`, `line-height: 1.35`, `#1E0A3C`, 2-line clamp
  - **Event Date/Time:** `0.8125rem` (`13px`), `font-weight: 600`, `#D1410C` or `#3A3247`
  - **Venue / Metadata:** `0.8125rem` (`13px`), `font-weight: 400`, `#585163`
  - **Muted Caption:** `0.75rem` (`12px`), `font-weight: 500`, `#716B7A`

---

## 3. Elevation, Radii & Shadows

- **Cards (Borderless):**
  - Default: `background: #FFFFFF`, `border: none`, `border-radius: 12px`, `box-shadow: 0px 2px 8px rgba(30, 10, 60, 0.06)`
  - Hover: `box-shadow: 0px 4px 12px rgba(30, 10, 60, 0.08)`, subtle `translateY(-2px)`
- **Elevated Popovers & Menus:**
  - `background: #FFFFFF`, `border-radius: 12px`, `box-shadow: 0 12px 32px rgba(30, 10, 60, 0.12)`, `border: 1px solid #EEEDF2`
- **Radii:**
  - Inputs & Standard Buttons: `8px` (`rounded-lg`)
  - Cards & Panels: `12px` (`rounded-xl`)
  - Map Canvas: `16px` (`rounded-2xl`)
  - Search Split-Pill & Floating Action Circles: `9999px` (`rounded-full`)

---

## 4. Core Component Specs

### 4.1 Slim Postponement Banner
- Full-width, single-line slim notice (`#FFF8E6` background, `#1E0A3C` text, no rounded outer borders, `border-bottom: 1px solid #F3E5B8`).
- Inline underline link to view affected events + compact Dismiss (`X`) icon button.

### 4.2 Unified Global Sticky Header (`64px`)
- `height: 64px`, `background: #FFFFFF`, `border-bottom: 1px solid #EEEDF2`, `position: sticky; top: 0; z-index: 40`.
- Left: Sunroom wordmark.
- Center-Left: Integrated split-pill search bar (`Search events & resources` | `Tampa Bay · 6 Counties` + circular `#D1410C` search button).
- Center-Right: Clean text nav links (`Discover`, `My Stuff`, `Map`, `Social`, `Sources`, `Metrics`) with `2px` active bottom-border indicator (`#D1410C`).
- Right: Compact icon buttons for `Aa / EN` (Accessibility & Language), `Notifications` (with unread dot), and `Account` (avatar/profile).

### 4.3 Horizontal Underline Tabs
- Borderless text tabs with `border-bottom: 2px solid transparent`.
- Active tab: `color: #1E0A3C` (or `#D1410C`), `font-weight: 600`, `border-bottom: 2px solid #D1410C`.
- Container has `border-bottom: 1px solid #EEEDF2`.

### 4.4 2:1 Image-First Event Cards
- Aspect `2:1` image container at top (`aspect-[2/1]`, `rounded-t-xl` or `rounded-xl overflow-hidden`).
- Floating circular **Star** & **Bookmark** buttons (`36px x 36px`, white surface with soft shadow) anchored on the **bottom-right corner** of the image.
- Below image:
  - Bold 2-line title (`#1E0A3C`)
  - Bold date/time (`#D1410C` or `#3A3247`)
  - Muted venue + county (`#585163`)
  - Free / Price text (`#3A3247` / `#0F766E`)

### 4.5 Form Inputs & Buttons
- Inputs: `height: 44px`, `border: 1px solid #D2D0D7`, `border-radius: 8px`, `background: #FFFFFF`, focus ring `2px solid #D1410C` (`#1E0A3C` fallback).
- Primary CTA: `background: #D1410C`, `color: #FFFFFF`, `border-radius: 8px`, `font-weight: 600`.
- Secondary CTA: `background: #FFFFFF`, `border: 1px solid #D2D0D7`, `color: #1E0A3C`, `border-radius: 8px`, `font-weight: 600`.
- Ghost CTA: `background: transparent`, `color: #585163`, hover `background: #F8F7FA`.

---

## 5. Accessibility & Motion Rules
- Maintain >= 4.5:1 text contrast in standard mode and support `html[data-contrast="high"]`, `html[data-text-scale="large"|"xl"]`, and `html[data-spacing="dyslexia"]`.
- Visible `:focus-visible` outline (`2px solid #D1410C`, `outline-offset: 2px`) on all interactive controls.
- Respect `prefers-reduced-motion: reduce`.
- All clickable controls use `cursor-pointer` and >= 36px–44px hit targets.
