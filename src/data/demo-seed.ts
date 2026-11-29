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

export const DEMO_ACCOUNTS: DemoAccountCredential[] = [];
export const DEMO_USERS: UserProfile[] = [];
export const DEMO_FRIENDSHIPS: Friendship[] = [];
export const DEMO_USER_EVENTS: UserEventState[] = [];
export const DEMO_GROUPS: CommunityGroup[] = [];
export const DEMO_BOARDS: EventBoard[] = [];
export const DEMO_MESSAGES: DirectMessage[] = [];
