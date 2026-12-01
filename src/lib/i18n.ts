import type { LocaleCode, ServiceCategory } from "@/types/sunroom";

export const SERVICE_CATEGORY_META: Record<
  ServiceCategory,
  { en: string; es: string; badgeBg: string }
> = {
  food_assistance: {
    en: "Food & Pantry",
    es: "Alimentos y Despensa",
    badgeBg: "#FFDE96",
  },
  healthcare: {
    en: "Healthcare & Clinics",
    es: "Salud y Clínicas",
    badgeBg: "#62C4DA",
  },
  housing_shelter: {
    en: "Housing & Utilities",
    es: "Vivienda y Servicios",
    badgeBg: "#FFDE96",
  },
  senior_care: {
    en: "Senior Care (60+)",
    es: "Adultos Mayores (60+)",
    badgeBg: "#FFDE96",
  },
  legal_aid: {
    en: "Free Legal Aid",
    es: "Ayuda Legal Gratuita",
    badgeBg: "#62C4DA",
  },
  mental_health: {
    en: "Mental Health",
    es: "Salud Mental",
    badgeBg: "#62C4DA",
  },
  youth_family: {
    en: "Youth & Family",
    es: "Jóvenes y Familias",
    badgeBg: "#FFDE96",
  },
  emergency: {
    en: "Emergency Support",
    es: "Apoyo de Emergencia",
    badgeBg: "#FA855A",
  },
};

