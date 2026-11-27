"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";
import {
  ACCESS_NEEDS_CHIPS,
  AGE_RANGES,
  AUDIENCE_CHIPS,
  CATEGORIES,
  HOBBY_SUGGESTIONS,
} from "@/lib/constants";
import type { CategoryKey } from "@/types/sunroom";
import { SunroomLogo } from "@/components/brand/SunroomLogo";

const BLOB_PATHS = [
  "M37,-58C48,-50,58,-40,63,-27C68,-14,69,2,64,16C59,30,48,42,35,51C22,60,7,66,-9,67C-25,68,-42,64,-54,53C-66,42,-73,24,-73,6C-73,-12,-66,-30,-54,-42C-42,-54,-26,-60,-10,-62C6,-64,26,-66,37,-58Z",
  "M42,-52C54,-42,63,-27,66,-11C69,5,66,22,57,36C48,50,33,61,16,66C-1,71,-20,70,-35,61C-50,52,-61,35,-65,17C-69,-1,-66,-20,-56,-34C-46,-48,-29,-57,-13,-61C3,-65,30,-62,42,-52Z",
  "M34,-49C47,-40,61,-31,67,-17C73,-3,71,16,62,31C53,46,37,57,19,63C1,69,-19,70,-35,61C-51,52,-63,34,-67,15C-71,-4,-67,-24,-55,-38C-43,-52,-24,-60,-6,-60C12,-60,21,-58,34,-49Z",
];

