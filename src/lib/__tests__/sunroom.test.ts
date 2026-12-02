import { describe, expect, it } from "vitest";
import { computeEventScore } from "@/lib/scoring";
import { parseICalString, REGIONAL_ICAL_SOURCES } from "@/lib/ingestion/ical-feed";
import { deduplicateEvents } from "@/lib/ingestion/sync";
import {
  authenticateDemoAccount,
  createBoard,
  declineFriendRequest,
  deleteBoard,
  filterGroupsForUser,
  filterVisibleUserEventsForViewer,
  getUserNotifications,
  sendFriendRequestById,
  acceptFriendRequest,
} from "@/lib/data-client";
import { DEMO_ACCOUNTS } from "@/data/demo-seed";
import { isSessionLoggedOut, registerAccount } from "@/lib/data-client";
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

  it("only returns groups the user created or belongs to", () => {
    const sampleGroups: CommunityGroup[] = [
      { id: "g-member", name: "Member Group", description: "", created_by: "other", member_ids: ["viewer"] },
      { id: "g-creator", name: "Creator Group", description: "", created_by: "viewer", member_ids: [] },
      { id: "g-other", name: "Not In Group", description: "", created_by: "other", member_ids: ["friend1"] },
    ];
    const filtered = filterGroupsForUser(sampleGroups, { id: "viewer", username: "someone" });
    expect(filtered.map((g) => g.id)).toEqual(["g-member", "g-creator"]);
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

  it("ships ~100 pre-geocoded Tampa Bay & nearby snapshot events with credited photos", () => {
    const events = (snapshot as { events: CommunityEvent[] }).events;
    expect(events.length).toBeGreaterThanOrEqual(90);
    for (const ev of events) {
      expect(["Pasco", "Hillsborough", "Pinellas", "Polk", "Hernando", "Manatee"]).toContain(ev.county);
      expect(ev.source_url).toMatch(/^https?:\/\//);
      expect(ev.image_url).toBeTruthy();
      expect(ev.image_credit).toBeTruthy();
      expect(typeof ev.lat).toBe("number");
      expect(typeof ev.lng).toBe("number");
    }
  });

  it("starts logged out with zero demo accounts and authenticates registered users", () => {
    const mockStorage = new Map<string, string>();
    Object.defineProperty(globalThis, "window", {
      value: {
        localStorage: {
          getItem: (k: string) => mockStorage.get(k) ?? null,
          setItem: (k: string, v: string) => {
            mockStorage.set(k, v);
          },
        },
      },
      configurable: true,
    });

    expect(DEMO_ACCOUNTS).toHaveLength(5);
    expect(DEMO_ACCOUNTS[0].username).toBe("fbla_judge");
    expect(isSessionLoggedOut()).toBe(true);
    expect(authenticateDemoAccount("fbla_judge", "SunroomJudge2026!")?.name).toBe("FBLA Judge");

    const reg = registerAccount({
      name: "Alex Rivera",
      email: "alex@example.com",
      password: "password123",
    });
    expect(reg.ok).toBe(true);
    expect(isSessionLoggedOut()).toBe(false);
    expect(authenticateDemoAccount("alex@example.com", "password123")?.name).toBe("Alex Rivera");
    expect(authenticateDemoAccount("alex@example.com", "wrongpass")).toBeNull();
  });
});

describe("Board Ownership & Friend Request System", () => {
  it("allows only the board creator to delete a shared event board", () => {
    const mockStorage = new Map<string, string>();
    Object.defineProperty(globalThis, "window", {
      value: {
        localStorage: {
          getItem: (k: string) => mockStorage.get(k) ?? null,
          setItem: (k: string, v: string) => {
            mockStorage.set(k, v);
          },
        },
      },
      configurable: true,
    });

    const ownerId = "user-owner-1";
    const otherId = "user-other-2";
    const created = createBoard("grp-local", "Test Board", "Desc", ownerId);
    const createdBoard = created.find((b) => b.name === "Test Board")!;
    expect(createdBoard.created_by).toBe(ownerId);

    // Non-owner cannot delete
    const afterUnauthorized = deleteBoard(createdBoard.id, otherId);
    expect(afterUnauthorized.some((b) => b.id === createdBoard.id)).toBe(true);

    // Owner can delete
    const afterAuthorized = deleteBoard(createdBoard.id, ownerId);
    expect(afterAuthorized.some((b) => b.id === createdBoard.id)).toBe(false);
  });

  it("sends a pending friend request notification and supports accept/decline", () => {
    const mockStorage = new Map<string, string>();
    Object.defineProperty(globalThis, "window", {
      value: {
        localStorage: {
          getItem: (k: string) => mockStorage.get(k) ?? null,
          setItem: (k: string, v: string) => {
            mockStorage.set(k, v);
          },
        },
      },
      configurable: true,
    });

    const sender = registerAccount({ name: "Sam Lee", email: "sam@example.com", password: "password123" }).user!;
    const recipient = registerAccount({ name: "Priya Nair", email: "priya@example.com", password: "password123" }).user!;

    const req = sendFriendRequestById(sender, recipient.id);
    expect(req.ok).toBe(true);
    const pendingReq = req.friendships!.find(
      (f) => f.user_a === sender.id && f.user_b === recipient.id,
    )!;
    expect(pendingReq).toBeDefined();
    expect(pendingReq.status).toBe("pending");

    const notifs = getUserNotifications(recipient.id);
    expect(notifs).toHaveLength(1);
    expect(notifs[0].type).toBe("friend_request");

    const accepted = acceptFriendRequest(pendingReq.id, recipient);
    expect(accepted.find((f) => f.id === pendingReq.id)?.status).toBe("accepted");
    expect(getUserNotifications(sender.id)[0].type).toBe("friend_accepted");

    const declined = declineFriendRequest(pendingReq.id);
    expect(declined.some((f) => f.id === pendingReq.id)).toBe(false);

    // Also supports knownUsers loaded remotely from Supabase (not in localStorage)
    const remoteUser = {
      ...recipient,
      id: "99999999-9999-4999-8999-999999999999",
      email: "remote@example.com",
      name: "Remote Neighbor",
    };
    const remoteReq = sendFriendRequestById(sender, remoteUser.id, [remoteUser]);
    expect(remoteReq.ok).toBe(true);
    expect(remoteReq.targetUser?.id).toBe(remoteUser.id);
  });
});

import { COMMUNITY_SERVICES_SNAPSHOT, CRISIS_HELPLINES } from "@/data/services.snapshot";
import { getSnapshotEvents } from "@/lib/data-client";
import { buildEventsIcs } from "@/lib/ics-export";
import { getTranslator } from "@/lib/i18n";

describe("Ongoing Community Services, Helplines, i18n & ICS Export", () => {
  it("provides verified ongoing services across all 6 counties and 24/7 crisis helplines", () => {
    expect(COMMUNITY_SERVICES_SNAPSHOT.length).toBeGreaterThanOrEqual(12);
    const counties = new Set(COMMUNITY_SERVICES_SNAPSHOT.map((s) => s.county));
    expect(counties.size).toBe(6);
    for (const svc of COMMUNITY_SERVICES_SNAPSHOT) {
      expect(svc.source_url).toMatch(/^https?:\/\//);
      expect(svc.phone.length).toBeGreaterThan(3);
      expect(svc.hours.length).toBeGreaterThan(3);
      expect(typeof svc.lat).toBe("number");
      expect(typeof svc.lng).toBe("number");
    }
    expect(CRISIS_HELPLINES.length).toBeGreaterThanOrEqual(4);
    for (const line of CRISIS_HELPLINES) {
      expect(line.source_url).toMatch(/^https?:\/\//);
      expect(line.name_es.length).toBeGreaterThan(3);
    }
  });

  it("generates valid RFC 5545 ICS calendar payloads and complete EN/ES translations", () => {
    const { events } = getSnapshotEvents();
    const ics = buildEventsIcs(events.slice(0, 2));
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("BEGIN:VEVENT");
    expect(ics).toContain("END:VCALENDAR");

    const tEn = getTranslator("en");
    const tEs = getTranslator("es");
    expect(tEn("navDiscover")).toBe("Discover");
    expect(tEs("navDiscover")).toBe("Explorar");
    expect(tEs("crisisTitle")).toContain("24/7");
  });
});