const DICT = {
  en: {
    skipToContent: "Skip to main content",
    regionTagline: "Tampa Bay · 6 Counties, FL",
    navDiscover: "Discover",
    navMyStuff: "My Stuff",
    navMap: "Map",
    navSocial: "Social",
    navSources: "Sources",
    navMetrics: "About",
    account: "Account",
    signIn: "Sign In",
    notifications: "Notifications",
    a11yButtonLabel: "Accessibility & Language",
    a11yTitle: "Accessibility & Language",
    languageLabel: "Language",
    textSizeLabel: "Text Size",
    textSizeDefault: "Default",
    textSizeLarge: "Large",
    textSizeXL: "XL",
    highContrastLabel: "High Contrast Mode",
    dyslexiaSpacingLabel: "Dyslexia-Friendly Spacing",
    limitMotionLabel: "Limit Motion",
    resetA11y: "Reset Accessibility Settings",
    heroWelcomePrefix: "Welcome back,",
    heroGuestTitle: "Your neighborhood community hub",
    heroSubtitle: "Events, ongoing local services, and 24/7 support across 6 Tampa Bay counties.",
    tuneInterests: "Tune Interests",
    suggestResource: "Suggest a Resource",
    tabEvents: "Upcoming Events",
    tabServices: "Ongoing Services & Orgs",
    searchPlaceholder: "Search events, organizations, or neighborhoods...",
    serviceSearchPlaceholder: "Search food pantries, clinics, legal aid, senior care...",
    allRegions: "All Regions (6 Counties)",
    freeOnly: "Free Only",
    accessibilityInfo: "Accessibility Info",
    allCategories: "All",
    crisisTitle: "24/7 Crisis & Community Helplines",
    crisisSubtitle: "Free, confidential support — copy a number anytime",
    copyNumber: "Copy",
    copied: "Copied!",
    hoursLabel: "Hours",
    eligibilityLabel: "Eligibility",
    languagesLabel: "Languages",
    verifiedSource: "Verified Source",
    lastVerified: "Verified",
    englishListingNote: "Listing details in English",
    emptyEventsTitle: "No events match your current filters.",
    emptyEventsHint: "Try clearing a category pill, disabling Free Only, or switching back to All Regions.",
    emptyServicesTitle: "No community services match your filters.",
    emptyServicesHint: "Try selecting All Regions or another service category.",
    resetFilters: "Reset Filters",
    printGuide: "Print Resource Guide",
    exportIcs: "Export Calendar (.ics)",
    myStuffTitle: "My Stuff",
    myStuffSubtitle: "Your saved community events, RSVPs, and printable neighborhood guide.",
    pendingVerificationBadge: "Pending Community Verification",
    verifiedBadge: "Verified Listing",
    footerTagline: "Built for the 2026–2027 FBLA Website Design Competitive Event.",
    footerOfflineNote: "Offline-ready snapshot + WCAG 2.1 AA accessible.",
  },
  es: {
    skipToContent: "Ir al contenido principal",
    regionTagline: "Bahía de Tampa · 6 Condados, FL",
    navDiscover: "Explorar",
    navMyStuff: "Mis Guardados",
    navMap: "Mapa",
    navSocial: "Comunidad",
    navSources: "Fuentes",
    navMetrics: "Acerca de",
    account: "Cuenta",
    signIn: "Iniciar Sesión",
    notifications: "Notificaciones",
    a11yButtonLabel: "Accesibilidad e Idioma",
    a11yTitle: "Accesibilidad e Idioma",
    languageLabel: "Idioma",
    textSizeLabel: "Tamaño de Texto",
    textSizeDefault: "Normal",
    textSizeLarge: "Grande",
    textSizeXL: "Extra Grande",
    highContrastLabel: "Modo Alto Contraste",
    dyslexiaSpacingLabel: "Espaciado para Dislexia",
    limitMotionLabel: "Limitar Movimiento",
    resetA11y: "Restablecer Accesibilidad",
    heroWelcomePrefix: "Bienvenido de nuevo,",
    heroGuestTitle: "Tu centro comunitario local",
    heroSubtitle: "Eventos, servicios continuos y líneas de ayuda 24/7 en 6 condados de Tampa Bay.",
    tuneInterests: "Ajustar Intereses",
    suggestResource: "Sugerir un Recurso",
    tabEvents: "Próximos Eventos",
    tabServices: "Servicios y Organizaciones",
    searchPlaceholder: "Buscar eventos, organizaciones o vecindarios...",
    serviceSearchPlaceholder: "Buscar despensas, clínicas, ayuda legal, adultos mayores...",
    allRegions: "Todas las Regiones (6 Condados)",
    freeOnly: "Solo Gratis",
    accessibilityInfo: "Info de Accesibilidad",
    allCategories: "Todo",
    crisisTitle: "Líneas de Crisis y Ayuda 24/7",
    crisisSubtitle: "Apoyo gratuito y confidencial — copia el número aquí",
    copyNumber: "Copiar",
    copied: "¡Copiado!",
    hoursLabel: "Horario",
    eligibilityLabel: "Elegibilidad",
    languagesLabel: "Idiomas",
    verifiedSource: "Fuente Verificada",
    lastVerified: "Verificado",
    englishListingNote: "Texto original del listado en inglés",
    emptyEventsTitle: "Ningún evento coincide con tus filtros.",
    emptyEventsHint: "Prueba quitar una categoría, desactivar Solo Gratis o volver a Todas las Regiones.",
    emptyServicesTitle: "Ningún servicio coincide con tus filtros.",
    emptyServicesHint: "Prueba seleccionar Todas las Regiones u otra categoría.",
    resetFilters: "Restablecer Filtros",
    printGuide: "Imprimir Guía de Recursos",
    exportIcs: "Exportar Calendario (.ics)",
    myStuffTitle: "Mis Guardados",
    myStuffSubtitle: "Tus eventos guardados, inscripciones y guía vecinal imprimible.",
    pendingVerificationBadge: "Pendiente de Verificación Comunitaria",
    verifiedBadge: "Listado Verificado",
    footerTagline: "Diseñado para la competencia FBLA Website Design 2026–2027.",
    footerOfflineNote: "Datos locales sin conexión + Accesibilidad WCAG 2.1 AA.",
  },
} as const;

export type TranslationKey = keyof typeof DICT.en;

export function getTranslator(locale: LocaleCode) {
  return (key: TranslationKey): string => DICT[locale][key] ?? DICT.en[key];
}

const ACCESS_TAG_ES: Record<string, string> = {
  wheelchair: "Accesible en silla de ruedas",
  "wheelchair accessible": "Accesible en silla de ruedas",
  sensory_friendly: "Sensorialmente amigable",
  "sensory-friendly": "Sensorialmente amigable",
  asl_captions: "ASL / Subtítulos",
  "asl / captions": "ASL / Subtítulos",
  large_print: "Letra grande / Baja visión",
  "large print": "Letra grande",
  free_transit: "Cerca de transporte / Estacionamiento fácil",
};

export function translateAccessTag(tag: string, locale: LocaleCode): string {
  if (locale !== "es") return tag;
  const key = tag.trim().toLowerCase();
  return ACCESS_TAG_ES[key] ?? translateCardText(tag, locale);
}

export function translatePriceLabel(priceLabel: string, price: number, locale: LocaleCode): string {
  if (locale !== "es") return priceLabel;
  if (price === 0 || priceLabel.trim().toLowerCase() === "free") return "Gratis";
  return translateCardText(priceLabel, locale);
}

