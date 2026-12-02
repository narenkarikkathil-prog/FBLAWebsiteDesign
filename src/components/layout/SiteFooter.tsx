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
    <footer className="mt-20 border-t border-[#EEEDF2] bg-[#FFF0EB]/45 text-[#3A3247]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_0.9fr]">
        <div>
          <SunroomLogo size="sm" />
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#585163]">
            {es
              ? "Un tablón vecinal para los 6 condados de Tampa Bay con eventos locales, servicios continuos y líneas de ayuda 24/7."
              : "A neighborhood bulletin board for 6 Tampa Bay counties with local events, ongoing community services, and 24/7 helplines."}
          </p>
          <p className="mt-3 text-xs font-medium text-[#585163]">
            {dataMode === "supabase"
              ? es
                ? "Conectado en vivo"
                : "Live community feed"
              : es
                ? "Copia local lista sin conexión"
                : "Offline copy ready"}{" "}
            · {events.length >= 100 ? "100+" : events.length} {es ? "eventos locales" : "local events"}
          </p>
        </div>

        <div>
          <h2 className="font-display text-sm font-bold text-[#1E0A3C]">
            {es ? "Explorar" : "Explore"}
          </h2>
          <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-[#585163]">
            <li><Link href="/" className="hover:text-[#D1410C]">{es ? "Inicio" : "Discover"}</Link></li>
            <li><Link href="/map" className="hover:text-[#D1410C]">{es ? "Mapa" : "Map"}</Link></li>
            <li><Link href="/my-stuff" className="hover:text-[#D1410C]">{es ? "Mis Guardados" : "My Stuff"}</Link></li>
            <li><Link href="/social" className="hover:text-[#D1410C]">{es ? "Vecinos" : "Social"}</Link></li>
            <li><Link href="/groups" className="hover:text-[#D1410C]">{es ? "Grupos" : "Groups"}</Link></li>
            <li><Link href="/account" className="hover:text-[#D1410C]">{es ? "Cuenta" : "Account"}</Link></li>
          </ul>
        </div>

        <div className="flex flex-col justify-between">
          <div>
            <h2 className="font-display text-sm font-bold text-[#1E0A3C]">
              {es ? "Acerca de y fuentes" : "About & sources"}
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-[#585163]">
              <li><Link href="/about" className="hover:text-[#D1410C]">{es ? "Nuestra historia y accesibilidad" : "Our story & accessibility"}</Link></li>
              <li><Link href="/sources" className="hover:text-[#D1410C]">{es ? "Fuentes y créditos" : "Event & art sources"}</Link></li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
