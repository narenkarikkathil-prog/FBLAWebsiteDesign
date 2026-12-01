export type CategoryKey =
  | "music"
  | "arts"
  | "sports"
  | "food"
  | "volunteering"
  | "seniors"
  | "kids"
  | "learning";

export type EventStatus = "active" | "cancelled" | "postponed" | "time_changed";
export type EventVisibility = "private" | "friends" | "group";
export type SourceType = "ticketmaster" | "ical" | "hand_curated";
export type PinSize = "S" | "M" | "L";
export type CountyRegion = "Pasco" | "Hillsborough" | "Pinellas" | "Polk" | "Hernando" | "Manatee";

export interface CommunityEvent {
  id: string;
  title: string;
  org: string;
  description: string;
  category: CategoryKey[];
  audience_tags: string[];
  access_needs: string[];
  start_time: string;
  end_time?: string;
  price: number;
  price_label: string;
  location: string;
  address: string;
  county: CountyRegion;
  lat: number;
  lng: number;
  image_url?: string | null;
  image_credit?: string | null;
  source_url: string;
  signup_url: string;
  source_type: SourceType;
  status: EventStatus;
  status_note?: string | null;
  status_updated_at: string;
}

export interface UserProfile {
  id: string;
  name: string;
  username?: string;
  email?: string;
  role?: "user" | "admin";
  bio?: string;
  avatar_color: string;
  avatar_preset?: string;
  avatar_url?: string;
  age_range: string;
  interests: CategoryKey[];
  hobbies: string[];
  audience_tags: string[];
  access_needs: string[];
  onboarding_completed: boolean;
}

export interface UserEventState {
  user_id: string;
  event_id: string;
  starred: boolean;
  bookmarked: boolean;
  signed_up: boolean;
  visibility: EventVisibility;
  group_id?: string | null;
  updated_at: string;
}

export interface Friendship {
  id: string;
  user_a: string;
  user_b: string;
  status: "pending" | "accepted";
}

export interface CommunityGroup {
  id: string;
  name: string;
  description: string;
  created_by: string;
  member_ids: string[];
}

export interface EventBoard {
  id: string;
  group_id: string;
  name: string;
  description: string;
  created_by?: string;
  items: { event_id: string; added_by: string; note?: string; created_at: string }[];
}

export interface DirectMessage {
  id: string;
  from_user: string;
  to_user: string;
  text: string;
  shared_event_id?: string | null;
  created_at: string;
}

export interface DismissedAlert {
  user_id: string;
  event_id: string;
  status_version: string;
}

export interface UserNotification {
  id: string;
  recipient_user_id: string;
  sender_user_id: string;
  sender_name: string;
  sender_email?: string;
  type: "friend_request" | "friend_accepted" | "group_invite" | "direct_message";
  message: string;
  related_id?: string;
  read: boolean;
  dismissed?: boolean;
  created_at: string;
}

export interface AnalyticsSnapshot {
  pinClicks: number;
  pinFlips: number;
  signupClicks: number;
  signupConfirmations: number;
  savesCount: number;
  pageViews: number;
  firstInteractionMs: number | null;
  engagedSessions: number;
  totalSessions: number;
}

export type ServiceCategory =
  | "food_assistance"
  | "healthcare"
  | "housing_shelter"
  | "senior_care"
  | "legal_aid"
  | "mental_health"
  | "youth_family"
  | "emergency";

export interface CommunityService {
  id: string;
  name: string;
  org: string;
  service_category: ServiceCategory;
  description: string;
  eligibility: string;
  hours: string;
  phone: string;
  address: string;
  county: CountyRegion;
  lat: number;
  lng: number;
  access_needs: string[];
  languages: string[];
  source_url: string;
  last_verified: string;
  status: "verified" | "pending_review";
}

export interface CrisisHelpline {
  id: string;
  name: string;
  name_es: string;
  number: string;
  text_code?: string;
  availability: string;
  description: string;
  description_es: string;
  source_url: string;
}

export interface ResourceSubmission {
  id: string;
  kind: "service" | "event";
  title: string;
  org: string;
  county: CountyRegion;
  address: string;
  hours_or_date: string;
  phone_or_url: string;
  description: string;
  eligibility: string;
  access_needs: string[];
  submitted_by: string;
  status: "pending_review" | "verified";
  created_at: string;
}

export type LocaleCode = "en" | "es";
export type TextScaleOption = "default" | "large" | "xl";
