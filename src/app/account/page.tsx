"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Award,
  Check,
  Eye,
  EyeOff,
  LogIn,
  LogOut,
  ShieldCheck,
  Sliders,
  Sparkles,
  Users,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useSunroom } from "@/context/SunroomContext";
import { SunroomLogo } from "@/components/brand/SunroomLogo";
import { AccessibilityControls } from "@/components/layout/AccessibilityControls";
import { DEMO_ACCOUNTS } from "@/data/demo-seed";
import {
  ACCESS_NEEDS_CHIPS,
  AGE_RANGES,
  AUDIENCE_CHIPS,
  CATEGORIES,
} from "@/lib/constants";
import type { CategoryKey } from "@/types/sunroom";
import { SignupOnboardingFlow } from "@/components/onboarding/SignupOnboardingFlow";
import { requestPasswordReset } from "@/lib/data-client";

export default function AccountPage() {
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const {
    activeUser,
    isAuthenticated,
    loginWithCredentials,
    logout,
    updateProfile,
    setOnboardingOpen,
    setSignupFlowActive,
    locale,
  } = useSunroom();
  const es = locale === "es";

  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mode = new URLSearchParams(window.location.search).get("mode");
    if (mode === "signup" || mode === "signin") {
      setAuthMode(mode);
    }
  }, []);

  useEffect(() => {
    setSignupFlowActive(!isAuthenticated);
    return () => setSignupFlowActive(false);
  }, [isAuthenticated, setSignupFlowActive]);

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [signingInDemo, setSigningInDemo] = useState<string | null>(null);
  const [resetMessage, setResetMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const [nameInput, setNameInput] = useState(activeUser.name);
  const [bioInput, setBioInput] = useState(activeUser.bio ?? "");

  useEffect(() => {
    setNameInput(activeUser.name);
    setBioInput(activeUser.bio ?? "");
  }, [activeUser.id, activeUser.name, activeUser.bio]);

  async function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await loginWithCredentials(identifier, password);
    if (!res.ok) {
      setLoginError(res.error ?? "Sign-in failed.");
      return;
    }
    setLoginError(null);
    const cleanId = identifier.trim().toLowerCase();
    setIdentifier("");
    setPassword("");
    if (cleanId === "sunroom_admin") {
      router.push("/admin");
    } else {
      router.push("/");
    }
  }

  async function handleDemoSignIn(username: string, pass: string) {
    setSigningInDemo(username);
    setLoginError(null);
    const res = await loginWithCredentials(username, pass);
    setSigningInDemo(null);
    if (!res.ok) {
      setLoginError(res.error ?? "Demo sign-in failed.");
      return;
    }
    router.push("/");
  }

  function toggleCategory(cat: CategoryKey) {
    const next = activeUser.interests.includes(cat)
      ? activeUser.interests.filter((c) => c !== cat)
      : [...activeUser.interests, cat];
    updateProfile({ interests: next });
  }

  function toggleAudience(val: string) {
    if (val === "prefer_not_to_say") {
      updateProfile({ audience_tags: ["prefer_not_to_say"] });
      return;
    }
    const base = activeUser.audience_tags.filter((x) => x !== "prefer_not_to_say");
    const next = base.includes(val) ? base.filter((x) => x !== val) : [...base, val];
    updateProfile({ audience_tags: next });
  }

  function toggleAccess(val: string) {
    if (val === "prefer_not_to_say") {
      updateProfile({ access_needs: ["prefer_not_to_say"] });
      return;
    }
    const base = activeUser.access_needs.filter((x) => x !== "prefer_not_to_say");
    const next = base.includes(val) ? base.filter((x) => x !== val) : [...base, val];
    updateProfile({ access_needs: next });
  }

  if (!isAuthenticated && authMode === "signup") {
    return (
      <SignupOnboardingFlow
        onSwitchToSignIn={() => {
          setAuthMode("signin");
          setLoginError(null);
        }}
      />
    );
  }

  if (!isAuthenticated) {
    const judgeAccount = DEMO_ACCOUNTS[0];
    const neighborAccounts = DEMO_ACCOUNTS.slice(1);

    return (
      <div className="min-h-dvh bg-[#FFFFFF] text-[#172623]">
        {/* Distraction-Free Editorial Top Bar (Matches Sign Up) */}
        <header className="sticky top-0 z-30 bg-[#FFFFFF]/95 backdrop-blur-xs">
          <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
            <Link href="/" aria-label="Sunroom Home" className="shrink-0">
              <SunroomLogo size="sm" />
            </Link>

            <span className="hidden text-xs font-semibold tracking-wide text-[#585163] sm:inline">
              {es ? "Acceso de Vecinos" : "Member Sign In"}
            </span>

            <div className="flex items-center gap-2">
              <AccessibilityControls />
              <button
                type="button"
                onClick={() => {
                  setAuthMode("signup");
                  setLoginError(null);
                }}
                className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold text-[#172623] transition-colors hover:bg-[#F7F8F7] hover:text-[#D95D24]"
              >
                {es ? "Crear Cuenta" : "Sign Up"}
              </button>
            </div>
          </div>

          <div className="h-[2px] w-full bg-[#EEEDF2]">
            <div className="h-full w-full bg-[#D95D24]" />
          </div>
        </header>

        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reducedMotion ? 0.12 : 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="grid gap-10 lg:grid-cols-12 lg:items-start"
          >
            {/* Left Column: Clean Editorial Sign-In Form */}
            <section className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#D95D24]">
                {es ? "Bienvenido de Nuevo" : "Welcome Back"}
              </p>
              <h1 className="font-display mt-2 text-3xl font-extrabold tracking-[-0.02em] text-[#172623] sm:text-4xl">
                {es ? "Iniciar sesión en Sunroom" : "Sign in to Sunroom"}
              </h1>
              <p className="mt-2 text-sm text-[#585163]">
                {es
                  ? "Inicia sesión para personalizar tu calendario en 6 condados, guardar eventos en privado y enviar mensajes."
                  : "Sign in to personalize your 6-county Tampa Bay feed, save private RSVPs, and message event groups."}
              </p>

              <form onSubmit={handleLoginSubmit} className="mt-7 space-y-4">
                <div>
                  <label htmlFor="login-username" className="block text-xs font-semibold text-[#172623]">
                    {es ? "Usuario o Correo Electrónico" : "Username or Email"}
                  </label>
                  <input
                    id="login-username"
                    name="username"
                    type="text"
                    required
                    autoComplete="username"
                    spellCheck={false}
                    autoCapitalize="none"
                    enterKeyHint="next"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={es ? "tu@ejemplo.com o usuario" : "you@example.com or username"}
                    className="mt-1.5 h-12 w-full rounded-[10px] border border-[#D2D0D7] bg-[#FFFFFF] px-4 text-sm text-[#172623] placeholder:text-[#716B7A] focus:border-[#D95D24] focus:outline-none focus:ring-2 focus:ring-[#D95D24]/20"
                  />
                </div>

                <div>
                  <label htmlFor="login-password" className="block text-xs font-semibold text-[#172623]">
                    {es ? "Contraseña" : "Password"}
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="login-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      enterKeyHint="done"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={es ? "Ingresa tu contraseña" : "Enter password"}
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
                </div>

                {loginError && (
                  <p role="alert" className="rounded-[10px] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#C93638]">
                    {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#D95D24] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#B8380A]"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  <span>{es ? "Iniciar Sesión" : "Sign In"}</span>
                </button>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await requestPasswordReset(identifier);
                      setResetMessage({ ok: res.ok, text: res.message });
                    }}
                    className="cursor-pointer font-semibold text-[#585163] underline underline-offset-2 hover:text-[#D95D24]"
                  >
                    {es ? "¿Olvidaste tu contraseña? Enviar enlace" : "Forgot password? Send reset link"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("signup");
                      setLoginError(null);
                    }}
                    className="cursor-pointer font-semibold text-[#D95D24] hover:underline"
                  >
                    {es ? "¿Nuevo en Sunroom? Crear cuenta →" : "New to Sunroom? Create account →"}
                  </button>
                </div>

                {resetMessage && (
                  <p
                    role="status"
                    className={`rounded-[10px] px-3.5 py-2.5 text-xs font-semibold ${
                      resetMessage.ok ? "bg-[#ECFDF5] text-[#0F766E]" : "bg-[#FEF2F2] text-[#C93638]"
                    }`}
                  >
                    {resetMessage.text}
                  </p>
                )}
              </form>
            </section>

            {/* Right Column: Clean FBLA Judge Note + 5 Interconnected Accounts */}
            <aside className="space-y-4 lg:col-span-6">
              {judgeAccount && (
                <div className="rounded-2xl border border-[#F5D0BC] bg-[#FFF8F4] p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#D95D24] text-white">
                        <Award className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#D95D24]">
                          {es ? "Nota para Jueces de FBLA" : "Note for FBLA Judges"}
                        </p>
                        <h2 className="font-display text-base font-bold text-[#1E0A3C]">
                          {es ? `Cuenta Recomendada: @${judgeAccount.username}` : `Recommended Account: @${judgeAccount.username}`}
                        </h2>
                      </div>
                    </div>
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed text-[#3A3247]">
                    {es ? "Inicia sesión con " : "Sign in with "}
                    <code className="rounded bg-white px-1.5 py-0.5 font-mono font-semibold text-[#1E0A3C]">
                      {judgeAccount.username}
                    </code>{" "}
                    ({es ? "contraseña" : "password"}:{" "}
                    <code className="rounded bg-white px-1.5 py-0.5 font-mono font-semibold text-[#1E0A3C]">
                      {judgeAccount.password}
                    </code>
                    ){" "}
                    {es
                      ? "para explorar amistades conectadas, conversaciones activas, 3 grupos comunitarios y tableros compartidos en la pestaña "
                      : "to explore pre-connected friendships, active conversations, 3 community groups, and shared event boards in the "}
                    <strong className="font-semibold text-[#1E0A3C]">{es ? "Comunidad" : "Social"}</strong>
                    {es ? "." : " tab."}
                  </p>

                  <button
                    type="button"
                    disabled={signingInDemo === judgeAccount.username}
                    onClick={() => void handleDemoSignIn(judgeAccount.username, judgeAccount.password)}
                    className="mt-4 inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#1E0A3C] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#31155B] disabled:opacity-60"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#FFDE96]" aria-hidden="true" />
                    <span>
                      {signingInDemo === judgeAccount.username
                        ? es
                          ? "Iniciando sesión..."
                          : "Signing in..."
                        : es
                          ? "Entrar en un clic como Juez FBLA"
                          : "One-Click Sign In as FBLA Judge"}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}

              <div className="rounded-2xl border border-[#EEEDF2] bg-[#F8F7FA] p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display flex items-center gap-2 text-sm font-bold text-[#1E0A3C]">
                    <Users className="h-4 w-4 text-[#D95D24]" aria-hidden="true" />
                    <span>{es ? "4 Perfiles de Vecinos Conectados" : "4 Interconnected Neighbor Profiles"}</span>
                  </h2>
                  <span className="text-[11px] font-medium text-[#585163]">
                    {es ? "Clic para cambiar" : "Click to switch perspective"}
                  </span>
                </div>

                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {neighborAccounts.map((acc) => (
                    <button
                      key={acc.user.id}
                      type="button"
                      disabled={signingInDemo === acc.username}
                      onClick={() => void handleDemoSignIn(acc.username, acc.password)}
                      className="group flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#EEEDF2] bg-[#FFFFFF] p-3 text-left transition-all hover:border-[#D95D24]/40 hover:shadow-xs disabled:opacity-60"
                    >
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                        style={{
                          backgroundColor: acc.user.avatar_color,
                          color:
                            acc.user.avatar_color === "#C93638" || acc.user.avatar_color === "#D1410C"
                              ? "#FFFFFF"
                              : "#1E0A3C",
                        }}
                        aria-hidden="true"
                      >
                        {acc.user.name[0]}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-[#1E0A3C] group-hover:text-[#D95D24]">
                          {acc.user.name}
                        </p>
                        <p className="truncate text-[11px] font-medium text-[#585163]">
                          {acc.personaLabel}
                        </p>
                        <p className="mt-1 truncate font-mono text-[10px] text-[#716B7A]">
                          @{acc.username} · {acc.password}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </aside>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
      {/* Clean Minimal Profile Header Card */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#EEEDF2] bg-[#FFFFFF] p-5 shadow-[0_2px_10px_rgba(30,10,60,0.03)] sm:p-6">
        <div className="flex min-w-0 items-center gap-4">
          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-xl font-bold ring-2 ring-[#FFF0EB]"
            style={{
              backgroundColor: activeUser.avatar_color,
              color:
                activeUser.avatar_color === "#C93638" ||
                activeUser.avatar_color === "#D1410C" ||
                activeUser.avatar_color === "#D95D24"
                  ? "#FFFFFF"
                  : "#1E0A3C",
            }}
            aria-hidden="true"
          >
            {activeUser.name[0]}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#D1410C]">
                @{activeUser.username ?? "neighbor"}
              </span>
              {activeUser.email && (
                <span className="truncate text-xs text-[#716B7A]">· {activeUser.email}</span>
              )}
            </div>
            <h1 className="font-display truncate text-2xl font-extrabold tracking-[-0.02em] text-[#1E0A3C] sm:text-3xl">
              {activeUser.name}
            </h1>
            {activeUser.bio && (
              <p className="mt-0.5 line-clamp-2 text-sm text-[#585163]">{activeUser.bio}</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOnboardingOpen(true)}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[10px] border border-[#D2D0D7] bg-[#FFFFFF] px-3.5 text-xs font-semibold text-[#1E0A3C] transition-colors hover:bg-[#F8F7FA]"
          >
            <Sliders className="h-3.5 w-3.5 text-[#D1410C]" aria-hidden="true" />
            <span>{es ? "Ajustar Intereses" : "Tune Interests"}</span>
          </button>
          <button
            type="button"
            onClick={logout}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[10px] border border-[#EEEDF2] bg-[#F8F7FA] px-3.5 text-xs font-semibold text-[#585163] transition-colors hover:border-[#FECACA] hover:bg-[#FEF2F2] hover:text-[#C93638]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{es ? "Cerrar Sesión" : "Log Out"}</span>
          </button>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Main Column: Two Clean Minimal Cards (Profile + Preferences) */}
        <div className="space-y-6 lg:col-span-8">
          {/* Card 1: Basic Profile */}
          <section className="rounded-2xl border border-[#EEEDF2] bg-[#FFFFFF] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 border-b border-[#EEEDF2] pb-3.5">
              <div>
                <h2 className="font-display text-base font-bold text-[#1E0A3C]">
                  {es ? "Perfil Vecinal" : "Profile Details"}
                </h2>
                <p className="text-xs text-[#585163]">
                  {es
                    ? "Cómo te ven tus amigos y grupos locales."
                    : "How friends and neighborhood groups see you."}
                </p>
              </div>
              {savedNotice && (
                <span
                  role="status"
                  className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2.5 py-1 text-[11px] font-semibold text-[#0F766E]"
                >
                  <Check className="h-3 w-3" aria-hidden="true" />
                  <span>{es ? "Guardado" : "Saved"}</span>
                </span>
              )}
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="acc-name" className="block text-xs font-semibold text-[#1E0A3C]">
                  {es ? "Nombre" : "Display Name"}
                </label>
                <input
                  id="acc-name"
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-[10px] border border-[#D2D0D7] bg-[#FFFFFF] px-3.5 text-sm text-[#1E0A3C] focus:border-[#D95D24] focus:outline-none focus:ring-2 focus:ring-[#D95D24]/20"
                />
              </div>
              <div>
                <label htmlFor="acc-age" className="block text-xs font-semibold text-[#1E0A3C]">
                  {es ? "Grupo de Edad (Opcional)" : "Age Range (Optional)"}
                </label>
                <select
                  id="acc-age"
                  value={activeUser.age_range}
                  onChange={(e) => updateProfile({ age_range: e.target.value })}
                  className="mt-1.5 h-11 w-full cursor-pointer rounded-[10px] border border-[#D2D0D7] bg-[#FFFFFF] px-3 text-sm text-[#1E0A3C] focus:border-[#D95D24] focus:outline-none focus:ring-2 focus:ring-[#D95D24]/20"
                >
                  {AGE_RANGES.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="acc-bio" className="block text-xs font-semibold text-[#1E0A3C]">
                {es ? "Biografía Corta" : "Short Bio"}
              </label>
              <input
                id="acc-bio"
                type="text"
                value={bioInput}
                onChange={(e) => setBioInput(e.target.value)}
                placeholder={es ? "Cuéntale a tus vecinos qué te gusta..." : "Share a quick note with neighbors..."}
                className="mt-1.5 h-11 w-full rounded-[10px] border border-[#D2D0D7] bg-[#FFFFFF] px-3.5 text-sm text-[#1E0A3C] placeholder:text-[#716B7A] focus:border-[#D95D24] focus:outline-none focus:ring-2 focus:ring-[#D95D24]/20"
              />
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#EEEDF2] pt-4">
              <Link href="/" className="text-xs font-semibold text-[#D1410C] hover:underline">
                {es ? "Ver inicio actualizado →" : "View updated feed →"}
              </Link>
              <button
                type="button"
                onClick={() => {
                  updateProfile({ name: nameInput.trim() || activeUser.name, bio: bioInput.trim() });
                  setSavedNotice(true);
                  setTimeout(() => setSavedNotice(false), 2500);
                }}
                className="h-10 cursor-pointer rounded-[10px] bg-[#D1410C] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#B8380A]"
              >
                {es ? "Guardar Perfil" : "Save Profile"}
              </button>
            </div>
          </section>

          {/* Card 2: Feed & Accessibility Preferences */}
          <section className="space-y-5 rounded-2xl border border-[#EEEDF2] bg-[#FFFFFF] p-5 sm:p-6">
            <div className="border-b border-[#EEEDF2] pb-3.5">
              <h2 className="font-display text-base font-bold text-[#1E0A3C]">
                {es ? "Preferencias de Feed y Accesibilidad" : "Feed & Accessibility Preferences"}
              </h2>
              <p className="text-xs text-[#585163]">
                {es
                  ? "Los cambios se aplican al instante para ordenar tu feed."
                  : "Updates apply immediately to rank your 6-county Discover feed."}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#1E0A3C]">
                {es ? "Intereses" : "Interests"}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => {
                  const active = activeUser.interests.includes(cat.key);
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleCategory(cat.key)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? "bg-[#D1410C] text-white"
                          : "bg-[#F8F7FA] text-[#3A3247] hover:bg-[#EEEDF2]"
                      }`}
                    >
                      {active && <Check className="h-3 w-3" aria-hidden="true" />}
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[#EEEDF2] pt-4">
              <p className="text-xs font-semibold text-[#1E0A3C]">
                {es ? "Soy... (Opcional)" : "I am a... (Optional)"}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {AUDIENCE_CHIPS.map((chip) => {
                  const active = activeUser.audience_tags.includes(chip.value);
                  return (
                    <button
                      key={chip.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleAudience(chip.value)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? "bg-[#1E0A3C] text-white"
                          : "bg-[#F8F7FA] text-[#3A3247] hover:bg-[#EEEDF2]"
                      }`}
                    >
                      {active && <Check className="h-3 w-3" aria-hidden="true" />}
                      <span>{chip.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[#EEEDF2] pt-4">
              <p className="text-xs font-semibold text-[#1E0A3C]">
                {es ? "Necesidades de Accesibilidad (Opcional)" : "Accessibility Needs (Optional)"}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {ACCESS_NEEDS_CHIPS.map((chip) => {
                  const active = activeUser.access_needs.includes(chip.value);
                  return (
                    <button
                      key={chip.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleAccess(chip.value)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? "bg-[#FFF0EB] text-[#D1410C] ring-1 ring-[#D1410C]/30"
                          : "bg-[#F8F7FA] text-[#3A3247] hover:bg-[#EEEDF2]"
                      }`}
                    >
                      {active && <Check className="h-3 w-3" aria-hidden="true" />}
                      <span>{chip.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

        {/* Right Sidebar: Compact Privacy & Quick Links */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="space-y-3 rounded-2xl border border-[#EEEDF2] bg-[#F8F7FA] p-5">
            <h2 className="font-display flex items-center gap-2 text-base font-bold text-[#1E0A3C]">
              <ShieldCheck className="h-4.5 w-4.5 text-[#0F766E]" aria-hidden="true" />
              <span>{es ? "Privacidad por Defecto" : "Private by Default"}</span>
            </h2>
            <p className="text-xs leading-relaxed text-[#585163]">
              {es ? (
                <>
                  Tus eventos guardados son{" "}
                  <strong className="font-semibold text-[#1E0A3C]">Privados</strong> por defecto.
                  Compártelos con amigos o grupos desde{" "}
                  <Link href="/my-stuff" className="font-semibold text-[#D1410C] hover:underline">
                    Mis Guardados
                  </Link>{" "}
                  o{" "}
                  <Link href="/social" className="font-semibold text-[#D1410C] hover:underline">
                    Comunidad
                  </Link>
                  .
                </>
              ) : (
                <>
                  Your saved events and RSVPs default to{" "}
                  <strong className="font-semibold text-[#1E0A3C]">Private</strong>. Share individual pins
                  with friends or groups anytime from{" "}
                  <Link href="/my-stuff" className="font-semibold text-[#D1410C] hover:underline">
                    My Stuff
                  </Link>{" "}
                  or{" "}
                  <Link href="/social" className="font-semibold text-[#D1410C] hover:underline">
                    Social
                  </Link>
                  .
                </>
              )}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
