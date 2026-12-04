"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Sparkles, X } from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";
import {
  ACCESS_NEEDS_CHIPS,
  AGE_RANGES,
  AUDIENCE_CHIPS,
  CATEGORIES,
  HOBBY_SUGGESTIONS,
} from "@/lib/constants";
import type { CategoryKey } from "@/types/sunroom";

const STEP_LABELS_EN = ["Age", "Interests", "Hobbies", "Needs"] as const;
const STEP_LABELS_ES = ["Edad", "Intereses", "Pasatiempos", "Necesidades"] as const;

export function OnboardingModal() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const reducedMotion = useReducedMotion();
  const { activeUser, onboardingOpen, setOnboardingOpen, updateProfile, locale } = useSunroom();
  const es = locale === "es";
  const stepLabels = es ? STEP_LABELS_ES : STEP_LABELS_EN;

  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [ageRange, setAgeRange] = useState(activeUser.age_range);
  const [interests, setInterests] = useState<CategoryKey[]>(activeUser.interests);
  const [hobbies, setHobbies] = useState<string[]>(activeUser.hobbies);
  const [customHobby, setCustomHobby] = useState("");
  const [audienceTags, setAudienceTags] = useState<string[]>(activeUser.audience_tags);
  const [accessNeeds, setAccessNeeds] = useState<string[]>(activeUser.access_needs);
  const [morphingToSun, setMorphingToSun] = useState(false);

  useEffect(() => {
    setAgeRange(activeUser.age_range);
    setInterests(activeUser.interests);
    setHobbies(activeUser.hobbies);
    setAudienceTags(activeUser.audience_tags);
    setAccessNeeds(activeUser.access_needs);
  }, [activeUser]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (onboardingOpen) {
      setStep(1);
      setDirection(1);
      setMorphingToSun(false);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [onboardingOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) setOnboardingOpen(false);
    };
    const onClose = () => setOnboardingOpen(false);
    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    dialog.addEventListener("close", onClose);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
      dialog.removeEventListener("close", onClose);
    };
  }, [setOnboardingOpen]);

  function goToStep(next: number) {
    setDirection(next >= step ? 1 : -1);
    setStep(next);
  }

  function toggleInterest(key: CategoryKey) {
    setInterests((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  }

  function toggleHobby(h: string) {
    setHobbies((prev) => (prev.includes(h) ? prev.filter((x) => x !== h) : [...prev, h]));
  }

  function toggleMulti(value: string, list: string[], setter: (v: string[]) => void) {
    if (value === "prefer_not_to_say") {
      setter(["prefer_not_to_say"]);
      return;
    }
    const cleaned = list.filter((x) => x !== "prefer_not_to_say");
    setter(cleaned.includes(value) ? cleaned.filter((x) => x !== value) : [...cleaned, value]);
  }

  function handleFinish() {
    updateProfile({
      age_range: ageRange,
      interests,
      hobbies,
      audience_tags: audienceTags,
      access_needs: accessNeeds,
      onboarding_completed: true,
    });
    setMorphingToSun(true);
    setTimeout(
      () => {
        setMorphingToSun(false);
        setOnboardingOpen(false);
      },
      reducedMotion ? 400 : 1850,
    );
  }

  const chosenCategories = CATEGORIES.filter((c) => interests.includes(c.key));
  const activeFacets = (chosenCategories.length > 0 ? chosenCategories : CATEGORIES.slice(0, 4)).slice(0, 4);
  const progressPct = (step / 4) * 100;

  return (
    <dialog ref={dialogRef} aria-labelledby="onboarding-title" className="w-full">
      <motion.div
        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: reducedMotion ? 0.12 : 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-h-[88dvh] w-full max-w-xl overflow-y-auto rounded-[24px] border border-[#EEEDF2] bg-[#FFFFFF] p-6 text-[#1E0A3C] shadow-[0_24px_64px_rgba(30,10,60,0.22)] sm:p-8"
      >
        {morphingToSun ? (
          <div
            className="relative flex min-h-[360px] flex-col items-center justify-center overflow-hidden rounded-2xl px-6 py-10 text-center"
            style={{
              background:
                "radial-gradient(circle at 50% 42%, rgba(255,222,150,0.34) 0%, rgba(255,240,235,0.45) 38%, #FFFFFF 76%)",
            }}
          >
            {/* 3D Perspective Stage */}
            <div
              className="relative flex h-48 w-full items-center justify-center"
              style={{ perspective: "900px" }}
              aria-hidden="true"
            >
              {/* Soft Expanding Sunrise Halo */}
              {!reducedMotion && (
                <motion.div
                  initial={{ scale: 0.5, opacity: 0.6 }}
                  animate={{ scale: [0.6, 1.5, 1.9], opacity: [0.55, 0.2, 0] }}
                  transition={{ duration: 1.7, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute h-36 w-36 rounded-full"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(240,85,55,0.32) 0%, rgba(255,222,150,0.18) 55%, transparent 75%)",
                  }}
                />
              )}

              {/* 3D Tilted Orbital Rings */}
              {!reducedMotion && (
                <>
                  <motion.div
                    initial={{ rotateX: 68, rotateY: -22, rotateZ: 0, scale: 0.75, opacity: 0 }}
                    animate={{ rotateX: 68, rotateY: -22, rotateZ: 240, scale: 1, opacity: 1 }}
                    transition={{ duration: 1.75, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute h-40 w-40 rounded-full border border-[#F05537]/30"
                    style={{ transformStyle: "preserve-3d" }}
                  >
                    <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-[#D1410C] shadow-[0_0_12px_rgba(209,65,12,0.65)]" />
                  </motion.div>

                  <motion.div
                    initial={{ rotateX: 66, rotateY: 26, rotateZ: 40, scale: 0.7, opacity: 0 }}
                    animate={{ rotateX: 66, rotateY: 26, rotateZ: -200, scale: 1.08, opacity: 1 }}
                    transition={{ duration: 1.75, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute h-44 w-44 rounded-full border border-dashed border-[#62C4DA]/45"
                    style={{ transformStyle: "preserve-3d" }}
                  >
                    <span className="absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-[#62C4DA] shadow-[0_0_10px_rgba(98,196,218,0.7)]" />
                  </motion.div>
                </>
              )}

              {/* Floating 3D Glass Facets Representing Selected Interests */}
              {!reducedMotion &&
                activeFacets.map((cat, idx) => {
                  const positions = [
                    { x: -86, y: -38, rot: -14 },
                    { x: 88, y: -32, rot: 16 },
                    { x: -78, y: 42, rot: 12 },
                    { x: 82, y: 40, rot: -12 },
                  ];
                  const pos = positions[idx % positions.length];
                  return (
                    <motion.div
                      key={cat.key}
                      initial={{
                        x: pos.x * 1.45,
                        y: pos.y * 1.45,
                        scale: 0.6,
                        opacity: 0,
                        rotateY: idx % 2 === 0 ? -35 : 35,
                        rotateZ: pos.rot,
                      }}
                      animate={{
                        x: [pos.x * 1.2, pos.x, 0],
                        y: [pos.y * 1.2, pos.y, 0],
                        scale: [0.85, 1, 0.25],
                        opacity: [0, 0.95, 0],
                        rotateY: [idx % 2 === 0 ? -25 : 25, 0, 180],
                      }}
                      transition={{
                        duration: 1.55,
                        times: [0, 0.45, 1],
                        delay: idx * 0.06,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="absolute flex h-10 w-10 items-center justify-center rounded-xl border border-white/80 bg-white/70 shadow-[0_8px_24px_rgba(30,10,60,0.1)] backdrop-blur-md"
                      style={{ transformStyle: "preserve-3d" }}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full shadow-xs"
                        style={{ backgroundColor: cat.blobColor }}
                      />
                    </motion.div>
                  );
                })}

              {/* Central 3D Luminous Sun Orb */}
              <motion.div
                initial={reducedMotion ? { scale: 1, opacity: 1 } : { scale: 0.55, opacity: 0, rotateY: -40 }}
                animate={
                  reducedMotion
                    ? { scale: 1, opacity: 1 }
                    : { scale: [0.65, 1.08, 1], opacity: 1, rotateY: 0 }
                }
                transition={{ duration: reducedMotion ? 0.15 : 0.95, ease: [0.22, 1, 0.36, 1] }}
                className="relative flex h-24 w-24 items-center justify-center rounded-full shadow-[0_14px_40px_rgba(209,65,12,0.32)]"
                style={{
                  background:
                    "radial-gradient(circle at 32% 28%, #FFF7E0 0%, #FFDE96 28%, #F05537 68%, #D1410C 100%)",
                }}
              >
                {/* Specular Glass Highlight */}
                <span className="absolute left-3.5 top-3 h-6 w-9 -rotate-25 rounded-full bg-white/45 blur-[1px]" />
                {/* Horizon Accent Line */}
                <span className="h-[2px] w-10 rounded-full bg-white/80 shadow-xs" />
              </motion.div>
            </div>

            <motion.h2
              id="onboarding-title"
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reducedMotion ? 0 : 0.18, duration: 0.35 }}
              className="font-display mt-1 text-2xl font-extrabold tracking-[-0.02em] text-[#1E0A3C]"
            >
              {es ? "Iluminando tu Sunroom..." : "Illuminating your Sunroom..."}
            </motion.h2>
            <motion.p
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: reducedMotion ? 0 : 0.3, duration: 0.35 }}
              className="mt-1.5 text-sm text-[#585163]"
            >
              {es
                ? `Personalizando ${interests.length || 4} intereses en 6 condados de Tampa Bay.`
                : `Curating ${interests.length || 4} interests in the Greater Tampa Bay area.`}
            </motion.p>

            {/* Sleek Shimmer Progress Bar */}
            <div className="mt-5 h-1 w-48 overflow-hidden rounded-full bg-[#EEEDF2]">
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: reducedMotion ? 0.25 : 1.65, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-[#FFDE96] via-[#F05537] to-[#D1410C]"
              />
            </div>
          </div>
        ) : (
          <>
            {/* Top Editorial Header + Step Pills + Animated Progress */}
            <div className="space-y-4 border-b border-[#EEEDF2] pb-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#D1410C]">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {es ? `Paso ${step} de 4 · Ajustar Intereses` : `Step ${step} of 4 · Tune Interests`}
                    </span>
                  </p>
                  <h1 id="onboarding-title" className="font-display mt-1 text-2xl font-extrabold tracking-[-0.02em] text-[#1E0A3C]">
                    {step === 1 && (es ? "¿Qué grupo de edad te describe?" : "Which age group fits you?")}
                    {step === 2 && (es ? "Elige lo que alegra tu semana" : "Pick what lights up your week")}
                    {step === 3 && (es ? "¿Pasatiempos favoritos?" : "Any favorite hobbies?")}
                    {step === 4 && (es ? "Soy... y necesidades de accesibilidad" : "I am a... & Accessibility needs")}
                  </h1>
                </div>

                <button
                  type="button"
                  onClick={() => setOnboardingOpen(false)}
                  aria-label={es ? "Cerrar personalización" : "Close personalization"}
                  className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#D2D0D7] bg-[#F8F7FA] text-[#1E0A3C] transition-colors hover:bg-[#EEEDF2]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Interactive Step Indicator + Thin Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5">
                  {stepLabels.map((label, idx) => {
                    const num = idx + 1;
                    const active = step === num;
                    const completed = step > num;
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => goToStep(num)}
                        className={`flex-1 cursor-pointer rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors ${
                          active
                            ? "bg-[#FFF0EB] text-[#D1410C]"
                            : completed
                              ? "bg-[#F8F7FA] text-[#1E0A3C] hover:bg-[#EEEDF2]"
                              : "text-[#716B7A] hover:bg-[#F8F7FA]"
                        }`}
                      >
                        {num}. {label}
                      </button>
                    );
                  })}
                </div>
                <div className="h-1 w-full overflow-hidden rounded-full bg-[#EEEDF2]">
                  <motion.div
                    className="h-full rounded-full bg-[#D95D24]"
                    initial={false}
                    animate={{ width: `${progressPct}%` }}
                    transition={{ duration: reducedMotion ? 0.1 : 0.35, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
              </div>
            </div>

            {/* Animated Step Content */}
            <div className="mt-5 min-h-[260px]">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={step}
                  custom={direction}
                  initial={
                    reducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: direction * 20 }
                  }
                  animate={{ opacity: 1, x: 0 }}
                  exit={
                    reducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: direction * -20 }
                  }
                  transition={{
                    duration: reducedMotion ? 0.1 : 0.22,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {step === 1 && (
                    <div className="space-y-4">
                      <p className="rounded-xl border border-[#EEEDF2] bg-[#F8F7FA] p-3 text-xs text-[#585163]">
                        <strong className="text-[#1E0A3C]">{es ? "Opcional:" : "Optional:"}</strong>{" "}
                        {es
                          ? "Se usa solo para mostrar primero programas relevantes para tu edad."
                          : "Used only to bring age-relevant programs like teen clubs or seniors (60+) socials near the top."}
                      </p>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {AGE_RANGES.map((opt, idx) => {
                          const active = ageRange === opt.value;
                          return (
                            <motion.button
                              key={opt.value}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setAgeRange(opt.value)}
                              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: reducedMotion ? 0 : idx * 0.03 }}
                              whileHover={reducedMotion ? undefined : { y: -1 }}
                              whileTap={reducedMotion ? undefined : { scale: 0.985 }}
                              className={`flex cursor-pointer items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition-colors ${
                                active
                                  ? "border-[#D1410C] bg-[#FFF4E0] text-[#1E0A3C] shadow-xs"
                                  : "border-[#EEEDF2] bg-[#F8F7FA] text-[#1E0A3C] hover:bg-[#EEEDF2]"
                              }`}
                            >
                              <span>{es ? opt.labelEs : opt.label}</span>
                              {active && (
                                <motion.span
                                  initial={{ scale: 0.5, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#D1410C] text-white"
                                >
                                  <Check className="h-3 w-3" aria-hidden="true" />
                                </motion.span>
                              )}
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm text-[#585163]">
                          {es
                            ? "Las categorías seleccionadas ordenan tus listados locales."
                            : "Selected categories guide how your community listings are ranked."}
                        </p>
                        <span className="shrink-0 rounded-full bg-[#FFF0EB] px-2.5 py-0.5 text-[11px] font-bold text-[#D1410C]">
                          {es ? `${interests.length} seleccionados` : `${interests.length} selected`}
                        </span>
                      </div>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {CATEGORIES.map((cat, idx) => {
                          const selected = interests.includes(cat.key);
                          return (
                            <motion.button
                              key={cat.key}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => toggleInterest(cat.key)}
                              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: reducedMotion ? 0 : idx * 0.035 }}
                              whileHover={reducedMotion ? undefined : { y: -2 }}
                              whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                              className={`cursor-pointer rounded-2xl border p-3.5 text-left transition-all ${
                                selected
                                  ? "border-[#D1410C] bg-[#FFF8F2] shadow-[0_6px_18px_rgba(209,65,12,0.10)]"
                                  : "border-[#EEEDF2] bg-[#F8F7FA] hover:bg-[#EEEDF2]"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-display text-base font-bold text-[#1E0A3C]">
                                  {es ? cat.labelEs : cat.label}
                                </span>
                                <span className="flex items-center gap-1.5">
                                  {selected && (
                                    <motion.span
                                      initial={{ scale: 0 }}
                                      animate={{ scale: 1 }}
                                      className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#D1410C] text-white"
                                    >
                                      <Check className="h-2.5 w-2.5" aria-hidden="true" />
                                    </motion.span>
                                  )}
                                  <span
                                    className="h-3.5 w-3.5 rounded-full ring-2 ring-white"
                                    style={{ backgroundColor: cat.blobColor }}
                                    aria-hidden="true"
                                  />
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-[#585163]">
                                {es ? cat.descriptionEs : cat.description}
                              </p>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="space-y-4">
                      <p className="text-sm text-[#585163]">
                        {es
                          ? "Opcional: Elige pasatiempos o agrega los tuyos para encontrar talleres."
                          : "Optional: Pick hobbies or add your own to surface matching workshops."}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {HOBBY_SUGGESTIONS.map((h, idx) => {
                          const selected = hobbies.includes(h);
                          return (
                            <motion.button
                              key={h}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => toggleHobby(h)}
                              initial={reducedMotion ? false : { opacity: 0, scale: 0.92 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: reducedMotion ? 0 : idx * 0.02 }}
                              whileTap={reducedMotion ? undefined : { scale: 0.95 }}
                              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                                selected
                                  ? "border-[#D1410C] bg-[#D1410C] text-[#FFFFFF] shadow-2xs"
                                  : "border-[#D2D0D7] bg-[#F8F7FA] text-[#1E0A3C] hover:bg-[#EEEDF2]"
                              }`}
                            >
                              {selected && <Check className="h-3 w-3" aria-hidden="true" />}
                              <span>{h}</span>
                            </motion.button>
                          );
                        })}
                      </div>
                      <form
                        className="flex gap-2 pt-1"
                        onSubmit={(e) => {
                          e.preventDefault();
                          const trimmed = customHobby.trim();
                          if (trimmed && !hobbies.includes(trimmed)) {
                            setHobbies([...hobbies, trimmed]);
                            setCustomHobby("");
                          }
                        }}
                      >
                        <label htmlFor="custom-hobby-input" className="visually-hidden">
                          Add custom hobby
                        </label>
                        <input
                          id="custom-hobby-input"
                          type="text"
                          value={customHobby}
                          onChange={(e) => setCustomHobby(e.target.value)}
                          placeholder={es ? "Agrega otro pasatiempo (ej., Astronomía)..." : "Add another hobby (e.g., Astronomy)..."}
                          className="flex-1 rounded-full border border-[#D2D0D7] bg-[#F8F7FA] px-4 py-2 text-sm text-[#1E0A3C] focus:border-[#D95D24] focus:bg-white focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="cursor-pointer rounded-full border border-[#D2D0D7] bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#1E0A3C] transition-colors hover:border-[#D1410C] hover:text-[#D1410C]"
                        >
                          {es ? "Agregar" : "Add"}
                        </button>
                      </form>
                    </div>
                  )}

                  {step === 4 && (
                    <div className="space-y-5">
                      <div>
                        <h2 className="font-display text-base font-semibold text-[#1E0A3C]">
                          {es ? "Soy..." : "I am a..."}{" "}
                          <span className="text-xs font-normal text-[#585163]">
                            ({es ? "Opcional" : "Optional"})
                          </span>
                        </h2>
                        <p className="mt-0.5 text-xs text-[#585163]">
                          {es
                            ? "Ayuda a destacar oportunidades de voluntariado estudiantil, salidas familiares o reuniones 60+."
                            : "Helps organize student volunteer opportunities, parent outings, or seniors (60+) meetups."}
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {AUDIENCE_CHIPS.map((chip) => {
                            const selected = audienceTags.includes(chip.value);
                            return (
                              <motion.button
                                key={chip.value}
                                type="button"
                                aria-pressed={selected}
                                whileTap={reducedMotion ? undefined : { scale: 0.96 }}
                                onClick={() => toggleMulti(chip.value, audienceTags, setAudienceTags)}
                                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                                  selected
                                    ? "border-[#1E0A3C] bg-[#FFDE96] text-[#1E0A3C]"
                                    : "border-[#D2D0D7] bg-[#F8F7FA] text-[#1E0A3C] hover:bg-[#EEEDF2]"
                                }`}
                              >
                                {selected && <Check className="h-3 w-3" aria-hidden="true" />}
                                <span>{es ? chip.labelEs : chip.label}</span>
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <h2 className="font-display text-base font-semibold text-[#1E0A3C]">
                          {es ? "Necesidades de accesibilidad" : "Accessibility needs"}{" "}
                          <span className="text-xs font-normal text-[#585163]">
                            ({es ? "Opcional" : "Optional"})
                          </span>
                        </h2>
                        <p className="mt-0.5 text-xs text-[#585163]">
                          {es
                            ? "Destaca lugares con acceso en silla de ruedas, ASL/subtítulos, horarios sensoriales o letra grande."
                            : "Surfaces venues with wheelchair access, ASL/captions, sensory-friendly hours, or large print."}
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {ACCESS_NEEDS_CHIPS.map((chip) => {
                            const selected = accessNeeds.includes(chip.value);
                            return (
                              <motion.button
                                key={chip.value}
                                type="button"
                                aria-pressed={selected}
                                whileTap={reducedMotion ? undefined : { scale: 0.96 }}
                                onClick={() => toggleMulti(chip.value, accessNeeds, setAccessNeeds)}
                                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                                  selected
                                    ? "border-[#1E0A3C] bg-[#62C4DA]/45 text-[#1E0A3C]"
                                    : "border-[#D2D0D7] bg-[#F8F7FA] text-[#1E0A3C] hover:bg-[#EEEDF2]"
                                }`}
                              >
                                {selected && <Check className="h-3 w-3" aria-hidden="true" />}
                                <span>{es ? chip.labelEs : chip.label}</span>
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-7 flex items-center justify-between gap-3 border-t border-[#EEEDF2] pt-4">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => goToStep(step - 1)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#D2D0D7] bg-[#F8F7FA] px-4 py-2 text-sm font-semibold text-[#1E0A3C] transition-colors hover:bg-[#EEEDF2]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>{es ? "Atrás" : "Back"}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setOnboardingOpen(false)}
                  className="cursor-pointer text-xs font-semibold text-[#585163] underline hover:text-[#1E0A3C]"
                >
                  {es ? "Omitir por ahora" : "Skip for now"}
                </button>
              )}

              {step < 4 ? (
                <button
                  type="button"
                  onClick={() => goToStep(step + 1)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#D1410C] px-5 py-2 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#B8380A]"
                >
                  <span>{es ? "Siguiente" : "Next"}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinish}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#D1410C] px-6 py-2 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#B8380A]"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>{es ? "Iluminar mi Sunroom" : "Light up my Sunroom"}</span>
                </button>
              )}
            </div>
          </>
        )}
      </motion.div>
    </dialog>
  );
}
