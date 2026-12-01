"use client";

import React, { useEffect, useRef, useState } from "react";
import { Languages, X } from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";

export function AccessibilityControls() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  const {
    locale,
    setLocale,
    textSize,
    setTextSize,
    highContrast,
    setHighContrast,
    dyslexiaSpacing,
    setDyslexiaSpacing,
    limitMotion,
    setLimitMotion,
    resetA11ySettings,
    t,
  } = useSunroom();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={btnRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={t("a11yButtonLabel")}
        title={t("a11yButtonLabel")}
        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#EEEDF2] bg-[#F8F7FA] px-2.5 text-xs font-semibold text-[#1E0A3C] transition-colors hover:border-[#D2D0D7] hover:bg-[#EEEDF2]"
      >
        <Languages className="h-3.5 w-3.5 text-[#D1410C]" aria-hidden="true" />
        <span className="uppercase">{locale}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={t("a11yTitle")}
          className="fixed left-4 right-4 top-16 z-[1150] rounded-xl border border-[#EEEDF2] bg-[#FFFFFF] p-4 text-[#3A3247] shadow-[0_12px_32px_rgba(30,10,60,0.12)] sm:absolute sm:left-auto sm:right-0 sm:top-11 sm:w-80"
        >
          <div className="flex items-center justify-between border-b border-[#EEEDF2] pb-2.5">
            <h2 className="font-display text-sm font-bold text-[#1E0A3C]">
              {t("a11yTitle")}
            </h2>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                btnRef.current?.focus();
              }}
              aria-label={locale === "es" ? "Cerrar menú de accesibilidad" : "Close accessibility menu"}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#585163] hover:bg-[#F8F7FA] hover:text-[#1E0A3C]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3.5 space-y-4 text-xs">
            {/* Segmented Language Control */}
            <div>
              <span className="block font-semibold text-[#1E0A3C]">{t("languageLabel")}</span>
              <div className="mt-1.5 grid grid-cols-2 rounded-lg bg-[#F8F7FA] p-1">
                {(["en", "es"] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    aria-pressed={locale === code}
                    onClick={() => setLocale(code)}
                    className={`min-h-[34px] cursor-pointer rounded-md px-3 py-1 font-semibold transition-all ${
                      locale === code
                        ? "bg-[#FFFFFF] text-[#1E0A3C] shadow-xs"
                        : "text-[#585163] hover:text-[#1E0A3C]"
                    }`}
                  >
                    {code === "en" ? "English" : "Español"}
                  </button>
                ))}
              </div>
            </div>

            {/* Segmented Text Size Control */}
            <div>
              <span className="block font-semibold text-[#1E0A3C]">{t("textSizeLabel")}</span>
              <div className="mt-1.5 grid grid-cols-3 rounded-lg bg-[#F8F7FA] p-1">
                {(
                  [
                    { id: "default", label: t("textSizeDefault") },
                    { id: "large", label: t("textSizeLarge") },
                    { id: "xl", label: t("textSizeXL") },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={textSize === opt.id}
                    onClick={() => setTextSize(opt.id)}
                    className={`min-h-[34px] cursor-pointer rounded-md px-2 py-1 font-semibold transition-all ${
                      textSize === opt.id
                        ? "bg-[#FFFFFF] text-[#D1410C] shadow-xs"
                        : "text-[#585163] hover:text-[#1E0A3C]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Modern Toggle Switches */}
            <div className="space-y-2.5 border-t border-[#EEEDF2] pt-3">
              <label className="flex min-h-[36px] cursor-pointer items-center justify-between gap-3">
                <span className="font-medium text-[#3A3247]">{t("highContrastLabel")}</span>
                <span className="relative inline-flex items-center">
                  <input
                    type="checkbox"
                    checked={highContrast}
                    onChange={(e) => setHighContrast(e.target.checked)}
                    className="peer sr-only"
                  />
                  <span className="h-5 w-9 rounded-full bg-[#D2D0D7] transition-colors peer-checked:bg-[#D1410C] peer-focus-visible:ring-2 peer-focus-visible:ring-[#D1410C] peer-focus-visible:ring-offset-2" />
                  <span className="pointer-events-none absolute left-0.5 h-4 w-4 rounded-full bg-white shadow-xs transition-transform peer-checked:translate-x-4" />
                </span>
              </label>

              <label className="flex min-h-[36px] cursor-pointer items-center justify-between gap-3">
                <span className="font-medium text-[#3A3247]">{t("dyslexiaSpacingLabel")}</span>
                <span className="relative inline-flex items-center">
                  <input
                    type="checkbox"
                    checked={dyslexiaSpacing}
                    onChange={(e) => setDyslexiaSpacing(e.target.checked)}
                    className="peer sr-only"
                  />
                  <span className="h-5 w-9 rounded-full bg-[#D2D0D7] transition-colors peer-checked:bg-[#D1410C] peer-focus-visible:ring-2 peer-focus-visible:ring-[#D1410C] peer-focus-visible:ring-offset-2" />
                  <span className="pointer-events-none absolute left-0.5 h-4 w-4 rounded-full bg-white shadow-xs transition-transform peer-checked:translate-x-4" />
                </span>
              </label>

              <label className="flex min-h-[36px] cursor-pointer items-center justify-between gap-3">
                <span className="font-medium text-[#3A3247]">{t("limitMotionLabel")}</span>
                <span className="relative inline-flex items-center">
                  <input
                    type="checkbox"
                    checked={limitMotion}
                    onChange={(e) => setLimitMotion(e.target.checked)}
                    className="peer sr-only"
                  />
                  <span className="h-5 w-9 rounded-full bg-[#D2D0D7] transition-colors peer-checked:bg-[#D1410C] peer-focus-visible:ring-2 peer-focus-visible:ring-[#D1410C] peer-focus-visible:ring-offset-2" />
                  <span className="pointer-events-none absolute left-0.5 h-4 w-4 rounded-full bg-white shadow-xs transition-transform peer-checked:translate-x-4" />
                </span>
              </label>
            </div>

            <button
              type="button"
              onClick={resetA11ySettings}
              className="w-full min-h-[38px] cursor-pointer rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] px-3 py-1.5 font-semibold text-[#585163] transition-colors hover:bg-[#F8F7FA] hover:text-[#1E0A3C]"
            >
              {t("resetA11y")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
