import { describe, expect, it } from "vitest";
import { computeEventScore } from "@/lib/scoring";
import { parseICalString, REGIONAL_ICAL_SOURCES } from "@/lib/ingestion/ical-feed";
import { deduplicateEvents } from "@/lib/ingestion/sync";
import { authenticateDemoAccount, filterVisibleUserEventsForViewer } from "@/lib/data-client";
import { DEMO_ACCOUNTS } from "@/data/demo-seed";
import type { CommunityEvent, CommunityGroup, Friendship, UserEventState, UserProfile } from "@/types/sunroom";
import snapshot from "@/data/events.snapshot.json";

function contrastRatio(fg: string, bg: string): number {
  const lum = (hex: string) => {
    const [r, g, b] = hex
      .slice(1)
      .match(/../g)!
      .map((x) => parseInt(x, 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const l1 = lum(fg);
  const l2 = lum(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

describe("Sunroom Design System WCAG Contrast", () => {
  it("enforces WCAG AA/AAA contrast with #2A1512 dark brown ink across all editorial surfaces", () => {
    expect(contrastRatio("#2A1512", "#FAF7F2")).toBeGreaterThan(16);
    expect(contrastRatio("#2A1512", "#FFFFFF")).toBeGreaterThan(17);
    expect(contrastRatio("#2A1512", "#FFDE96")).toBeGreaterThan(13);
    expect(contrastRatio("#2A1512", "#62C4DA")).toBeGreaterThan(8.5);
    expect(contrastRatio("#2A1512", "#FA855A")).toBeGreaterThan(7.0);
    expect(contrastRatio("#FAF7F2", "#C93638")).toBeGreaterThan(4.5);
  });
});

describe("Sunroom Masonry Scoring Engine", () => {
  const baseUser: UserProfile = {
    id: "u1",
    name: "Test Neighbor",
    avatar_color: "#FA855A",
    age_range: "seniors_60_plus",
    interests: ["seniors", "arts"],
    hobbies: ["Watercolor"],
    audience_tags: ["seniors_60_plus"],
    access_needs: ["wheelchair"],
    onboarding_completed: true,
  };

  const baseEvent: CommunityEvent = {
    id: "ev-1",
    title: "Dade City Watercolor Social",
    org: "Wilton Simpson Senior Center",
    description: "Morning watercolor circle.",
    category: ["seniors", "arts"],
    audience_tags: ["seniors_60_plus"],
    access_needs: ["wheelchair"],
    start_time: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    price: 0,
    price_label: "Free",
    location: "Wilton Simpson Senior Center",
    address: "13900 4th St, Dade City, FL",
    county: "Pasco",
    lat: 28.36,
    lng: -82.19,
    source_url: "https://www.pascocountyfl.gov/",
    signup_url: "https://www.pascocountyfl.gov/",
    source_type: "hand_curated",
    status: "active",
    status_updated_at: new Date().toISOString(),
  };

  it("assigns size L when score >= 0.75 and size S when score < 0.50", () => {
    const high = computeEventScore(baseEvent, baseUser, 2, new Set(["seniors"]));
    expect(high.score).toBeGreaterThanOrEqual(0.75);
    expect(high.size).toBe("L");

    const mismatched: CommunityEvent = {
      ...baseEvent,
      id: "ev-2",
      title: "Paid Late Night Rock Concert",
      description: "Loud arena show.",
      category: ["music"],
      audience_tags: ["young_adult"],
      access_needs: [],
      price: 85,
      price_label: "$85",
      start_time: new Date(Date.now() + 40 * 24 * 60 * 60 * 1000).toISOString(),
    };
    const low = computeEventScore(mismatched, baseUser, 0, new Set());
    expect(low.score).toBeLessThan(0.5);
    expect(low.size).toBe("S");
  });
});

describe("Privacy & Visibility Filtering", () => {
  const friendships: Friendship[] = [
    { id: "f1", user_a: "viewer", user_b: "friend1", status: "accepted" },
    { id: "f2", user_a: "viewer", user_b: "pending1", status: "pending" },
  ];
  const groups: CommunityGroup[] = [
    { id: "g1", name: "Pasco Crew", description: "", created_by: "viewer", member_ids: ["viewer", "groupmate"] },
  ];
  const userEvents: UserEventState[] = [
    { user_id: "friend1", event_id: "e-priv", starred: true, bookmarked: false, signed_up: true, visibility: "private", updated_at: "" },
    { user_id: "friend1", event_id: "e-fr", starred: true, bookmarked: false, signed_up: false, visibility: "friends", updated_at: "" },
    { user_id: "pending1", event_id: "e-pend", starred: true, bookmarked: false, signed_up: false, visibility: "friends", updated_at: "" },
    { user_id: "groupmate", event_id: "e-grp", starred: false, bookmarked: true, signed_up: false, visibility: "group", group_id: "g1", updated_at: "" },
  ];

  it("never leaks private saves or pending friend saves", () => {
    const visible = filterVisibleUserEventsForViewer("viewer", userEvents, friendships, groups);
    const ids = visible.map((v) => v.event_id);
    expect(ids).toContain("e-fr");
    expect(ids).toContain("e-grp");
    expect(ids).not.toContain("e-priv");
    expect(ids).not.toContain("e-pend");
  });
});

describe("Ingestion Pipeline & Offline Snapshot", () => {
  it("parses RFC 5545 iCal VEVENT blocks and deduplicates listings", () => {
    const sampleIcs = [
      "BEGIN:VCALENDAR",
      "BEGIN:VEVENT",
      "UID:pasco-test-1",
      "SUMMARY:New River Library Book Club",
      "DTSTART:20261205T140000Z",
      "LOCATION:34043 State Rd 54, Wesley Chapel, FL",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const parsed = parseICalString(sampleIcs, REGIONAL_ICAL_SOURCES[0]);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].title).toBe("New River Library Book Club");
    expect(parsed[0].county).toBe("Pasco");

    const deduped = deduplicateEvents([parsed[0], parsed[0]]);
    expect(deduped).toHaveLength(1);
  });

  it("ships 40-60 pre-geocoded Pasco & Hillsborough snapshot events with 100% unique credited photos", () => {
    const events = (snapshot as { events: CommunityEvent[] }).events;
    expect(events.length).toBeGreaterThanOrEqual(40);
    const seenUrls = new Set<string>();
    for (const ev of events) {
      expect(["Pasco", "Hillsborough"]).toContain(ev.county);
      expect(ev.source_url).toMatch(/^https?:\/\//);
      expect(ev.image_url).toBeTruthy();
      expect(ev.image_credit).toBeTruthy();
      expect(seenUrls.has(ev.image_url!)).toBe(false);
      seenUrls.add(ev.image_url!);
      expect(typeof ev.lat).toBe("number");
      expect(typeof ev.lng).toBe("number");
    }
  });

  it("authenticates all 3 persona accounts and rejects invalid passwords", () => {
    expect(DEMO_ACCOUNTS).toHaveLength(3);
    expect(authenticateDemoAccount("maya_patel", "sunroom2027")?.name).toBe("Maya Patel");
    expect(authenticateDemoAccount("eleanor@sunroom.local", "sunroom2027")?.name).toBe("Eleanor Vance");
    expect(authenticateDemoAccount("jordan_reyes", "sunroom2027")?.name).toBe("Jordan Reyes");
    expect(authenticateDemoAccount("jordan_reyes", "wrongpass")).toBeNull();
  });
});