export function OnboardingModal() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const reducedMotion = useReducedMotion();
  const { activeUser, onboardingOpen, setOnboardingOpen, updateProfile } = useSunroom();

  const [step, setStep] = useState(1);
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
      reducedMotion ? 350 : 1450,
    );
  }

  const chosenCategories = CATEGORIES.filter((c) => interests.includes(c.key));
  const activeBlobs = chosenCategories.length > 0 ? chosenCategories : CATEGORIES.slice(0, 4);

  return (
    <dialog ref={dialogRef} aria-labelledby="onboarding-title" className="w-full">
      <div className="mx-auto max-h-[86dvh] w-full max-w-xl overflow-y-auto rounded-[24px] border-2 border-[#2A1512] bg-[#FFFDF5] p-6 text-[#2A1512] shadow-[6px_6px_0px_#2A1512] sm:p-8">
        {morphingToSun ? (
          /* Signature Blob-to-Sun Transition */
          <div className="relative flex min-h-[320px] flex-col items-center justify-center overflow-hidden py-8 text-center">
            <div className="relative flex h-44 w-full items-center justify-center">
              {!reducedMotion &&
                activeBlobs.map((cat, idx) => {
                  const angle = ((idx / activeBlobs.length) * Math.PI * 2) - Math.PI / 2;
                  const startX = Math.cos(angle) * 145;
                  const startY = Math.sin(angle) * 90;
                  return (
                    <motion.svg
                      key={cat.key}
                      viewBox="-80 -80 160 160"
                      className="absolute h-16 w-16"
                      aria-hidden="true"
                      initial={{ x: startX, y: startY, scale: 1.1, opacity: 1, rotate: idx * 25 }}
                      animate={{ x: 0, y: 8, scale: 0.12, opacity: 0, rotate: idx * 25 + 120 }}
                      transition={{
                        duration: 1.05,
                        delay: idx * 0.07,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      <path
                        d={BLOB_PATHS[idx % BLOB_PATHS.length]}
                        fill={cat.blobColor}
                        stroke="#2A1512"
                        strokeWidth="4"
                      />
                    </motion.svg>
                  );
                })}

              <motion.div
                initial={{ scale: 0.85 }}
                animate={{ scale: [0.85, 1.15, 1] }}
                transition={{ duration: 0.9, delay: reducedMotion ? 0 : 0.45 }}
              >
                <SunroomLogo size="lg" pulsing />
              </motion.div>
            </div>

            <h2 id="onboarding-title" className="mt-2 font-serif text-2xl font-bold text-[#C93638]">
              Warming up your Sunroom...
            </h2>
            <p className="mt-1 text-sm font-medium text-[#4D2C26]">
              Sizing your Pasco &amp; Hillsborough pinboard to your interests.
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-4 border-b-2 border-[#2A1512]/15 pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#C93638]">
                  Step {step} of 4 · Personalize Your Feed
                </p>
                <h1 id="onboarding-title" className="mt-1 font-serif text-2xl font-bold text-[#2A1512]">
                  {step === 1 && "Which age group fits you?"}
                  {step === 2 && "Pick what lights up your week"}
                  {step === 3 && "Any favorite hobbies?"}
                  {step === 4 && "I am a... & Accessibility needs"}
                </h1>
              </div>

              <button
                type="button"
                onClick={() => setOnboardingOpen(false)}
                aria-label="Close personalization"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#2A1512] bg-[#FFDE96] text-[#2A1512]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Step 1: Optional Age Range */}
            {step === 1 && (
              <div className="mt-5 space-y-4">
                <p className="rounded-xl border border-[#2A1512] bg-[#F6FFEA] p-3 text-xs font-medium text-[#2A1512]">
                  <strong>Optional:</strong> We only use this to surface age-tailored local programs like teen STEM clubs or seniors (60+) socials. You can skip or change this anytime.
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {AGE_RANGES.map((opt) => {
                    const active = ageRange === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setAgeRange(opt.value)}
                        className={`flex items-center justify-between rounded-2xl border-2 border-[#2A1512] px-4 py-3 text-left text-sm font-bold ${
                          active ? "bg-[#FFDE96] shadow-[3px_3px_0px_#2A1512]" : "bg-[#FFFDF5] hover:bg-[#F6FFEA]"
                        }`}
                      >
                        <span>{opt.label}</span>
                        {active && <Check className="h-4 w-4 text-[#C93638]" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 2: Interests */}
            {step === 2 && (
              <div className="mt-5 space-y-4">
                <p className="text-sm font-medium text-[#4D2C26]">
                  Matching interests boost pins to Medium and Large on your masonry board.
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {CATEGORIES.map((cat) => {
                    const selected = interests.includes(cat.key);
                    return (
                      <button
                        key={cat.key}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleInterest(cat.key)}
                        className={`rounded-2xl border-2 border-[#2A1512] p-3.5 text-left transition-transform ${
                          selected
                            ? "bg-[#62C4DA] shadow-[3px_3px_0px_#2A1512]"
                            : "bg-[#FFFDF5] hover:bg-[#F6FFEA]"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-serif text-base font-bold text-[#2A1512]">{cat.label}</span>
                          <span
                            className="h-4 w-4 rounded-full border border-[#2A1512]"
                            style={{ backgroundColor: cat.blobColor }}
                            aria-hidden="true"
                          />
                        </div>
                        <p className="mt-1 text-xs font-medium text-[#2A1512]/85">{cat.description}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 3: Hobbies */}
            {step === 3 && (
              <div className="mt-5 space-y-4">
                <p className="text-sm font-medium text-[#4D2C26]">
                  Optional: Pick hobbies or add your own so we spot matching workshops &amp; clubs.
                </p>
                <div className="flex flex-wrap gap-2">
                  {HOBBY_SUGGESTIONS.map((h) => {
                    const selected = hobbies.includes(h);
                    return (
                      <button
                        key={h}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleHobby(h)}
                        className={`rounded-full border-2 border-[#2A1512] px-3.5 py-1.5 text-xs font-bold ${
                          selected ? "bg-[#FA855A] text-[#2A1512] shadow-[2px_2px_0px_#2A1512]" : "bg-[#FFFDF5] text-[#2A1512]"
                        }`}
                      >
                        {h}
                      </button>
                    );
                  })}
                </div>
                <form
                  className="flex gap-2"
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
                    placeholder="Add another hobby (e.g., Astronomy)..."
                    className="flex-1 rounded-full border-2 border-[#2A1512] bg-[#F6FFEA] px-4 py-2 text-sm font-medium text-[#2A1512]"
                  />
                  <button
                    type="submit"
                    className="rounded-full border-2 border-[#2A1512] bg-[#FFDE96] px-4 py-2 text-xs font-bold text-[#2A1512]"
                  >
                    Add
                  </button>
                </form>
              </div>
            )}

            {/* Step 4: Self-Description & Accessibility Needs */}
            {step === 4 && (
              <div className="mt-5 space-y-5">
                <div>
                  <h2 className="font-serif text-base font-bold text-[#2A1512]">
                    I am a... <span className="text-xs font-normal text-[#4D2C26]">(Optional)</span>
                  </h2>
                  <p className="mt-0.5 text-xs text-[#4D2C26]">
                    Helps rank student volunteer hours, parent/kid mornings, or seniors (60+) meetups higher.
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {AUDIENCE_CHIPS.map((chip) => {
                      const selected = audienceTags.includes(chip.value);
                      return (
                        <button
                          key={chip.value}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => toggleMulti(chip.value, audienceTags, setAudienceTags)}
                          className={`rounded-full border-2 border-[#2A1512] px-3.5 py-1.5 text-xs font-bold ${
                            selected ? "bg-[#FFDE96] shadow-[2px_2px_0px_#2A1512]" : "bg-[#FFFDF5]"
                          }`}
                        >
                          {chip.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h2 className="font-serif text-base font-bold text-[#2A1512]">
                    Accessibility needs <span className="text-xs font-normal text-[#4D2C26]">(Optional)</span>
                  </h2>
                  <p className="mt-0.5 text-xs text-[#4D2C26]">
                    Highlights venues with wheelchair access, ASL/captions, sensory-friendly hours, or large print.
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {ACCESS_NEEDS_CHIPS.map((chip) => {
                      const selected = accessNeeds.includes(chip.value);
                      return (
                        <button
                          key={chip.value}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => toggleMulti(chip.value, accessNeeds, setAccessNeeds)}
                          className={`rounded-full border-2 border-[#2A1512] px-3.5 py-1.5 text-xs font-bold ${
                            selected ? "bg-[#62C4DA] shadow-[2px_2px_0px_#2A1512]" : "bg-[#FFFDF5]"
                          }`}
                        >
                          {chip.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Footer Step Navigation */}
            <div className="mt-7 flex items-center justify-between gap-3 border-t-2 border-[#2A1512]/15 pt-4">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => s - 1)}
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#2A1512] bg-[#FFFDF5] px-4 py-2 text-sm font-bold text-[#2A1512]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Back</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setOnboardingOpen(false)}
                  className="text-xs font-bold text-[#4D2C26] underline"
                >
                  Skip for now
                </button>
              )}

              {step < 4 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => s + 1)}
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#2A1512] bg-[#FA855A] px-5 py-2 text-sm font-bold text-[#2A1512] shadow-[3px_3px_0px_#2A1512]"
                >
                  <span>Next</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinish}
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#2A1512] bg-[#C93638] px-6 py-2 text-sm font-bold text-[#F6FFEA] shadow-[3px_3px_0px_#2A1512]"
                >
                  <span>Light up my Sunroom</span>
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
