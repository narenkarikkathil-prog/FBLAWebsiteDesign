"use client";

import React from "react";
import Link from "next/link";
import { SunroomLogo } from "@/components/brand/SunroomLogo";
import { useSunroom } from "@/context/SunroomContext";

export function SiteFooter() {
  const { dataMode, events, locale, signupFlowActive } = useSunroom();
  if (signupFlowActive) return null;
  const es = locale === "es";

  return (
    <footer className="mt-20 border-t border-[#EEEDF2] bg-[#F8F7FA] text-[#3A3247]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <SunroomLogo size="sm" />
          <p className="mt-3 text-sm leading-relaxed text-[#585163]">
            {es
              ? "Una guía vecinal para los 6 condados de Tampa Bay con servicios continuos, líneas de ayuda 24/7, bibliotecas y eventos comunitarios."
              : "A neighborhood discovery marketplace connecting 6 Tampa Bay & surrounding Florida counties with local events, ongoing services, 24/7 helplines, and sensory-friendly outings."}
          </p>
          <p className="mt-3 text-xs font-medium text-[#716B7A]">
            {dataMode === "supabase"
              ? es
                ? "Supabase Conectado"
                : "Live Supabase Connected"
              : es
                ? "Modo Sin Conexión Listo"
                : "Offline Snapshot Ready"}{" "}
            · {events.length} {es ? "Eventos Curados" : "Curated Events"}
          </p>
        </div>

        <div>
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#1E0A3C]">
            {es ? "Navegación" : "Navigation"}
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[#585163]">
            <li><Link href="/" className="hover:text-[#D1410C]">{es ? "Explorar Inicio" : "Discover Home"}</Link></li>
            <li><Link href="/map" className="hover:text-[#D1410C]">{es ? "Mapa de 6 Condados" : "6-County Neighborhood Map"}</Link></li>
            <li><Link href="/my-stuff" className="hover:text-[#D1410C]">{es ? "Mis Guardados" : "My Stuff (Saved & Going)"}</Link></li>
            <li><Link href="/social" className="hover:text-[#D1410C]">{es ? "Amigos, Tableros y Mensajes" : "Friends, Boards & DMs"}</Link></li>
            <li><Link href="/account" className="hover:text-[#D1410C]">{es ? "Cuenta y Sesión" : "Account Settings & Sign In"}</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#1E0A3C]">
            {es ? "Evidencia FBLA 2026–2027" : "FBLA 2026–2027 Evidence"}
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[#585163]">
            <li><Link href="/sources" className="hover:text-[#D1410C]">{es ? "Fuentes Citadas de Eventos y Arte" : "Cited Event & Art Sources"}</Link></li>
            <li><Link href="/about" className="hover:text-[#D1410C]">{es ? "Planificación, WCAG y Métricas" : "Planning Rationale, WCAG & Metrics"}</Link></li>
          </ul>
          <p className="mt-4 text-xs text-[#716B7A]">
            High-contrast consumer typography rendered in #1E0A3C &amp; #3A3247 for WCAG AA/AAA legibility.
          </p>
        </div>
      </div>
    </footer>
  );
}
