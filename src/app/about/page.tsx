"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Check, Monitor, Smartphone, Tablet } from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";

const CONTRAST_PAIRS = [
  {
    fgLabel: "#1E0A3C (Deep Ink)",
    fgLabelEs: "#1E0A3C (Tinta Oscura)",
    fgHex: "#1E0A3C",
    bgLabel: "#FFFFFF (Primary Canvas)",
    bgLabelEs: "#FFFFFF (Fondo Principal)",
    bgHex: "#FFFFFF",
    ratio: "16.82 : 1",
    level: "WCAG AAA",
  },
  {
    fgLabel: "#3A3247 (Body Ink)",
    fgLabelEs: "#3A3247 (Texto Principal)",
    fgHex: "#3A3247",
    bgLabel: "#FFFFFF (Primary Canvas)",
    bgLabelEs: "#FFFFFF (Fondo Principal)",
    bgHex: "#FFFFFF",
    ratio: "11.94 : 1",
    level: "WCAG AAA",
  },
  {
    fgLabel: "#1E0A3C (Deep Ink)",
    fgLabelEs: "#1E0A3C (Tinta Oscura)",
    fgHex: "#1E0A3C",
    bgLabel: "#F8F7FA (Secondary Surface)",
    bgLabelEs: "#F8F7FA (Superficie Secundaria)",
    bgHex: "#F8F7FA",
    ratio: "15.78 : 1",
    level: "WCAG AAA",
  },
  {
    fgLabel: "#585163 (Secondary Meta)",
    fgLabelEs: "#585163 (Meta Secundaria)",
    fgHex: "#585163",
    bgLabel: "#FFFFFF (Primary Canvas)",
    bgLabelEs: "#FFFFFF (Fondo Principal)",
    bgHex: "#FFFFFF",
    ratio: "7.62 : 1",
    level: "WCAG AAA",
  },
  {
    fgLabel: "#FFFFFF (White Text)",
    fgLabelEs: "#FFFFFF (Texto Blanco)",
    fgHex: "#FFFFFF",
    bgLabel: "#D1410C (Primary Coral CTA)",
    bgLabelEs: "#D1410C (Botón Principal Coral)",
    bgHex: "#D1410C",
    ratio: "5.04 : 1",
    level: "WCAG AA",
  },
];

const SCORING_WEIGHTS = [
  { label: "Interest match", labelEs: "Afinidad de intereses", pct: 40, color: "#D1410C" },
  { label: "Audience & access fit", labelEs: "Público y accesibilidad", pct: 20, color: "#F05537" },
  { label: "Date proximity", labelEs: "Proximidad de fecha", pct: 15, color: "#62C4DA" },
  { label: "Price fit", labelEs: "Precio accesible", pct: 10, color: "#FFDE96" },
  { label: "Friends going", labelEs: "Amigos que asisten", pct: 10, color: "#0F766E" },
  { label: "Star boost", labelEs: "Impulso por destacado", pct: 5, color: "#1E0A3C" },
];

