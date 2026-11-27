# Sunroom — Screen Flows & Wireframes

```text
+-------------------------------------------------------------------+
| [Sunroom Logo]   Feed | My Stuff | Map | Social | Sources | About |
+-------------------------------------------------------------------+
| [!] ALERT BANNER: "Sunset Yoga Postponed to Dec 5"    [Dismiss x] |
+-------------------------------------------------------------------+
| Filter: [All] [Music] [Arts] [Sports] [Food] [Volunteering]       |
|         [Seniors (60+)] [Kids] [Learning]  [Free Only] [Access]   |
+-------------------------------------------------------------------+
|  +--------------------+  +------------------+  +---------------+  |
|  | *  [Pin Title]  [] |  | *  [Pin Title] []|  | * [Title]  [] |  |
|  |                    |  |                  |  |               |  |
|  |  [Photo or Custom  |  |  [Corporate      |  | [Photo / SVG] |  |
|  |   Memphis SVG]     |  |   Memphis SVG]   |  |               |  |
|  |                    |  |                  |  | [Sat] [Free]  |  |
|  | [Fri] [6PM] [Free] |  | [Sun] [10AM] [$5]|  +---------------+  |
|  +--------------------+  +------------------+                     |
|     Size L (score>=.75)     Size M (>=.50)       Size S (<.50)    |
+-------------------------------------------------------------------+
```

## Key Flows
1. **Onboarding & Blob-to-Sun Transition:** Age Range &rarr; Interests &rarr; Hobbies &rarr; Self/Access Tags &rarr; Selected chips morph into abstract colored blobs and flow into the rising Sunroom sun &rarr; Personalized Masonry Feed.
2. **Pin Expand & 3D Flip:** Tap pin &rarr; Native `<dialog>` opens &rarr; Y-axis flip reveals description, address, organizer, accessibility tags, privacy dropdown (`Private` / `Friends` / `Group`), Share to Friend/Board, and external Sign-Up link + self-confirmation prompt.
3. **Discovery Map:** Leaflet + OpenStreetMap clustered markers across Pasco & Hillsborough with Today / 7d / 30d / Custom date filters + Offline county grid fallback.
