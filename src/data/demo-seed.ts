import type {
  CommunityGroup,
  DirectMessage,
  EventBoard,
  Friendship,
  UserEventState,
  UserProfile,
} from "@/types/sunroom";

export interface DemoAccountCredential {
  user: UserProfile;
  username: string;
  password: string;
  personaLabel: string;
}

export const DEMO_ACCOUNTS: DemoAccountCredential[] = [
  {
    username: "maya_patel",
    password: "sunroom2027",
    personaLabel: "Teenager Looking to Socialize (17, Lutz)",
    user: {
      id: "11111111-1111-4111-8111-111111111101",
      name: "Maya Patel",
      username: "maya_patel",
      email: "maya@sunroom.local",
      bio: "High school junior in Lutz looking to meet peers, earn service hours, and catch weekend arts & music.",
      avatar_color: "#FA855A",
      age_range: "under_18",
      interests: ["volunteering", "arts", "music", "learning"],
      hobbies: ["Photography", "Robotics & Coding", "Reading Circles"],
      audience_tags: ["student", "volunteer"],
      access_needs: [],
      onboarding_completed: true,
    },
  },
  {
    username: "eleanor_vance",
    password: "sunroom2027",
    personaLabel: "Older Adult / Senior (68, New Port Richey)",
    user: {
      id: "11111111-1111-4111-8111-111111111102",
      name: "Eleanor Vance",
      username: "eleanor_vance",
      email: "eleanor@sunroom.local",
      bio: "Retired teacher in New Port Richey seeking daytime social clubs, watercolor circles, and accessible venues.",
      avatar_color: "#62C4DA",
      age_range: "seniors_60_plus",
      interests: ["seniors", "arts", "learning", "food"],
      hobbies: ["Watercolor", "Gardening", "Reading Circles"],
      audience_tags: ["seniors_60_plus"],
      access_needs: ["wheelchair", "large_print"],
      onboarding_completed: true,
    },
  },
  {
    username: "jordan_reyes",
    password: "sunroom2027",
    personaLabel: "New to Tampa (26, Tampa Heights)",
    user: {
      id: "11111111-1111-4111-8111-111111111103",
      name: "Jordan Reyes",
      username: "jordan_reyes",
      email: "jordan@sunroom.local",
      bio: "26-year-old who just moved to Tampa Bay—looking for pickup sports, live music, fresh markets, and new friends.",
      avatar_color: "#C93638",
      age_range: "26_44",
      interests: ["sports", "music", "food", "volunteering"],
      hobbies: ["Kayaking", "Pickleball", "Cooking"],
      audience_tags: ["new_resident", "young_adult"],
      access_needs: ["free_transit"],
      onboarding_completed: true,
    },
  },
];

export const DEMO_USERS: UserProfile[] = DEMO_ACCOUNTS.map((a) => a.user);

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
  {
    id: "fr-3",
    user_a: DEMO_USERS[1].id,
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
    event_id: "cur-wesley-chapel-pickleball",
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
    name: "Pasco & Tampa Weekend Crew",
    description: "Neighbors sharing free markets, volunteer shifts, pickup sports, and live music across Pasco & Hillsborough.",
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
    created_by: DEMO_USERS[0].id,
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
        event_id: "cur-ybor-saturday-market",
        added_by: DEMO_USERS[2].id,
        note: "Great spot to meet people new to Tampa.",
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
    text: "Hey! Just moved to Tampa Heights—want to check out Sims Park Market or Ybor Saturday Market this weekend?",
    shared_event_id: "cur-sims-park-concert",
    created_at: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
  },
];
