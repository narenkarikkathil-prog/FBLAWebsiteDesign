import type { CategoryKey } from "@/types/sunroom";

export interface CategoryMeta {
  key: CategoryKey;
  label: string;
  blobColor: string;
  cardFill: "peach" | "sky";
  description: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    key: "music",
    label: "Music",
    blobColor: "#FA855A",
    cardFill: "peach",
    description: "Outdoor concerts, choir nights, jazz jams & open mics",
  },
  {
    key: "arts",
    label: "Arts",
    blobColor: "#62C4DA",
    cardFill: "sky",
    description: "Community theater, gallery walks, crafts & studio classes",
  },
  {
    key: "sports",
    label: "Sports",
    blobColor: "#FFDE96",
    cardFill: "peach",
    description: "Rec leagues, pickleball, morning walks & regional games",
  },
  {
    key: "food",
    label: "Food",
    blobColor: "#C93638",
    cardFill: "sky",
    description: "Farmers markets, community pantries & neighborhood dinners",
  },
  {
    key: "volunteering",
    label: "Volunteering",
    blobColor: "#FA855A",
    cardFill: "peach",
    description: "Food sorting, park cleanups, church outreach & mentoring",
  },
  {
    key: "seniors",
    label: "Seniors (60+)",
    blobColor: "#FFDE96",
    cardFill: "sky",
    description: "Daytime socials, congregate dining, cards, tech & wellness",
  },
  {
    key: "kids",
    label: "Kids",
    blobColor: "#62C4DA",
    cardFill: "peach",
    description: "Library storytimes, sensory mornings & family fun nights",
  },
  {
    key: "learning",
    label: "Learning",
    blobColor: "#C93638",
    cardFill: "sky",
    description: "Support groups, STEM clubs, workshops & peer circles",
  },
];

export const AGE_RANGES = [
  { value: "under_18", label: "Under 18" },
  { value: "18_25", label: "18–25" },
  { value: "26_44", label: "26–44" },
  { value: "45_59", label: "45–59" },
  { value: "seniors_60_plus", label: "Seniors (60+)" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
] as const;

export const AUDIENCE_CHIPS = [
  { value: "student", label: "Student" },
  { value: "parent", label: "Parent / Caregiver" },
  { value: "seniors_60_plus", label: "Seniors (60+)" },
  { value: "volunteer", label: "Volunteer" },
  { value: "new_resident", label: "New to Tampa Bay" },
  { value: "young_adult", label: "Young Adult" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
] as const;

export const ACCESS_NEEDS_CHIPS = [
  { value: "wheelchair", label: "Wheelchair accessible" },
  { value: "sensory_friendly", label: "Sensory-friendly" },
  { value: "asl_captions", label: "ASL / Captions" },
  { value: "large_print", label: "Large print / Low-vision support" },
  { value: "free_transit", label: "Near transit / Easy parking" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
] as const;

export const HOBBY_SUGGESTIONS = [
  "Gardening",
  "Pickleball",
  "Board Games",
  "Photography",
  "Choir & Singing",
  "Cooking",
  "Reading Circles",
  "Woodworking",
  "Kayaking",
  "Watercolor",
  "Robotics & Coding",
  "Bingo & Trivia",
];

export function getCategoryLabel(key: CategoryKey): string {
  return CATEGORIES.find((c) => c.key === key)?.label ?? key;
}
