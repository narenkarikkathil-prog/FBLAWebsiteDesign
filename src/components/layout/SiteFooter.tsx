"use client";

import React from "react";
import Link from "next/link";
import { SunroomLogo } from "@/components/brand/SunroomLogo";
import { useSunroom } from "@/context/SunroomContext";

export function SiteFooter() {
  const { dataMode, events, locale } = useSunroom();
  const es = locale === "es";

  return (
    <footer className="mt-20 border-t border-[#E6DDD1] bg-[#FFFFFF] text-[#2A1512]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <SunroomLogo size="sm" />
          <p className="mt-3 text-sm leading-relaxed text-[#5E433D]">
            {es
              ? "Una guía vecinal para los 6 condados de Tampa Bay con servicios continuos, líneas de ayuda 24/7, bibliotecas y eventos comunitarios."
              : "A calm neighborhood guide connecting 6 Tampa Bay & surrounding Florida counties with ongoing local services, 24/7 helplines, libraries, seniors (60+) socials, and sensory-friendly outings."}
          </p>
          <p className="mt-3 text-xs font-medium text-[#5E433D]">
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
          <h2 className="font-serif text-base font-semibold text-[#2A1512]">
            {es ? "Navegación" : "Navigation"}
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[#5E433D]">
            <li><Link href="/" className="hover:text-[#C93638]">{es ? "Explorar Inicio" : "Discover Home"}</Link></li>
            <li><Link href="/map" className="hover:text-[#C93638]">{es ? "Mapa de 6 Condados" : "6-County Neighborhood Map"}</Link></li>
            <li><Link href="/my-stuff" className="hover:text-[#C93638]">{es ? "Mis Guardados" : "My Stuff (Saved & Going)"}</Link></li>
            <li><Link href="/social" className="hover:text-[#C93638]">{es ? "Amigos, Tableros y Mensajes" : "Friends, Boards & DMs"}</Link></li>
            <li><Link href="/account" className="hover:text-[#C93638]">{es ? "Cuenta y Sesión" : "Account Settings & Sign In"}</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="font-serif text-base font-semibold text-[#2A1512]">
            {es ? "Evidencia FBLA 2026–2027" : "FBLA 2026–2027 Evidence"}
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[#5E433D]">
            <li><Link href="/sources" className="hover:text-[#C93638]">{es ? "Fuentes Citadas de Eventos y Arte" : "Cited Event & Art Sources"}</Link></li>
            <li><Link href="/about" className="hover:text-[#C93638]">{es ? "Planificación, WCAG y Métricas" : "Planning Rationale, WCAG & Metrics"}</Link></li>
          </ul>
          <p className="mt-4 text-xs text-[#5E433D]">
            Original vector illustrations. Body text rendered in #2A1512 Dark Ink for WCAG AAA legibility.
          </p>
        </div>
      </div>
    </footer>
  );
}
