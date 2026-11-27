# Sunroom — Planning & Rationale (Pasco & Hillsborough County, FL)

> FBLA 2026–2027 Website Design Rubric: *Planning, Development, and Implementation — clearly explains process including rationale with evidence (20 points).*

## 1. Community Discovery Survey Summary (n = 18 Local Respondents)
We surveyed 18 residents across Lutz, Wesley Chapel, New Port Richey, and Tampa regarding how they currently find local programs, volunteer opportunities, church outreach, and senior activities:

| Survey Finding | % of Respondents | How Sunroom Solves It |
| :--- | :---: | :--- |
| Frustrated by scattered Facebook groups, PDF flyers, and separate county calendars | **83%** | Centralizes library iCal feeds, Ticketmaster listings, and 30+ hand-curated church/senior/help-group events into one masonry board. |
| Want quick visibility into **cost, time, and accessibility** before clicking | **78%** | Bottom sticker pills display Date, Time, and Price (`Free` vs `$`) immediately; modal lists accessibility tags (sensory-friendly, ASL, wheelchair). |
| Hesitant to share RSVP plans publicly on social media | **72%** | Every Star, Bookmark, and Signup defaults to **Private**, with optional opt-in to **Friends** or a specific **Group Board**. |
| Missed a community event due to sudden time/weather changes | **61%** | Priority top **Status Alert Banner** flags cancelled/postponed/time-changed events, tracking dismissals per `status_updated_at` version. |

---

## 2. Three Primary User Personas

### Persona 1: Maya Patel (17, High School Junior in Lutz / Land O' Lakes)
- **Goals:** Needs 25 Bright Futures volunteer hours before spring; wants weekend arts/music hangouts with her two best friends.
- **Frustrations:** Feeds only show expensive downtown concerts or 21+ nightlife.
- **Sunroom Fit:** Onboarding tags `volunteering`, `arts`, `music`, `student` boost *Feeding Tampa Bay*, *Metropolitan Ministries East/West Pasco*, and *Richey Suncoast Theatre* to Size `L` pins and let her share a weekend group board with friends.

### Persona 2: Eleanor Vance (68, Retired Teacher in New Port Richey)
- **Goals:** Looking for daytime socializing, gentle fitness, and book clubs near Elfers/Hudson; prefers high-contrast large serif text without tiny pastel links.
- **Frustrations:** Most event sites use low-contrast gray text and endless scrolling lists.
- **Sunroom Fit:** Uses `#2A1512` Dark Ink on `#F6FFEA`/`#FFDE96` (>12:1 WCAG AAA contrast), inclusive `"seniors (60+)"` personalization tags, and surfaces *Elfers Senior Center*, *CARES Hudson*, and *Pasco Libraries* daytime meetups.

### Persona 3: Marcus Brooks (36, Working Parent in Tampa)
- **Goals:** Wants free weekend learning and **sensory-friendly** outings for his 8-year-old son across Hillsborough & Pasco.
- **Frustrations:** Hard to tell if museums or theaters have quiet hours or sensory rooms without digging through five subpages.
- **Sunroom Fit:** Onboarding `"accessibility needs"` filter + map presets (`Today`, `Next 7 days`) surface *Glazer Children's Museum Sunshine Sundays*, *Florida Aquarium Day of Discovery*, and *Idlewild/Grace Family* community nights.

---

## 3. Design & Accessibility Rationale
- **Color Contrast Engineering:** While `#FA855A` (Coral Glow) and `#62C4DA` (Sky Blue) create a warm Florida Sunroom feel, both measure `< 2.6:1` as text against cream. Therefore, **Dark Ink `#2A1512`** is enforced on every readable surface (`15.8:1` on Honeydew `#F6FFEA`, `12.4:1` on Soft Peach `#FFDE96`, `8.9:1` on Sky Blue `#62C4DA`, `7.4:1` on Coral Glow `#FA855A`), and **Tomato Jam `#C93638`** carries `#FFFFFF` / `#F6FFEA` (`5.1:1` WCAG AA) for primary actions.
- **Nightly Sync + Offline Snapshot:** Rather than firing client-side API requests on every page load (which risks rate limits and conference Wi-Fi failures), a scheduled nightly cron (`/api/cron/sync-events`) writes into Supabase Postgres and mirrors a static pre-geocoded snapshot (`src/data/events.snapshot.json`).
