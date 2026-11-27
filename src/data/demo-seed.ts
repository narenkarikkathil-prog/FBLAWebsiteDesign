import type {
  CommunityGroup,
  DirectMessage,
  EventBoard,
  Friendship,
  UserEventState,
  UserProfile,
} from "@/types/sunroom";

export const DEMO_USERS: UserProfile[] = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    name: "Maya Patel",
    email: "maya.patel@pasco-demo.org",
    avatar_color: "#FA855A",
    age_range: "under_18",
    interests: ["volunteering", "arts", "music", "learning"],
    hobbies: ["Photography", "Robotics & Coding", "Reading Circles"],
    audience_tags: ["student", "volunteer"],
    access_needs: [],
    onboarding_completed: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    name: "Eleanor Vance",
    email: "eleanor.vance@npr-demo.org",
    avatar_color: "#62C4DA",
    age_range: "seniors_60_plus",
    interests: ["seniors", "arts", "learning", "food"],
    hobbies: ["Watercolor", "Gardening", "Reading Circles"],
    audience_tags: ["seniors_60_plus"],
    access_needs: ["wheelchair", "large_print"],
    onboarding_completed: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    name: "Marcus Brooks",
    email: "marcus.brooks@tampa-demo.org",
    avatar_color: "#C93638",
    age_range: "26_44",
    interests: ["kids", "sports", "food", "music"],
    hobbies: ["Kayaking", "Cooking", "Pickleball"],
    audience_tags: ["parent", "new_resident"],
    access_needs: ["sensory_friendly", "wheelchair"],
    onboarding_completed: true,
  },
];

export const DEMO_FRIENDSHIPS: Friendship[] = [
  {
    id: "fr-1",
    user_a: DEMO_USERS[0].id,
    user_b: DEMO_USERS[1].id,
    status: "accepted",
  },
  {
    id: "fr-2",
    user_a: DEMO_USERS[0].id,
    user_b: DEMO_USERS[2].id,
    status: "accepted",
  },
];

export const DEMO_USER_EVENTS: UserEventState[] = [
  {
    user_id: DEMO_USERS[0].id,
    event_id: "cur-ftb-tampa-warehouse",
    starred: true,
    bookmarked: false,
    signed_up: true,
    visibility: "friends",
    updated_at: new Date().toISOString(),
  },
  {
    user_id: DEMO_USERS[0].id,
    event_id: "cur-curtis-hixon-sunset-yoga",
    starred: true,
    bookmarked: true,
    signed_up: true,
    visibility: "private",
    updated_at: new Date().toISOString(),
  },
  {
    user_id: DEMO_USERS[1].id,
    event_id: "cur-elfers-senior-social",
    starred: true,
    bookmarked: false,
    signed_up: true,
    visibility: "friends",
    updated_at: new Date().toISOString(),
  },
  {
    user_id: DEMO_USERS[1].id,
    event_id: "cur-st-timothy-picnic",
    starred: false,
    bookmarked: true,
    signed_up: true,
    visibility: "friends",
    updated_at: new Date().toISOString(),
  },
  {
    user_id: DEMO_USERS[2].id,
    event_id: "cur-glazer-sunshine-sunday",
    starred: true,
    bookmarked: true,
    signed_up: true,
    visibility: "friends",
    updated_at: new Date().toISOString(),
  },
  {
    user_id: DEMO_USERS[2].id,
    event_id: "cur-sims-park-concert",
    starred: true,
    bookmarked: false,
    signed_up: false,
    visibility: "friends",
    updated_at: new Date().toISOString(),
  },
];

export const DEMO_GROUPS: CommunityGroup[] = [
  {
    id: "grp-pasco-weekend",
    name: "Pasco & Lutz Weekend Crew",
    description: "Neighbors sharing free markets, volunteer shifts, and live music around Land O' Lakes, Lutz, and New Port Richey.",
    created_by: DEMO_USERS[0].id,
    member_ids: [DEMO_USERS[0].id, DEMO_USERS[1].id, DEMO_USERS[2].id],
  },
];

export const DEMO_BOARDS: EventBoard[] = [
  {
    id: "brd-saturday-picks",
    group_id: "grp-pasco-weekend",
    name: "Saturday Sunshine Picks",
    description: "Free markets, library workshops & riverfront music for this month.",
    items: [
      {
        event_id: "cur-sims-park-concert",
        added_by: DEMO_USERS[0].id,
        note: "Great sunset band at Sims Park!",
        created_at: new Date().toISOString(),
      },
      {
        event_id: "cur-ftb-tampa-warehouse",
        added_by: DEMO_USERS[0].id,
        note: "Earn 3 volunteer hours together.",
        created_at: new Date().toISOString(),
      },
      {
        event_id: "cur-glazer-sunshine-sunday",
        added_by: DEMO_USERS[2].id,
        note: "Sensory-friendly early museum morning.",
        created_at: new Date().toISOString(),
      },
    ],
  },
];

export const DEMO_MESSAGES: DirectMessage[] = [
  {
    id: "msg-1",
    from_user: DEMO_USERS[1].id,
    to_user: DEMO_USERS[0].id,
    text: "Hi Maya! Are your student volunteers still helping at the Land O' Lakes Senior Smartphone Clinic this week?",
    created_at: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
  },
  {
    id: "msg-2",
    from_user: DEMO_USERS[0].id,
    to_user: DEMO_USERS[1].id,
    text: "Yes! Three of us are signed up—sharing the pin right here so you can check the time.",
    shared_event_id: "cur-lol-senior-tech-help",
    created_at: new Date(Date.now() - 1000 * 60 * 75).toISOString(),
  },
  {
    id: "msg-3",
    from_user: DEMO_USERS[2].id,
    to_user: DEMO_USERS[0].id,
    text: "Just saw Curtis Hixon Yoga got postponed—glad the Sunroom banner caught it! Want to hit Sims Park Market instead?",
    shared_event_id: "cur-sims-park-concert",
    created_at: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
  },
];