const PHRASE_REPLACEMENTS_ES: [RegExp, string][] = [
  [/\bCommunity Food Pantry\b/gi, "Despensa Comunitaria de Alimentos"],
  [/\bFood Pantry\b/gi, "Despensa de Alimentos"],
  [/\bFood Distribution\b/gi, "Distribución de Alimentos"],
  [/\bSenior Center\b/gi, "Centro de Adultos Mayores"],
  [/\bSocial Bingo & Hot Lunch\b/gi, "Bingo Social y Almuerzo Caliente"],
  [/\bChair Yoga & Afternoon Card Club\b/gi, "Yoga en Silla y Club de Cartas"],
  [/\bAfternoon Bridge & Gardening Chat\b/gi, "Bridge de la Tarde y Charla de Jardinería"],
  [/\bKitchen Prep & Community Meal Service\b/gi, "Preparación de Cocina y Comidas Comunitarias"],
  [/\bTeen Robotics & Python Coding Workshop\b/gi, "Taller Juvenil de Robótica y Python"],
  [/\bTactile Storytime & ASL Signing Hour\b/gi, "Hora de Cuentos Táctiles y Lenguaje de Señas ASL"],
  [/\bHigh School Web & Design Study Jam\b/gi, "Sesión de Diseño Web y Programación Escolar"],
  [/\bWaterfront Sunset Community Yoga\b/gi, "Yoga Comunitario al Atardecer Frente al Agua"],
  [/\bDrop-In Pickleball Social\b/gi, "Pickleball Social Abierto"],
  [/\bPeer Recovery Support Group\b/gi, "Grupo de Apoyo entre Pares"],
  [/\bFarmers Market\b/gi, "Mercado Agrícola"],
  [/\bCommunity Garden\b/gi, "Huerto Comunitario"],
  [/\bCommunity Clinic\b/gi, "Clínica Comunitaria"],
  [/\bFree Legal Aid\b/gi, "Ayuda Legal Gratuita"],
  [/\bLegal Aid\b/gi, "Ayuda Legal"],
  [/\bMental Health\b/gi, "Salud Mental"],
  [/\bSupport Group\b/gi, "Grupo de Apoyo"],
  [/\bVolunteer Shift\b/gi, "Turno de Voluntariado"],
  [/\bVolunteering\b/gi, "Voluntariado"],
  [/\bWorkshop\b/gi, "Taller"],
  [/\bStorytime\b/gi, "Hora de Cuentos"],
  [/\bConcert\b/gi, "Concierto"],
  [/\bFestival\b/gi, "Festival"],
  [/\bCounty\b/gi, "Condado"],
  [/\bOpen Now\b/gi, "Abierto Ahora"],
  [/\bWalk-ins welcome\b/gi, "Se atiende sin cita"],
  [/\bWalk-In\b/gi, "Sin Cita"],
  [/\bAll residents\b/gi, "Todos los residentes"],
  [/\bAdults 60\+\b/gi, "Adultos 60+"],
  [/\bSeniors \(60\+\)\b/gi, "Adultos Mayores (60+)"],
  [/\bSeniors\b/gi, "Adultos Mayores"],
  [/\bFamilies\b/gi, "Familias"],
  [/\bTeens\b/gi, "Jóvenes"],
  [/\bYouth\b/gi, "Juventud"],
  [/\bFree\b/gi, "Gratis"],
  [/\bMon–Fri\b/gi, "Lun–Vie"],
  [/\bMon-Fri\b/gi, "Lun–Vie"],
  [/\bTue & Thu\b/gi, "Mar y Jue"],
  [/\bSaturday\b/gi, "Sábado"],
  [/\bSunday\b/gi, "Domingo"],
  [/\bMonday\b/gi, "Lunes"],
  [/\bTuesday\b/gi, "Martes"],
  [/\bWednesday\b/gi, "Miércoles"],
  [/\bThursday\b/gi, "Jueves"],
  [/\bFriday\b/gi, "Viernes"],
  [/\bEnglish\b/gi, "Inglés"],
  [/\bSpanish\b/gi, "Español"],
];

export function translateCardText(text: string, locale: LocaleCode): string {
  if (locale !== "es" || !text) return text;
  let result = text;
  for (const [pattern, replacement] of PHRASE_REPLACEMENTS_ES) {
    result = result.replace(pattern, replacement);
  }
  return result;
}
