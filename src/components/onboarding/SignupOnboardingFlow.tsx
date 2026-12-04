"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
  X,
} from "lucide-react";
import { SunroomLogo } from "@/components/brand/SunroomLogo";
import { AccessibilityControls } from "@/components/layout/AccessibilityControls";
import { useSunroom } from "@/context/SunroomContext";
import {
  checkEmailExists,
  checkUsernameAvailability,
  normalizeUsername,
  requestPasswordReset,
} from "@/lib/data-client";
import {
  ACCESS_NEEDS_CHIPS,
  AGE_RANGES,
  AUDIENCE_CHIPS,
  CATEGORIES,
} from "@/lib/constants";
import type { CategoryKey } from "@/types/sunroom";

interface SignupOnboardingFlowProps {
  onSwitchToSignIn: () => void;
}

type UsernameStatus = "idle" | "checking" | "available" | "taken" | "invalid";

export function SignupOnboardingFlow({ onSwitchToSignIn }: SignupOnboardingFlowProps) {
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const { registerUser, loginWithCredentials, triggerWelcomeWipe, setSignupFlowActive, locale } = useSunroom();
  const es = locale === "es";

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [direction, setDirection] = useState<1 | -1>(1);

  // Step 1: Account Credentials
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Step 2: Neighbor Identity
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [usernameStatus, setUsernameStatus] = useState<UsernameStatus>("idle");
  const [usernameReason, setUsernameReason] = useState("");
  const [bio, setBio] = useState("");
  const bioRef = useRef<HTMLTextAreaElement>(null);

  // Step 3: Feed Interests
  const [interests, setInterests] = useState<CategoryKey[]>(["food", "music"]);

  // Step 4: Optional Context & Accessibility Needs
  const [ageRange, setAgeRange] = useState("prefer_not_to_say");
  const [audienceTags, setAudienceTags] = useState<string[]>(["prefer_not_to_say"]);
  const [accessNeeds, setAccessNeeds] = useState<string[]>(["prefer_not_to_say"]);

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [checkingEmail, setCheckingEmail] = useState(false);
  const [emailAlreadyExists, setEmailAlreadyExists] = useState(false);
  const [resetStatus, setResetStatus] = useState<{ ok: boolean; text: string } | null>(null);

  // Auto-expand bio textarea
  useEffect(() => {
    const el = bioRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(88, el.scrollHeight)}px`;
  }, [bio]);

  // Debounced (300ms) live username availability check
  useEffect(() => {
    const clean = normalizeUsername(username);
    if (!username.trim()) {
      setUsernameStatus("idle");
      setUsernameReason("");
      return;
    }
    if (clean.length < 3) {
      setUsernameStatus("invalid");
      setUsernameReason(
        es
          ? "Usa al menos 3 caracteres (letras, números o guiones bajos)."
          : "Use at least 3 characters (letters, numbers, or underscores).",
      );
      return;
    }

    setUsernameStatus("checking");
    const timer = window.setTimeout(async () => {
      const res = await checkUsernameAvailability(clean);
      if (res.available) {
        setUsernameStatus("available");
        setUsernameReason("");
      } else {
        setUsernameStatus("taken");
        setUsernameReason(res.reason ?? (es ? "Ese usuario ya está en uso" : "That username is already taken"));
      }
    }, 300);

    return () => window.clearTimeout(timer);
  }, [username, es]);

  // Password strength helper
  const passwordStrength = (() => {
    if (!password) return { label: "", level: 0 };
    if (password.length < 6)
      return { label: es ? "Muy corta (mín. 6 caracteres)" : "Too short (min 6 chars)", level: 1 };
    const hasNumOrSym = /[0-9!@#$%^&*]/.test(password);
    if (password.length >= 10 && hasNumOrSym) return { label: es ? "Fuerte" : "Strong", level: 3 };
    if (password.length >= 8 || hasNumOrSym) return { label: es ? "Buena" : "Good", level: 2 };
    return { label: es ? "Aceptable" : "Fair", level: 1 };
  })();

  const goToStep = (next: 1 | 2 | 3 | 4) => {
    setSubmitError(null);
    setDirection(next > step ? 1 : -1);
    setStep(next);
  };

  const handleStep1Continue = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setEmailAlreadyExists(false);
    setResetStatus(null);

    if (!email.trim() || !email.includes("@")) {
      setSubmitError(es ? "Ingresa un correo electrónico válido." : "Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setSubmitError(es ? "La contraseña debe tener al menos 6 caracteres." : "Password must be at least 6 characters.");
      return;
    }

    setCheckingEmail(true);
    const exists = await checkEmailExists(email);
    setCheckingEmail(false);

    if (exists) {
      setEmailAlreadyExists(true);
      setSubmitError(
        es ? "Ya existe una cuenta con este correo." : "An account with this email already exists.",
      );
      return;
    }

    goToStep(2);
  };

  const handleSendPasswordReset = async () => {
    const res = await requestPasswordReset(email);
    setResetStatus({ ok: res.ok, text: res.message });
  };

  const handleStep2Continue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      setSubmitError(es ? "Ingresa tu nombre para mostrar." : "Please enter your display name.");
      return;
    }
    if (usernameStatus !== "available") {
      setSubmitError(
        es
          ? "Elige un @usuario disponible antes de continuar."
          : "Please choose an available @username before continuing.",
      );
      return;
    }
    goToStep(3);
  };

  function toggleInterest(cat: CategoryKey) {
    setInterests((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
    );
  }

  function toggleMultiExclusive(value: string, list: string[], setter: (next: string[]) => void) {
    if (value === "prefer_not_to_say") {
      setter(["prefer_not_to_say"]);
      return;
    }
    const base = list.filter((x) => x !== "prefer_not_to_say");
    const next = base.includes(value) ? base.filter((x) => x !== value) : [...base, value];
    setter(next.length > 0 ? next : ["prefer_not_to_say"]);
  }

  async function completeSignup(skipOptional = false) {
    setSubmitting(true);
    setSubmitError(null);

    const res = await registerUser({
      name: displayName.trim(),
      email: email.trim().toLowerCase(),
      password,
      username: normalizeUsername(username),
      bio: bio.trim() || "New Sunroom neighbor in Pasco & Hillsborough.",
      age_range: skipOptional ? "prefer_not_to_say" : ageRange,
      interests: interests.length > 0 ? interests : ["food", "music"],
      audience_tags: skipOptional ? ["prefer_not_to_say"] : audienceTags,
      access_needs: skipOptional ? ["prefer_not_to_say"] : accessNeeds,
    });

    setSubmitting(false);

    if (!res.ok) {
      setSubmitError(res.error ?? (es ? "No se pudo crear tu cuenta." : "Could not create your account."));
      return;
    }

    const finalName = displayName.trim() || (es ? "Vecino" : "Neighbor");
    triggerWelcomeWipe(finalName, () => {
      setSignupFlowActive(false);
      router.push("/");
    });
  }

  const normalizedHandle = normalizeUsername(username) || (es ? "tu_usuario" : "your_handle");
  const progressPct = (step / 4) * 100;

  return (
    <div className="min-h-dvh bg-[#FFFFFF] text-[#172623]">
      {/* Distraction-Free Editorial Top Bar */}
      <header className="sticky top-0 z-30 bg-[#FFFFFF]/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" aria-label="Sunroom Home" className="shrink-0">
            <SunroomLogo size="sm" />
          </Link>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold tracking-wide text-[#585163]">
              {es ? `Paso ${step} de 4` : `Step ${step} of 4`}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <AccessibilityControls />
            <button
              type="button"
              onClick={async () => {
                const res = await loginWithCredentials("fbla_judge", "SunroomJudge2026!");
                if (res.ok) {
                  setSignupFlowActive(false);
                  router.push("/");
                }
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#EEEDF2] bg-[#F8F7FA] px-2.5 py-1.5 text-xs font-semibold text-[#1E0A3C] transition-colors hover:border-[#D95D24]/40 hover:bg-[#FFF8F4] hover:text-[#D95D24]"
            >
              <Award className="h-3.5 w-3.5 text-[#D95D24]" aria-hidden="true" />
              <span>{es ? "Juez FBLA" : "Sign in as FBLA Judge"}</span>
            </button>
            <button
              type="button"
              onClick={onSwitchToSignIn}
              className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold text-[#172623] transition-colors hover:bg-[#F7F8F7] hover:text-[#D95D24]"
            >
              {es ? "Iniciar Sesión" : "Sign In"}
            </button>
          </div>
        </div>

        {/* Thin 2px Animated Progress Bar */}
        <div className="h-[2px] w-full bg-[#EEEDF2]">
          <motion.div
            className="h-full bg-[#D95D24]"
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: reducedMotion ? 0.1 : 0.35, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </header>

      {/* Centered Editorial Canvas */}
      <div className="mx-auto max-w-xl px-4 py-10 sm:px-6 sm:py-14">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: direction * 24 }
            }
            animate={{ opacity: 1, x: 0 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: direction * -24 }
            }
            transition={{
              duration: reducedMotion ? 0.12 : 0.25,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {/* STEP 1: ACCOUNT CREDENTIALS */}
            {step === 1 && (
              <form onSubmit={handleStep1Continue} className="space-y-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#D95D24]">
                    {es ? "Únete al Centro Comunitario de Tampa Bay" : "Join Tampa Bay's Community Hub"}
                  </p>
                  <h1 className="font-display mt-2 text-3xl font-extrabold tracking-[-0.02em] text-[#172623] sm:text-4xl">
                    {es ? "Crea tu cuenta" : "Create your account"}
                  </h1>
                  <p className="mt-2 text-sm text-[#585163]">
                    {es
                      ? "Descubre eventos locales, servicios continuos y círculos vecinales en el área metropolitana de Tampa Bay."
                      : "Discover local events, ongoing services, and neighborhood circles in the Greater Tampa Bay area."}
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label htmlFor="onboard-email" className="block text-xs font-semibold text-[#172623]">
                      {es ? "Correo electrónico" : "Email address"}
                    </label>
                    <input
                      id="onboard-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setEmailAlreadyExists(false);
                        setResetStatus(null);
                        setSubmitError(null);
                      }}
                      placeholder={es ? "tu@ejemplo.com" : "you@example.com"}
                      className="mt-1.5 h-12 w-full rounded-[10px] border border-[#D2D0D7] bg-[#FFFFFF] px-4 text-sm text-[#172623] placeholder:text-[#716B7A] focus:border-[#D95D24] focus:outline-none focus:ring-2 focus:ring-[#D95D24]/20"
                    />
                  </div>

                  <div>
                    <label htmlFor="onboard-password" className="block text-xs font-semibold text-[#172623]">
                      {es ? "Contraseña" : "Password"}
                    </label>
                    <div className="relative mt-1.5">
                      <input
                        id="onboard-password"
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={6}
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={es ? "Mínimo 6 caracteres" : "At least 6 characters"}
                        className="h-12 w-full rounded-[10px] border border-[#D2D0D7] bg-[#FFFFFF] pl-4 pr-11 text-sm text-[#172623] placeholder:text-[#716B7A] focus:border-[#D95D24] focus:outline-none focus:ring-2 focus:ring-[#D95D24]/20"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword
                            ? es
                              ? "Ocultar contraseña"
                              : "Hide password"
                            : es
                              ? "Mostrar contraseña"
                              : "Show password"
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-[#585163] hover:text-[#172623]"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>

                    {/* Subtle inline password strength indicator */}
                    {password.length > 0 && (
                      <div className="mt-2 flex items-center gap-2">
                        <div className="flex flex-1 gap-1">
                          {[1, 2, 3].map((lvl) => (
                            <span
                              key={lvl}
                              className={`h-1 flex-1 rounded-full transition-colors ${
                                passwordStrength.level >= lvl
                                  ? passwordStrength.level === 3
                                    ? "bg-[#2E6F5E]"
                                    : passwordStrength.level === 2
                                      ? "bg-[#D95D24]"
                                      : "bg-[#C93B2B]"
                                  : "bg-[#EEEDF2]"
                              }`}
                            />
                          ))}
                        </div>
                        <span
                          className={`text-[11px] font-semibold ${
                            passwordStrength.level === 3
                              ? "text-[#2E6F5E]"
                              : passwordStrength.level === 2
                                ? "text-[#D95D24]"
                                : "text-[#C93B2B]"
                          }`}
                        >
                          {passwordStrength.label}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="space-y-2 rounded-[10px] bg-[#FEF2F2] px-3.5 py-3 text-xs font-semibold text-[#C93B2B]"
                  >
                    <p>{submitError}</p>
                    {emailAlreadyExists && (
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => void handleSendPasswordReset()}
                          className="cursor-pointer rounded-md bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#172623] shadow-2xs hover:bg-[#F7F8F7]"
                        >
                          {es ? "Enviar enlace de recuperación" : "Send password reset link"}
                        </button>
                        <button
                          type="button"
                          onClick={onSwitchToSignIn}
                          className="cursor-pointer text-xs font-semibold text-[#D95D24] underline underline-offset-2"
                        >
                          {es ? "Iniciar sesión en su lugar" : "Sign in instead"}
                        </button>
                      </div>
                    )}
                    {resetStatus && (
                      <p
                        className={`pt-1 text-xs font-semibold ${
                          resetStatus.ok ? "text-[#2E6F5E]" : "text-[#C93B2B]"
                        }`}
                      >
                        {resetStatus.text}
                      </p>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={checkingEmail}
                  className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#D95D24] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#C24E1A] disabled:opacity-60"
                >
                  {checkingEmail ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>{es ? "Verificando correo..." : "Checking email..."}</span>
                    </>
                  ) : (
                    <>
                      <span>{es ? "Continuar" : "Continue"}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* STEP 2: NEIGHBOR IDENTITY */}
            {step === 2 && (
              <form onSubmit={handleStep2Continue} className="space-y-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#D95D24]">
                    {es ? "Identidad de Vecino" : "Neighbor Identity"}
                  </p>
                  <h1 className="font-display mt-2 text-3xl font-extrabold tracking-[-0.02em] text-[#172623]">
                    {es ? "¿Cómo te verán tus vecinos?" : "How should neighbors see you?"}
                  </h1>
                  <p className="mt-2 text-sm text-[#585163]">
                    {es
                      ? "Elige un nombre para mostrar, un @usuario único y una biografía corta opcional."
                      : "Choose a display name, a unique @handle, and an optional short bio."}
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label htmlFor="onboard-name" className="block text-xs font-semibold text-[#172623]">
                      {es ? "Nombre para mostrar" : "Display Name"}
                    </label>
                    <input
                      id="onboard-name"
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder={es ? "ej., Jordan Rivera" : "e.g., Jordan Rivera"}
                      className="mt-1.5 h-12 w-full rounded-[10px] border border-[#D2D0D7] bg-[#FFFFFF] px-4 text-sm text-[#172623] placeholder:text-[#716B7A] focus:border-[#D95D24] focus:outline-none focus:ring-2 focus:ring-[#D95D24]/20"
                    />
                  </div>

                  <div>
                    <label htmlFor="onboard-username" className="block text-xs font-semibold text-[#172623]">
                      {es ? "Usuario único" : "Unique Username"}
                    </label>
                    <div className="relative mt-1.5 flex h-12 items-center rounded-[10px] border border-[#D2D0D7] bg-[#FFFFFF] px-3.5 focus-within:border-[#D95D24] focus-within:ring-2 focus-within:ring-[#D95D24]/20">
                      <span className="mr-1 text-sm font-semibold text-[#716B7A]">@</span>
                      <input
                        id="onboard-username"
                        type="text"
                        required
                        value={username}
                        onChange={(e) => setUsername(normalizeUsername(e.target.value))}
                        placeholder="jordan_rivera"
                        className="min-w-0 flex-1 bg-transparent text-sm text-[#172623] placeholder:text-[#716B7A] focus:outline-none"
                      />
                      {usernameStatus === "checking" && (
                        <Loader2 className="h-4 w-4 animate-spin text-[#716B7A]" aria-hidden="true" />
                      )}
                    </div>

                    <div aria-live="polite" className="mt-1.5 min-h-[18px]">
                      {usernameStatus === "available" && (
                        <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#2E6F5E]">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            @{normalizedHandle} {es ? "está disponible" : "is available"}
                          </span>
                        </p>
                      )}
                      {(usernameStatus === "taken" || usernameStatus === "invalid") && (
                        <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#C93B2B]">
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{usernameReason}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <label htmlFor="onboard-bio" className="block text-xs font-semibold text-[#172623]">
                        {es ? "Biografía corta" : "Short Biography"}{" "}
                        <span className="font-normal text-[#716B7A]">
                          ({es ? "Opcional" : "Optional"})
                        </span>
                      </label>
                      <span className="text-[11px] font-medium text-[#716B7A]">
                        {bio.length}/160
                      </span>
                    </div>
                    <textarea
                      ref={bioRef}
                      id="onboard-bio"
                      maxLength={160}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder={
                        es
                          ? "Nuevo vecino de Sunroom en Tampa Bay."
                          : "New Sunroom neighbor in Pasco & Hillsborough."
                      }
                      className="mt-1.5 w-full resize-none rounded-[10px] border border-[#D2D0D7] bg-[#FFFFFF] px-4 py-3 text-sm text-[#172623] placeholder:text-[#716B7A] focus:border-[#D95D24] focus:outline-none focus:ring-2 focus:ring-[#D95D24]/20"
                    />
                  </div>
                </div>

                {/* Live Mini Preview Card */}
                <div className="rounded-xl bg-[#F7F8F7] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#716B7A]">
                    {es ? "Vista previa en Círculos" : "Community Circles Preview"}
                  </p>
                  <div className="mt-2.5 flex items-start gap-3 rounded-lg bg-[#FFFFFF] p-3.5 shadow-2xs">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#D95D24] text-sm font-bold text-white">
                      {(displayName.trim()[0] ?? "J").toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="font-display truncate text-sm font-bold text-[#172623]">
                        {displayName.trim() || "Jordan Rivera"}
                      </p>
                      <p className="text-xs font-medium text-[#2E6F5E]">@{normalizedHandle}</p>
                      <p className="mt-1 text-xs text-[#585163]">
                        {bio.trim() ||
                          (es
                            ? "Nuevo vecino de Sunroom en Tampa Bay."
                            : "New Sunroom neighbor in Pasco & Hillsborough.")}
                      </p>
                    </div>
                  </div>
                </div>

                {submitError && (
                  <p role="alert" className="rounded-[10px] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#C93B2B]">
                    {submitError}
                  </p>
                )}

                <div className="flex items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => goToStep(1)}
                    className="inline-flex h-12 cursor-pointer items-center gap-1.5 rounded-[10px] border border-[#D2D0D7] bg-[#FFFFFF] px-5 text-sm font-semibold text-[#172623] hover:bg-[#F7F8F7]"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>{es ? "Atrás" : "Back"}</span>
                  </button>
                  <button
                    type="submit"
                    disabled={usernameStatus !== "available" || !displayName.trim()}
                    className="inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#D95D24] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#C24E1A] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <span>{es ? "Continuar" : "Continue"}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </form>
            )}

            {/* STEP 3: FEED INTERESTS */}
            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#D95D24]">
                    {es ? "Personaliza tu feed" : "Personalize Your Feed"}
                  </p>
                  <h1 className="font-display mt-2 text-3xl font-extrabold tracking-[-0.02em] text-[#172623]">
                    {es ? "¿Qué te trae a Sunroom?" : "What brings you to Sunroom?"}
                  </h1>
                  <p className="mt-2 text-sm text-[#585163]">
                    {es
                      ? "Elige algunos temas para personalizar tu feed de Tampa Bay."
                      : "Pick a few topics to personalize your Tampa Bay feed."}
                  </p>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  {CATEGORIES.map((cat) => {
                    const selected = interests.includes(cat.key);
                    return (
                      <button
                        key={cat.key}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleInterest(cat.key)}
                        className={`flex cursor-pointer items-start justify-between gap-3 rounded-xl border p-4 text-left transition-all ${
                          selected
                            ? "border-[#D95D24] bg-[#FFF4EE] shadow-2xs"
                            : "border-[#EEEDF2] bg-[#F7F8F7] hover:border-[#D2D0D7]"
                        }`}
                      >
                        <div>
                          <p className="font-display text-sm font-bold text-[#172623]">
                            {es ? cat.labelEs : cat.label}
                          </p>
                          <p className="mt-0.5 text-xs text-[#585163]">
                            {es ? cat.descriptionEs : cat.description}
                          </p>
                        </div>
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            selected
                              ? "border-[#D95D24] bg-[#D95D24] text-white"
                              : "border-[#D2D0D7] bg-[#FFFFFF]"
                          }`}
                        >
                          {selected && <Check className="h-3 w-3" aria-hidden="true" />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="inline-flex h-12 cursor-pointer items-center gap-1.5 rounded-[10px] border border-[#D2D0D7] bg-[#FFFFFF] px-5 text-sm font-semibold text-[#172623] hover:bg-[#F7F8F7]"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>{es ? "Atrás" : "Back"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => goToStep(4)}
                    className="inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#D95D24] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#C24E1A]"
                  >
                    <span>{es ? "Continuar" : "Continue"}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: OPTIONAL CONTEXT & ACCESSIBILITY NEEDS */}
            {step === 4 && (
              <div className="space-y-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#D95D24]">
                      {es ? "Preferencias opcionales" : "Optional Preferences"}
                    </p>
                    <h1 className="font-display mt-2 text-3xl font-extrabold tracking-[-0.02em] text-[#172623]">
                      {es
                        ? "Adapta la accesibilidad y recomendaciones locales"
                        : "Tailor accessibility & local recommendations"}
                    </h1>
                  </div>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void completeSignup(true)}
                    className="mt-2 shrink-0 cursor-pointer text-xs font-semibold text-[#585163] underline underline-offset-2 hover:text-[#172623]"
                  >
                    {es ? "Omitir por ahora" : "Skip for now"}
                  </button>
                </div>

                <div className="flex items-center gap-2.5 rounded-xl bg-[#F7F8F7] px-4 py-3 text-xs text-[#585163]">
                  <Lock className="h-4 w-4 shrink-0 text-[#2E6F5E]" aria-hidden="true" />
                  <span>
                    <strong className="font-semibold text-[#172623]">
                      {es ? "Privado por defecto:" : "Private by default:"}
                    </strong>{" "}
                    {es
                      ? "Estos detalles solo ordenan programas locales y etiquetas de accesibilidad para ti—nunca se comparten públicamente."
                      : "These details only rank local programs and accessibility tags for you—never shared publicly."}
                  </span>
                </div>

                {/* Age Range */}
                <div>
                  <label htmlFor="onboard-age" className="block text-xs font-semibold text-[#172623]">
                    {es ? "Rango de edad" : "Age Range"}{" "}
                    <span className="font-normal text-[#716B7A]">
                      ({es ? "Opcional" : "Optional"})
                    </span>
                  </label>
                  <select
                    id="onboard-age"
                    value={ageRange}
                    onChange={(e) => setAgeRange(e.target.value)}
                    className="mt-1.5 h-12 w-full cursor-pointer rounded-[10px] border border-[#D2D0D7] bg-[#FFFFFF] px-4 text-sm text-[#172623] focus:border-[#D95D24] focus:outline-none focus:ring-2 focus:ring-[#D95D24]/20"
                  >
                    {AGE_RANGES.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {es ? opt.labelEs : opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* I am a... */}
                <div>
                  <p className="text-xs font-semibold text-[#172623]">
                    {es ? "Soy..." : "I am a..."}{" "}
                    <span className="font-normal text-[#716B7A]">
                      ({es ? "Opcional" : "Optional"})
                    </span>
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {AUDIENCE_CHIPS.map((chip) => {
                      const active = audienceTags.includes(chip.value);
                      return (
                        <button
                          key={chip.value}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleMultiExclusive(chip.value, audienceTags, setAudienceTags)}
                          className={`cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                            active
                              ? "bg-[#172623] text-white"
                              : "bg-[#F7F8F7] text-[#3A3247] hover:bg-[#EEEDF2]"
                          }`}
                        >
                          {es ? chip.labelEs : chip.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Accessibility Needs */}
                <div>
                  <p className="text-xs font-semibold text-[#172623]">
                    {es ? "Necesidades de accesibilidad" : "Accessibility Needs"}{" "}
                    <span className="font-normal text-[#716B7A]">
                      ({es ? "Opcional" : "Optional"})
                    </span>
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {ACCESS_NEEDS_CHIPS.map((chip) => {
                      const active = accessNeeds.includes(chip.value);
                      return (
                        <button
                          key={chip.value}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleMultiExclusive(chip.value, accessNeeds, setAccessNeeds)}
                          className={`cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                            active
                              ? "bg-[#2E6F5E] text-white"
                              : "bg-[#F7F8F7] text-[#3A3247] hover:bg-[#EEEDF2]"
                          }`}
                        >
                          {es ? chip.labelEs : chip.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {submitError && (
                  <p role="alert" className="rounded-[10px] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#C93B2B]">
                    {submitError}
                  </p>
                )}

                <div className="flex items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    className="inline-flex h-12 cursor-pointer items-center gap-1.5 rounded-[10px] border border-[#D2D0D7] bg-[#FFFFFF] px-5 text-sm font-semibold text-[#172623] hover:bg-[#F7F8F7]"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>{es ? "Atrás" : "Back"}</span>
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void completeSignup(false)}
                    className="inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#D95D24] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#C24E1A] disabled:opacity-50"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>
                      {submitting
                        ? es
                          ? "Creando tu Sunroom..."
                          : "Creating your Sunroom..."
                        : es
                          ? "Entrar a Sunroom"
                          : "Enter Sunroom"}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
