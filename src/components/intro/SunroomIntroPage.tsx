"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Building2,
  Compass,
  Languages,
  LogIn,
  MapPin,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";
import { CrisisHelplineStrip } from "@/components/services/CrisisHelplineStrip";
import { TampaBayPulseHero } from "@/components/intro/TampaBayPulseHero";

export function SunroomIntroPage() {
  const shouldReduceMotion = useReducedMotion();
  const [signingInJudge, setSigningInJudge] = React.useState(false);
  const {
    events,
    services,
    locale,
    setGuestBrowsing,
    loginWithCredentials,
    globalCountyFilter,
    setGlobalCountyFilter,
  } = useSunroom();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: shouldReduceMotion
        ? { duration: 0.15 }
        : { staggerChildren: 0.1, delayChildren: 0.05 },
    },
  };

  const itemVariants = {
    hidden: shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: shouldReduceMotion ? { duration: 0.15 } : { type: "spring" as const, stiffness: 220, damping: 24 },
    },
  };

  const features = [
    {
      icon: Compass,
      bg: "#FFF0EB",
      color: "#D1410C",
      title: locale === "es" ? "Eventos y Servicios en Tampa Bay" : "Events & Services in the Greater Tampa Bay Area",
      body:
        locale === "es"
          ? `Explora ${events.length}+ eventos locales y ${services.length}+ organizaciones continuas (despensas, clínicas, ayuda legal y adultos mayores).`
          : `Explore ${events.length}+ local events and ${services.length}+ ongoing community organizations—food pantries, sliding-scale clinics, legal aid, and senior care.`,
    },
    {
      icon: MapPin,
      bg: "#EEF2FF",
      color: "#1E0A3C",
      title: locale === "es" ? "Mapa Interactivo sin Conexión" : "Offline-Ready Neighborhood Map",
      body:
        locale === "es"
          ? "Encuentra recursos cerca de ti en Pasco, Hillsborough, Pinellas, Hernando, Polk y Manatee incluso con Wi-Fi inestable."
          : "Locate events and walk-in services across Pasco, Hillsborough, Pinellas, Hernando, Polk, and Manatee with offline snapshot resilience.",
    },
    {
      icon: Languages,
      bg: "#ECFDF5",
      color: "#0F766E",
      title: locale === "es" ? "Accesible, Privado y Bilingüe" : "Accessible, Private & Bilingual",
      body:
        locale === "es"
          ? "Guarda tus eventos en privado por defecto, cambia entre inglés/español, ajusta el tamaño de texto o imprime tu guía vecinal."
          : "Private-by-default saves, English/Español UI toggle, scalable text, high-contrast mode, and printable neighborhood guides.",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 sm:py-14">
      <motion.section
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative overflow-hidden"
      >
        <div className="grid items-stretch gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div className="max-w-3xl">
            <motion.div
              variants={itemVariants}
              className="inline-flex items-center gap-2 rounded-lg bg-[#FFF0EB] px-3 py-1.5 text-xs font-semibold text-[#D1410C]"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {locale === "es"
                  ? "Centro Comunitario de Tampa Bay · 6 Condados"
                  : "Tampa Bay 6-County Community Resource Hub"}
              </span>
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="font-display mt-5 text-4xl font-extrabold tracking-[-0.025em] text-[#1E0A3C] sm:text-5xl"
            >
              {locale === "es"
                ? "Tu guía vecinal para eventos, servicios y apoyo comunitario."
                : "Find your next local event or resource in Tampa Bay."}
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="mt-4 text-base leading-relaxed text-[#585163] sm:text-lg"
            >
              {locale === "es"
                ? "Sunroom reúne calendarios locales, clínicas gratuitas, despensas de alimentos, programas para adultos mayores y líneas de crisis 24/7 en un solo lugar accesible y privado."
                : "Sunroom brings together neighborhood events, food pantries, free clinics, senior (60+) programs, volunteer shifts, and 24/7 crisis helplines in one clean, accessible marketplace."}
            </motion.p>

            <motion.div variants={itemVariants} className="mt-8 flex flex-wrap items-center gap-3">
              <motion.div whileHover={shouldReduceMotion ? undefined : { scale: 1.02 }} whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}>
                <Link
                  href="/account?mode=signup"
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#D1410C] px-6 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#B8380A]"
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  <span>{locale === "es" ? "Crear Cuenta" : "Sign Up"}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </motion.div>

              <motion.div whileHover={shouldReduceMotion ? undefined : { scale: 1.02 }} whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}>
                <Link
                  href="/account?mode=signin"
                  className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] px-5 text-sm font-semibold text-[#1E0A3C] transition-colors hover:bg-[#F8F7FA]"
                >
                  <LogIn className="h-4 w-4 text-[#D1410C]" aria-hidden="true" />
                  <span>{locale === "es" ? "Iniciar Sesión" : "Sign In"}</span>
                </Link>
              </motion.div>

              <button
                type="button"
                disabled={signingInJudge}
                onClick={async () => {
                  setSigningInJudge(true);
                  await loginWithCredentials("fbla_judge", "SunroomJudge2026!");
                  setSigningInJudge(false);
                }}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-[#1E0A3C]/15 bg-[#1E0A3C] px-4 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#31155B] disabled:opacity-60"
              >
                <Award className="h-3.5 w-3.5 text-[#FFDE96]" aria-hidden="true" />
                <span>
                  {signingInJudge
                    ? locale === "es"
                      ? "Iniciando..."
                      : "Signing in..."
                    : locale === "es"
                      ? "Entrar como Juez FBLA"
                      : "Sign in as FBLA Judge"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setGuestBrowsing(true)}
                className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-[#EEEDF2] bg-[#F8F7FA] px-3.5 text-xs font-semibold text-[#585163] transition-colors hover:border-[#D2D0D7] hover:text-[#1E0A3C]"
              >
                <Compass className="h-3.5 w-3.5 text-[#D1410C]" aria-hidden="true" />
                <span>{locale === "es" ? "Explorar sin cuenta" : "Browse without account"}</span>
              </button>
            </motion.div>

            <motion.div variants={itemVariants} className="mt-6 flex flex-wrap items-center gap-5 text-xs font-medium text-[#585163]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                {locale === "es" ? "Guardados privados por defecto" : "Private-by-default saves"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="h-4 w-4 text-[#D1410C]" aria-hidden="true" />
                {locale === "es" ? "Fuentes oficiales verificadas" : "Verified local citations"}
              </span>
            </motion.div>
          </div>

          <TampaBayPulseHero
            activeCounty={globalCountyFilter}
            onSelectCounty={(county) => {
              setGlobalCountyFilter(county);
              setGuestBrowsing(true);
            }}
            onSelectCard={({ county }) => {
              setGlobalCountyFilter(county);
              setGuestBrowsing(true);
            }}
          />
        </div>

        {/* Clean Feature Pillars */}
        <motion.div
          variants={containerVariants}
          className="mt-12 grid gap-6 border-t border-[#EEEDF2] pt-10 md:grid-cols-3"
        >
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <motion.article
                key={feat.title}
                variants={itemVariants}
                whileHover={shouldReduceMotion ? undefined : { y: -3 }}
                className="rounded-xl bg-[#F8F7FA] p-6"
              >
                <span
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg"
                  style={{ backgroundColor: feat.bg, color: feat.color }}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="font-display mt-3.5 text-lg font-bold text-[#1E0A3C]">{feat.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#585163]">{feat.body}</p>
              </motion.article>
            );
          })}
        </motion.div>
      </motion.section>

      {/* Always-accessible 24/7 Crisis Helplines */}
      <CrisisHelplineStrip />
    </div>
  );
}
