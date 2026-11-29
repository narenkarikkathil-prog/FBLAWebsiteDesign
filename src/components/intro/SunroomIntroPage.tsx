"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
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

export function SunroomIntroPage() {
  const shouldReduceMotion = useReducedMotion();
  const { events, services, locale } = useSunroom();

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
      bg: "#FFDE96",
      title: locale === "es" ? "Eventos y Servicios en 6 Condados" : "Events & Services Across 6 Counties",
      body:
        locale === "es"
          ? `Explora ${events.length}+ eventos locales y ${services.length}+ organizaciones continuas (despensas, clínicas, ayuda legal y adultos mayores).`
          : `Explore ${events.length}+ local events and ${services.length}+ ongoing community organizations—food pantries, sliding-scale clinics, legal aid, and senior care.`,
    },
    {
      icon: MapPin,
      bg: "#62C4DA",
      title: locale === "es" ? "Mapa Interactivo sin Conexión" : "Offline-Ready Neighborhood Map",
      body:
        locale === "es"
          ? "Encuentra recursos cerca de ti en Pasco, Hillsborough, Pinellas, Hernando, Polk y Manatee incluso con Wi-Fi inestable."
          : "Locate events and walk-in services across Pasco, Hillsborough, Pinellas, Hernando, Polk, and Manatee with offline snapshot resilience.",
    },
    {
      icon: Languages,
      bg: "#FA855A",
      title: locale === "es" ? "Accesible, Privado y Bilingüe" : "Accessible, Private & Bilingual",
      body:
        locale === "es"
          ? "Guarda tus eventos en privado por defecto, cambia entre inglés/español, ajusta el tamaño de texto o imprime tu guía vecinal."
          : "Private-by-default saves, English/Español UI toggle, scalable text, high-contrast mode, and printable neighborhood guides.",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 sm:py-14">
      <motion.section
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="editorial-panel relative overflow-hidden px-6 py-10 sm:px-12 sm:py-14"
      >
        {/* Decorative animated ambient sun orbs */}
        {!shouldReduceMotion && (
          <>
            <motion.div
              aria-hidden="true"
              animate={{ scale: [1, 1.08, 1], rotate: [0, 8, 0] }}
              transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#FFDE96]/45 blur-2xl"
            />
            <motion.div
              aria-hidden="true"
              animate={{ scale: [1, 1.1, 1], y: [0, -10, 0] }}
              transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-[#62C4DA]/25 blur-2xl"
            />
          </>
        )}

        <div className="relative z-10 max-w-3xl">
          <motion.div variants={itemVariants} className="inline-flex items-center gap-2 rounded-full border border-[#E6DDD1] bg-[#FAF7F2] px-3.5 py-1.5 text-xs font-semibold text-[#C93638]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {locale === "es"
                ? "Centro Comunitario de Tampa Bay · 6 Condados"
                : "Tampa Bay 6-County Community Resource Hub"}
            </span>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="mt-5 font-serif text-4xl font-semibold tracking-tight text-[#2A1512] sm:text-5xl"
          >
            {locale === "es"
              ? "Tu guía vecinal para eventos, servicios y apoyo comunitario."
              : "Your warm, organized hub for local events, services, and support."}
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="mt-4 text-base leading-relaxed text-[#5E433D] sm:text-lg"
          >
            {locale === "es"
              ? "Sunroom reúne calendarios locales, clínicas gratuitas, despensas de alimentos, programas para adultos mayores y líneas de crisis 24/7 en un solo lugar accesible y privado."
              : "Sunroom brings together neighborhood events, food pantries, free clinics, senior (60+) programs, volunteer shifts, and 24/7 crisis helplines in one calm, accessible place."}
          </motion.p>

          <motion.div variants={itemVariants} className="mt-8 flex flex-wrap items-center gap-3.5">
            <motion.div whileHover={shouldReduceMotion ? undefined : { scale: 1.02 }} whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}>
              <Link
                href="/account?mode=signup"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#C93638] px-7 py-3 text-sm font-semibold text-[#FAF7F2] shadow-sm transition-colors hover:bg-[#b02c2e]"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>{locale === "es" ? "Crear Cuenta" : "Sign Up"}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </motion.div>

            <motion.div whileHover={shouldReduceMotion ? undefined : { scale: 1.02 }} whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}>
              <Link
                href="/account?mode=signin"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#D6C9B8] bg-[#FFFFFF] px-7 py-3 text-sm font-semibold text-[#2A1512] shadow-xs transition-colors hover:border-[#C93638] hover:bg-[#FAF7F2]"
              >
                <LogIn className="h-4 w-4 text-[#C93638]" aria-hidden="true" />
                <span>{locale === "es" ? "Iniciar Sesión" : "Sign In"}</span>
              </Link>
            </motion.div>
          </motion.div>

          <motion.div variants={itemVariants} className="mt-6 flex flex-wrap items-center gap-4 text-xs font-medium text-[#5E433D]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#188038]" aria-hidden="true" />
              {locale === "es" ? "Guardados privados por defecto" : "Private-by-default saves"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="h-4 w-4 text-[#C93638]" aria-hidden="true" />
              {locale === "es" ? "Fuentes oficiales verificadas" : "Verified local citations"}
            </span>
          </motion.div>
        </div>

        {/* Animated Feature Pillars */}
        <motion.div
          variants={containerVariants}
          className="relative z-10 mt-10 grid gap-5 border-t border-[#EFE8DC] pt-8 md:grid-cols-3"
        >
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <motion.article
                key={feat.title}
                variants={itemVariants}
                whileHover={shouldReduceMotion ? undefined : { y: -3 }}
                className="rounded-2xl border border-[#E6DDD1] bg-[#FAF7F2]/85 p-5"
              >
                <span
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#2A1512]"
                  style={{ backgroundColor: feat.bg }}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="mt-3 font-serif text-lg font-semibold text-[#2A1512]">{feat.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#5E433D]">{feat.body}</p>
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
