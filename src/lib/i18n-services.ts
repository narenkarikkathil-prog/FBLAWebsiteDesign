import type { CommunityService, LocaleCode } from "@/types/sunroom";

export interface ServiceSpanishText {
  name: string;
  description: string;
  eligibility: string;
  hours: string;
}

export const SERVICE_TRANSLATIONS_ES: Record<string, ServiceSpanishText> = {
  "svc-feeding-tampa-bay": {
    name: "Feeding Tampa Bay — Despensa de Alimentos Causeway Center",
    description:
      "Alimentos frescos sin cita o desde el auto, productos básicos de despensa y orientación para beneficios SNAP en Hillsborough y condados vecinos.",
    eligibility:
      "Abierto a todos los hogares con inseguridad alimentaria; no se requiere identificación para cajas de alimentos de emergencia.",
    hours: "Mar–Sáb · 9:00 AM – 4:00 PM",
  },
  "svc-metro-ministries-pasco": {
    name: "Metropolitan Ministries — Centro de Apoyo Familiar de Pasco",
    description:
      "Cajas de alimentos de emergencia, solicitud de ayuda para servicios públicos, gestión de casos y referencias a refugios familiares en el oeste de Pasco.",
    eligibility:
      "Residentes del condado de Pasco; admisión presencial sin cita o evaluación telefónica para ayuda de vivienda y servicios.",
    hours: "Lun–Vie · 8:30 AM – 4:30 PM",
  },
  "svc-tampa-family-health": {
    name: "Tampa Family Health Centers — Atención Médica y Dental a Escala Variable",
    description:
      "Atención primaria, pediatría, salud conductual y servicios dentales con tarifa ajustable según ingresos, con o sin seguro médico.",
    eligibility:
      "Se aceptan pacientes sin seguro, con Medicaid, Medicare y tarifa ajustable según ingresos.",
    hours: "Lun–Vie · 7:30 AM – 5:30 PM",
  },
  "svc-bay-area-legal": {
    name: "Bay Area Legal Services — Ayuda Legal Civil Gratuita",
    description:
      "Representación legal civil gratuita y clínicas de defensa ante desalojos, seguridad familiar, beneficios para veteranos y derechos de adultos mayores.",
    eligibility:
      "Residentes de bajos ingresos, adultos mayores (60+) y veteranos en Hillsborough, Pasco, Pinellas y Manatee.",
    hours: "Lun–Vie · 8:30 AM – 5:00 PM",
  },
  "svc-aging-pasco-pinellas": {
    name: "Area Agency on Aging de Pasco-Pinellas — Línea de Ayuda para Mayores",
    description:
      "Respiro para cuidadores, comidas a domicilio (Meals on Wheels), asesoría de Medicare SHINE y coordinación de transporte para adultos mayores.",
    eligibility:
      "Adultos de 60 años o más y cuidadores familiares en los condados de Pasco y Pinellas.",
    hours: "Lun–Vie · 8:00 AM – 5:00 PM",
  },
  "svc-crisis-center-tampa": {
    name: "Crisis Center of Tampa Bay — Línea de Crisis y Consejería",
    description:
      "Consejería de crisis 24/7, terapia especializada en trauma, apoyo ante agresión sexual y transporte médico de emergencia TransCare.",
    eligibility:
      "Orientación en crisis y salud mental gratuita o ajustada a ingresos para residentes de Tampa Bay.",
    hours: "Línea 24/7 · Clínica Lun–Vie 8:00 AM – 6:00 PM",
  },
  "svc-pasco-human-services": {
    name: "Servicios Humanos del Condado de Pasco — Ayuda de Energía y Alquiler",
    description:
      "Subsidios LIHEAP para facturas de electricidad, estabilización de alquiler de emergencia e inscripción a atención médica para residentes elegibles.",
    eligibility:
      "Hogares del condado de Pasco que cumplan con las pautas federales de ingresos.",
    hours: "Lun–Vie · 8:00 AM – 5:00 PM",
  },
  "svc-chc-pinellas": {
    name: "Evara Health — Clínica de Salud Comunitaria de Pinellas",
    description:
      "Medicina familiar integral, cuidado prenatal, descuentos en farmacia y chequeos pediátricos en vecindarios de Pinellas.",
    eligibility:
      "Abierto a todos; descuento según escala de ingresos y tamaño del hogar.",
    hours: "Lun–Vie · 8:00 AM – 5:00 PM",
  },
  "svc-united-way-suncoast": {
    name: "United Way Suncoast — Estabilidad Financiera y Declaración de Impuestos VITA",
    description:
      "Preparación gratuita de impuestos certificada por el IRS, kits de lectura infantil, mentoría juvenil y asesoría financiera familiar.",
    eligibility:
      "Familias e individuos con ingresos menores a $67,000/año para VITA; programas juveniles y de lectura abiertos.",
    hours: "Lun–Vie · 9:00 AM – 5:00 PM",
  },
  "svc-hernando-daystar": {
    name: "Daystar Life Center — Banco de Alimentos y Ropa de Hernando",
    description:
      "Comestibles semanales, kits de higiene, ropa de trabajo y vales de emergencia para medicamentos en el condado de Hernando.",
    eligibility:
      "Residentes del condado de Hernando; se solicita identificación con foto y comprobante de domicilio después de la primera visita.",
    hours: "Lun–Vie · 9:00 AM – 1:00 PM",
  },
  "svc-polk-lvh": {
    name: "Lighthouse Ministries — Centro Familiar y Alimentario de Lakeland",
    description:
      "Comidas comunitarias calientes, despensa de emergencia, capacitación laboral y admisión a refugio nocturno en el condado de Polk.",
    eligibility:
      "Abierto a residentes del condado de Polk y personas en situación de calle.",
    hours: "Lun–Sáb · 8:00 AM – 4:00 PM",
  },
  "svc-manatee-turning-points": {
    name: "Turning Points — Centro Comunitario Integral de Manatee",
    description:
      "Clínica médica y dental gratuita, duchas calientes, lavandería, recepción de correo y prevención de desalojos bajo un mismo techo.",
    eligibility:
      "Residentes del condado de Manatee en situación de calle o crisis financiera.",
    hours: "Lun–Vie · 8:00 AM – 4:00 PM",
  },
};

export function getTranslatedService(
  service: CommunityService,
  locale: LocaleCode,
): { name: string; description: string; eligibility: string; hours: string } {
  if (locale === "es") {
    const esText = SERVICE_TRANSLATIONS_ES[service.id];
    if (esText) return esText;
  }
  return {
    name: service.name,
    description: service.description,
    eligibility: service.eligibility,
    hours: service.hours,
  };
}