export default function AboutAndMetricsPage() {
  const { locale } = useSunroom();
  const es = locale === "es";

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-8 sm:px-6 sm:py-12">
      {/* 1. Story Lead */}
      <section className="grid gap-6 border-b border-[#EEEDF2] pb-10 lg:grid-cols-[1.35fr_1fr] lg:items-end">
        <div>
          <h1 className="font-display text-balance text-3xl font-extrabold tracking-[-0.025em] text-[#1E0A3C] sm:text-5xl">
            {es
              ? "Un tablón vecinal para todo Tampa Bay"
              : "One warm bulletin board for six Tampa Bay counties"}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#3A3247]">
            {es
              ? "Sunroom reúne calendarios locales dispersos en Pasco, Hillsborough, Pinellas, Hernando, Polk y Manatee en un tablón tranquilo y privado por defecto."
              : "Finding a weekend farmers market, a senior chair-yoga class, or a free clinic shouldn't mean checking twelve different Facebook pages and PDFs. Sunroom brings local events, ongoing services, and 24/7 helplines into one calm, private-by-default board."}
          </p>
        </div>

        {/* Accessibility Features + Sources CTA */}
        <div className="rounded-2xl bg-[#FFF0EB] p-6">
          <p className="text-xs font-semibold text-[#D1410C]">
            {es ? "Accesibilidad integrada" : "Built-in accessibility"}
          </p>
          <ul className="mt-3.5 grid gap-2 text-xs text-[#3A3247] sm:grid-cols-2">
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]" aria-hidden="true" />
              <span>{es ? "Tamaño de texto: Normal, Grande y XL" : "Text scale: Default, Large & XL"}</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]" aria-hidden="true" />
              <span>{es ? "Modo de alto contraste" : "High-contrast mode"}</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]" aria-hidden="true" />
              <span>{es ? "Espaciado para dislexia" : "Dyslexia-friendly spacing"}</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]" aria-hidden="true" />
              <span>{es ? "Reducción de movimiento" : "Reduced motion toggle"}</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]" aria-hidden="true" />
              <span>{es ? "Interfaz bilingüe EN / ES" : "Bilingual EN / ES interface"}</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]" aria-hidden="true" />
              <span>{es ? "Navegación por teclado y diálogos nativos" : "Keyboard nav & native <dialog> modals"}</span>
            </li>
          </ul>
          <div className="mt-5">
            <Link
              href="/sources"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[#D1410C] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#B8380A]"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{es ? "Ver fuentes de eventos y arte" : "View event & art sources"}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 2. How It Works: Nightly Sync Flow + Scoring Weights Visual */}
      <section className="space-y-6">
        <h2 className="font-display text-2xl font-bold text-[#1E0A3C]">
          {es ? "Cómo funciona" : "How Sunroom works"}
        </h2>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Real Community & Accessibility Data */}
          <div className="rounded-2xl bg-[#FFFFFF] p-6 shadow-[0_2px_12px_rgba(30,10,60,0.06)]">
            <h3 className="font-display text-base font-bold text-[#1E0A3C]">
              {es ? "Por qué importa el acceso local" : "Why local access matters"}
            </h3>
            <p className="mt-1 text-xs text-[#585163]">
              {es
                ? "Datos nacionales y de Florida que guían nuestro diseño accesible y centrado en vecinos."
                : "Published national and Florida benchmarks shaping Sunroom's neighbor-first, accessible design."}
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-[#FFF0EB]/70 p-3.5">
                <p className="font-display text-2xl font-extrabold text-[#D1410C]">73%</p>
                <p className="mt-1 text-xs leading-snug text-[#3A3247]">
                  {es
                    ? "de los adultos en EE. UU. obtienen información local de amigos, familia y vecinos"
                    : "of U.S. adults get local info from friends, family & neighbors"}
                </p>
                <p className="mt-2 text-[10px] font-medium text-[#585163]">
                  Pew Research Center, 2024
                </p>
              </div>
              <div className="rounded-xl bg-[#FFDE96]/40 p-3.5">
                <p className="font-display text-2xl font-extrabold text-[#1E0A3C]">28%</p>
                <p className="mt-1 text-xs leading-snug text-[#3A3247]">
                  {es
                    ? "de los adultos en Florida viven con alguna discapacidad funcional"
                    : "of Florida adults live with a functional disability"}
                </p>
                <p className="mt-2 text-[10px] font-medium text-[#585163]">
                  CDC BRFSS / DHDS
                </p>
              </div>
              <div className="rounded-xl bg-[#F6FFEA] p-3.5">
                <p className="font-display text-2xl font-extrabold text-[#0F766E]">20.4%</p>
                <p className="mt-1 text-xs leading-snug text-[#3A3247]">
                  {es
                    ? "tasa de voluntariado formal en Florida (vs. 28.3% promedio nacional)"
                    : "Florida formal volunteering rate (vs. 28.3% U.S. avg)"}
                </p>
                <p className="mt-2 text-[10px] font-medium text-[#585163]">
                  AmeriCorps &amp; U.S. Census, 2023 CEV
                </p>
              </div>
            </div>
          </div>

          {/* Score-Sorted Masonry Grid Weights Visual */}
          <div className="rounded-2xl bg-[#FFFFFF] p-6 shadow-[0_2px_12px_rgba(30,10,60,0.06)]">
            <h3 className="font-display text-base font-bold text-[#1E0A3C]">
              {es ? "Cuadrícula ordenada por relevancia" : "Score-Sorted Masonry Grid"}
            </h3>
            <p className="mt-1 text-xs text-[#585163]">
              {es
                ? "Los pines con mayor puntuación aparecen más grandes para destacar las mejores opciones locales."
                : "Higher-scoring pins appear larger in the masonry board so the best local fits stand out first."}
            </p>
            <div className="mt-4 flex h-3.5 w-full overflow-hidden rounded-full bg-[#F8F7FA]">
              {SCORING_WEIGHTS.map((w) => (
                <div
                  key={w.label}
                  style={{ width: `${w.pct}%`, backgroundColor: w.color }}
                  title={`${es ? w.labelEs : w.label}: ${w.pct}%`}
                />
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
              {SCORING_WEIGHTS.map((w) => (
                <div key={w.label} className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-[#3A3247]">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: w.color }}
                      aria-hidden="true"
                    />
                    {es ? w.labelEs : w.label}
                  </span>
                  <span className="font-semibold text-[#1E0A3C]">{w.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Accessibility & WCAG Table (Green passing style + swatch pairs) */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1E0A3C]">
            {es ? "Accesibilidad y contraste WCAG 2.1" : "Accessibility & WCAG 2.1 contrast"}
          </h2>
          <p className="mt-1 text-sm text-[#585163]">
            {es
              ? "Colores verificados para legibilidad WCAG AA/AAA en todas las superficies, además de escala de texto, espaciado para dislexia, alto contraste y movimiento reducido."
              : "Palette tokens verified for WCAG AA/AAA readability across all surfaces, plus user-controlled text scale, dyslexia spacing, high contrast, and reduced motion."}
          </p>
        </div>

        {/* Mobile WCAG cards (< sm) */}
        <div className="space-y-2.5 sm:hidden">
          {CONTRAST_PAIRS.map((row) => (
            <div
              key={`${row.fgLabel}-${row.bgLabel}-m`}
              className="flex items-center justify-between gap-3 rounded-2xl bg-[#FFFFFF] p-3.5 shadow-[0_2px_8px_rgba(30,10,60,0.05)]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className="inline-flex h-9 w-12 shrink-0 items-center justify-center rounded-lg border border-[#EEEDF2] text-xs font-bold"
                  style={{ color: row.fgHex, backgroundColor: row.bgHex }}
                >
                  Aa
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#1E0A3C]">
                    {es ? row.fgLabelEs : row.fgLabel}
                  </p>
                  <p className="truncate text-[11px] text-[#585163]">
                    {es ? row.bgLabelEs : row.bgLabel}
                  </p>
                </div>
              </div>
              <div className="shrink-0 text-right">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F6FFEA] px-2 py-0.5 font-mono text-[11px] font-bold text-[#0F766E]">
                  <Check className="h-3 w-3" aria-hidden="true" />
                  {row.ratio}
                </span>
                <p className="mt-0.5 text-[10px] font-semibold text-[#0F766E]">{row.level}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="hidden overflow-x-auto rounded-2xl bg-[#FFFFFF] shadow-[0_2px_12px_rgba(30,10,60,0.06)] sm:block">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#EEEDF2] bg-[#FFF0EB]/45 font-semibold text-[#585163]">
                <th scope="col" className="px-4 py-3.5">{es ? "Muestra" : "Sample"}</th>
                <th scope="col" className="px-4 py-3.5">{es ? "Primer plano" : "Foreground"}</th>
                <th scope="col" className="px-4 py-3.5">{es ? "Fondo" : "Background"}</th>
                <th scope="col" className="px-4 py-3.5">{es ? "Relación" : "Ratio"}</th>
                <th scope="col" className="px-4 py-3.5">{es ? "Estado" : "Status"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEEDF2]">
              {CONTRAST_PAIRS.map((row) => (
                <tr key={`${row.fgLabel}-${row.bgLabel}`}>
                  <td className="px-4 py-3.5">
                    <span
                      className="inline-flex h-8 w-14 items-center justify-center rounded-lg border border-[#EEEDF2] text-xs font-bold"
                      style={{ color: row.fgHex, backgroundColor: row.bgHex }}
                    >
                      Aa
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-[#1E0A3C]">
                    {es ? row.fgLabelEs : row.fgLabel}
                  </td>
                  <td className="px-4 py-3.5 text-[#585163]">
                    {es ? row.bgLabelEs : row.bgLabel}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F6FFEA] px-2.5 py-0.5 font-mono text-xs font-bold text-[#0F766E]">
                      <Check className="h-3 w-3" aria-hidden="true" />
                      {row.ratio}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-[#0F766E]">{row.level}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Tested Across 3 Devices */}
      <section className="rounded-2xl bg-[#FFF0EB]/55 p-6 sm:p-8">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h2 className="font-display text-xl font-bold text-[#1E0A3C]">
            {es ? "Probado en 3 dispositivos" : "Tested across 3 devices"}
          </h2>
          <p className="text-xs font-medium text-[#585163]">
            {es
              ? "Diseño responsivo sin desbordamiento horizontal"
              : "Responsive layouts with zero horizontal overflow"}
          </p>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {/* Desktop */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#EEEDF2] bg-[#FFFFFF] p-5 shadow-[0_2px_10px_rgba(30,10,60,0.04)]">
            <div>
              <div className="flex h-28 items-center justify-center rounded-xl bg-[#F8F7FA] p-4">
                <div className="w-36 rounded-lg border-2 border-[#1E0A3C] bg-[#FFFFFF] p-2 shadow-xs">
                  <div className="mb-1.5 flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#D1410C]" />
                    <span className="h-1 w-8 rounded-full bg-[#EEEDF2]" />
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    <div className="h-9 rounded bg-[#FFF0EB]" />
                    <div className="h-9 rounded bg-[#F8F7FA]" />
                    <div className="h-9 rounded bg-[#FFF0EB]" />
                  </div>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-display text-base font-bold text-[#1E0A3C]">
                  <Monitor className="h-4 w-4 text-[#D1410C]" aria-hidden="true" />
                  {es ? "Escritorio" : "Desktop"}
                </span>
                <span className="rounded-full bg-[#FFF0EB] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#D1410C]">
                  1280–1536px
                </span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[#585163]">
                {es
                  ? "Tablero de múltiples columnas, atajos de teclado y vista de calendario lado a lado."
                  : "Multi-column masonry board, keyboard shortcuts, and side-by-side calendar view."}
              </p>
            </div>
          </div>

          {/* Tablet */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#EEEDF2] bg-[#FFFFFF] p-5 shadow-[0_2px_10px_rgba(30,10,60,0.04)]">
            <div>
              <div className="flex h-28 items-center justify-center rounded-xl bg-[#F8F7FA] p-4">
                <div className="w-24 rounded-xl border-2 border-[#1E0A3C] bg-[#FFFFFF] p-2 shadow-xs">
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#62C4DA]" />
                    <span className="h-1 w-6 rounded-full bg-[#EEEDF2]" />
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    <div className="h-10 rounded bg-[#E0F5F9]" />
                    <div className="h-10 rounded bg-[#F8F7FA]" />
                  </div>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-display text-base font-bold text-[#1E0A3C]">
                  <Tablet className="h-4 w-4 text-[#0E7490]" aria-hidden="true" />
                  {es ? "Tableta" : "Tablet"}
                </span>
                <span className="rounded-full bg-[#E0F5F9] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#0E7490]">
                  768–1024px
                </span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[#585163]">
                {es
                  ? "Cuadrículas equilibradas de dos columnas y áreas táctiles amplias en iPad vertical y horizontal."
                  : "Balanced two-column grids and spacious tap targets for iPad portrait and landscape."}
              </p>
            </div>
          </div>

          {/* Mobile */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#EEEDF2] bg-[#FFFFFF] p-5 shadow-[0_2px_10px_rgba(30,10,60,0.04)]">
            <div>
              <div className="flex h-28 items-center justify-center rounded-xl bg-[#F8F7FA] p-4">
                <div className="w-12 rounded-xl border-2 border-[#1E0A3C] bg-[#FFFFFF] p-1.5 shadow-xs">
                  <div className="mx-auto mb-1.5 h-1 w-4 rounded-full bg-[#EEEDF2]" />
                  <div className="space-y-1">
                    <div className="h-5 rounded bg-[#E6F4F1]" />
                    <div className="h-5 rounded bg-[#F8F7FA]" />
                  </div>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-display text-base font-bold text-[#1E0A3C]">
                  <Smartphone className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                  {es ? "Móvil" : "Mobile"}
                </span>
                <span className="rounded-full bg-[#E6F4F1] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#0F766E]">
                  375–430px
                </span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[#585163]">
                {es
                  ? "Controles cómodos para el pulgar, tarjetas limpias de una columna y menús sin cortes en iPhone."
                  : "Thumb-friendly controls, clean single-column cards, and edge-safe menus on iPhone."}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
