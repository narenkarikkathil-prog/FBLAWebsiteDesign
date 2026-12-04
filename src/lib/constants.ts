import type { CategoryKey, LocaleCode } from "@/types/sunroom";

export interface CategoryMeta {
  key: CategoryKey;
  label: string;
  labelEs: string;
  blobColor: string;
  cardFill: "peach" | "sky";
  description: string;
  descriptionEs: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    key: "music",
    label: "Music",
    labelEs: "Música",
    blobColor: "#FA855A",
    cardFill: "peach",
    description: "Outdoor concerts, choir nights, jazz jams & open mics",
    descriptionEs: "Conciertos al aire libre, coros, jazz y micrófono abierto",
  },
  {
    key: "arts",
    label: "Arts",
    labelEs: "Artes",
    blobColor: "#62C4DA",
    cardFill: "sky",
    description: "Community theater, gallery walks, crafts & studio classes",
    descriptionEs: "Teatro comunitario, galerías, manualidades y talleres",
  },
  {
    key: "sports",
    label: "Sports",
    labelEs: "Deportes",
    blobColor: "#FFDE96",
    cardFill: "peach",
    description: "Rec leagues, pickleball, morning walks & regional games",
    descriptionEs: "Ligas recreativas, pickleball, caminatas y juegos locales",
  },
  {
    key: "food",
    label: "Food",
    labelEs: "Comida",
    blobColor: "#C93638",
    cardFill: "sky",
    description: "Farmers markets, community pantries & neighborhood dinners",
    descriptionEs: "Mercados agrícolas, despensas comunitarias y cenas vecinales",
  },
  {
    key: "volunteering",
    label: "Volunteering",
    labelEs: "Voluntariado",
    blobColor: "#FA855A",
    cardFill: "peach",
    description: "Food sorting, park cleanups, church outreach & mentoring",
    descriptionEs: "Clasificación de alimentos, limpieza de parques y mentoría",
  },
  {
    key: "seniors",
    label: "Seniors (60+)",
    labelEs: "Adultos Mayores (60+)",
    blobColor: "#FFDE96",
    cardFill: "sky",
    description: "Daytime socials, congregate dining, cards, tech & wellness",
    descriptionEs: "Reuniones diurnas, almuerzos, cartas, tecnología y bienestar",
  },
  {
    key: "kids",
    label: "Kids",
    labelEs: "Niños",
    blobColor: "#62C4DA",
    cardFill: "peach",
    description: "Library storytimes, sensory mornings & family fun nights",
    descriptionEs: "Cuentos en biblioteca, mañanas sensoriales y noches en familia",
  },
  {
    key: "learning",
    label: "Learning",
    labelEs: "Aprendizaje",
    blobColor: "#C93638",
    cardFill: "sky",
    description: "Support groups, STEM clubs, workshops & peer circles",
    descriptionEs: "Grupos de apoyo, clubes STEM, talleres y círculos de pares",
  },
];

export const AGE_RANGES = [
  { value: "under_18", label: "Under 18", labelEs: "Menor de 18" },
  { value: "18_25", label: "18–25", labelEs: "18–25" },
  { value: "26_44", label: "26–44", labelEs: "26–44" },
  { value: "45_59", label: "45–59", labelEs: "45–59" },
  { value: "seniors_60_plus", label: "Seniors (60+)", labelEs: "Adultos Mayores (60+)" },
  { value: "prefer_not_to_say", label: "Prefer not to say", labelEs: "Prefiero no decir" },
] as const;

export const AUDIENCE_CHIPS = [
  { value: "student", label: "Student", labelEs: "Estudiante" },
  { value: "parent", label: "Parent / Caregiver", labelEs: "Padre / Cuidador" },
  { value: "seniors_60_plus", label: "Seniors (60+)", labelEs: "Adultos Mayores (60+)" },
  { value: "volunteer", label: "Volunteer", labelEs: "Voluntario" },
  { value: "new_resident", label: "New to Tampa Bay", labelEs: "Nuevo en Tampa Bay" },
  { value: "young_adult", label: "Young Adult", labelEs: "Adulto Joven" },
  { value: "prefer_not_to_say", label: "Prefer not to say", labelEs: "Prefiero no decir" },
] as const;

export const ACCESS_NEEDS_CHIPS = [
  { value: "wheelchair", label: "Wheelchair accessible", labelEs: "Accesible en silla de ruedas" },
  { value: "sensory_friendly", label: "Sensory-friendly", labelEs: "Sensorialmente amigable" },
  { value: "asl_captions", label: "ASL / Captions", labelEs: "ASL / Subtítulos" },
  { value: "large_print", label: "Large print / Low-vision support", labelEs: "Letra grande / Baja visión" },
  { value: "free_transit", label: "Near transit / Easy parking", labelEs: "Cerca de transporte / Estacionamiento" },
  { value: "prefer_not_to_say", label: "Prefer not to say", labelEs: "Prefiero no decir" },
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

export function getCategoryLabel(key: CategoryKey, locale: LocaleCode = "en"): string {
  const found = CATEGORIES.find((c) => c.key === key);
  if (!found) return key;
  return locale === "es" ? found.labelEs : found.label;
}
