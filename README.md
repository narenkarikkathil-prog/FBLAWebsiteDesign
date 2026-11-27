# Sunroom — Pasco & Hillsborough Community Hub (FBLA Website Design 2026–2027)

**Sunroom** is a sunny, accessible, neighborhood-first community pinboard built for the **2026–2027 FBLA Website Design** competition. It brings together local Pasco & Hillsborough County, Florida events—libraries, senior (60+) centers, church outreach, mental health support circles, volunteer shifts, sensory-friendly museum mornings, and regional concerts—into one personalized masonry feed.

---

## Team Members

* **Member 1 (Team Lead):** Naren Karikkathil ([@narenkarikkathil-prog](https://github.com/narenkarikkathil-prog))
* **Member 2:** [Member Name] ([@username](https://github.com/))
* **Member 3:** [Member Name] ([@username](https://github.com/))

---

## Tech Stack & Architecture

- **Framework:** Next.js 16 (App Router) + TypeScript + Tailwind CSS (deployed on Vercel)
- **Database, Auth & Realtime:** Supabase Postgres (`supabase/migrations/001_initial_schema.sql`) + automatic **Offline Demo Snapshot Fallback** (`src/data/events.snapshot.json`) so venue Wi-Fi drops never disrupt the live judge demo.
- **Mapping:** Leaflet + OpenStreetMap + `leaflet.markercluster` (no API key required)
- **Motion:** Framer Motion (Signature Blob-to-Sun onboarding transition + Y-axis 3D Pin Flip modal with `prefers-reduced-motion` crossfade)
- **Design System:**
  - Honeydew `#F6FFEA` canvas · Soft Peach `#FFDE96` & Sky Blue `#62C4DA` pin fills · Coral Glow `#FA855A` accents · Tomato Jam `#C93638` headings · **Dark Ink `#2A1512`** across all readable text (`7.05:1` to `16.81:1` WCAG contrast)
  - Typography: `Fraunces` (headings) + `DM Sans` (body)
  - Custom flat Corporate Memphis SVG illustrations for all 8 categories

---

## Running Locally & Syncing Events

```bash
# 1. Install dependencies
npm install

# 2. Optional: refresh the pre-geocoded offline snapshot (curated + iCal + Ticketmaster)
npm run sync-events -- --dry-run

# 3. Start development server
npm run dev

# 4. Run unit tests, typecheck, and production build
npm test
npx tsc --noEmit
npm run build
```

To connect your own live **Supabase** project and **Ticketmaster API**, copy `.env.example` to `.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `TICKETMASTER_API_KEY`. Nightly sync runs automatically on Vercel via `vercel.json` -> `/api/cron/sync-events`.

---

## Collaboration Guide

See **[COLLABORATION.md](file:///Users/narenk./Documents/FBLAWebsiteDesign/COLLABORATION.md)** for the 3-member Git branching workflow and Antigravity prompts, and **[docs/planning/survey-and-personas.md](file:///Users/narenk./Documents/FBLAWebsiteDesign/docs/planning/survey-and-personas.md)** for planning evidence.
