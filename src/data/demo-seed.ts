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

export const GUEST_PROFILE: UserProfile = {
  id: "guest",
  name: "Neighbor",
  username: "guest",
  email: "",
  bio: "",
  avatar_color: "#FFDE96",
  age_range: "prefer_not_to_say",
  interests: ["food", "learning", "volunteering"],
  hobbies: [],
  audience_tags: [],
  access_needs: [],
  onboarding_completed: false,
};

export const ADMIN_ACCOUNT: DemoAccountCredential = {
  username: "sunroom_admin",
  password: "SunroomAdmin2026!",
  personaLabel: "Community Moderator",
  user: {
    id: "admin-sunroom-mod",
    name: "Sunroom Moderator",
    username: "sunroom_admin",
    email: "naren.karikkathil@gmail.com",
    role: "admin",
    bio: "Official Sunroom resource moderator & community verifier.",
    avatar_color: "#1E0A3C",
    age_range: "prefer_not_to_say",
    interests: ["volunteering", "learning", "seniors"],
    hobbies: [],
    audience_tags: ["prefer_not_to_say"],
    access_needs: ["prefer_not_to_say"],
    onboarding_completed: true,
  },
};

export const DEMO_ACCOUNTS: DemoAccountCredential[] = [];
export const DEMO_USERS: UserProfile[] = [];
export const DEMO_FRIENDSHIPS: Friendship[] = [];
export const DEMO_USER_EVENTS: UserEventState[] = [];
export const DEMO_GROUPS: CommunityGroup[] = [];
export const DEMO_BOARDS: EventBoard[] = [];
export const DEMO_MESSAGES: DirectMessage[] = [];
