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
import { ABSTRACT_AVATAR_PRESETS, UserAvatar } from "@/components/brand/UserAvatar";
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
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const rawUrl = String(reader.result ?? "");
      if (!rawUrl) return;
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          const size = 192;
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            updateProfile({ avatar_url: rawUrl, avatar_preset: undefined });
            setAvatarPickerOpen(false);
            return;
          }
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
          updateProfile({ avatar_url: dataUrl, avatar_preset: undefined });
          setAvatarPickerOpen(false);
          setSavedNotice(true);
          setTimeout(() => setSavedNotice(false), 2500);
        } catch {
          updateProfile({ avatar_url: rawUrl, avatar_preset: undefined });
          setAvatarPickerOpen(false);
        }
      };
      img.onerror = () => {
        updateProfile({ avatar_url: rawUrl, avatar_preset: undefined });
        setAvatarPickerOpen(false);
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  }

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

  const isProfileDirty =
    nameInput.trim() !== activeUser.name ||
    bioInput.trim() !== (activeUser.bio ?? "").trim();

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
      {/* Compact Profile Header (clickable PFP for 10 abstract art presets or custom upload) */}
      <section className="relative flex flex-wrap items-center justify-between gap-4 border-b border-[#EEEDF2] pb-6">
        <div className="flex min-w-0 items-center gap-4">
          <button
            type="button"
            onClick={() => setAvatarPickerOpen((p) => !p)}
            aria-expanded={avatarPickerOpen}
            aria-label={es ? "Cambiar foto de perfil" : "Change profile picture"}
            title={es ? "Haz clic para cambiar tu avatar" : "Click to change your avatar"}
            className="group relative shrink-0 cursor-pointer rounded-full focus-visible:outline-offset-2"
          >
            <UserAvatar
              name={activeUser.name}
              userId={activeUser.id}
              username={activeUser.username}
              avatarPreset={activeUser.avatar_preset}
              avatarUrl={activeUser.avatar_url}
              size="lg"
            />
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#1E0A3C] px-2 py-0.5 text-[10px] font-semibold text-white opacity-0 shadow-xs transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              {es ? "Editar" : "Edit"}
            </span>
          </button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#585163]">
                @{activeUser.username ?? "neighbor"}
              </span>
            </div>
            <h1 className="font-display truncate text-2xl font-extrabold tracking-[-0.02em] text-[#1E0A3C] sm:text-3xl">
              {activeUser.name}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOnboardingOpen(true)}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full bg-[#FFF0EB] px-4 text-xs font-semibold text-[#D1410C] transition-colors hover:bg-[#FFDE96]/50"
          >
            <Sliders className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{es ? "Ajustar intereses" : "Tune interests"}</span>
          </button>
          <button
            type="button"
            onClick={logout}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full bg-[#F8F7FA] px-4 text-xs font-semibold text-[#585163] transition-colors hover:bg-[#FEF2F2] hover:text-[#C93638]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{es ? "Cerrar sesión" : "Log out"}</span>
          </button>
        </div>
      </section>

      {avatarPickerOpen && (
        <div
          role="dialog"
          aria-label={es ? "Elegir avatar" : "Choose profile picture"}
          className="rounded-2xl border border-[#EEEDF2] bg-[#FFFFFF] p-5 shadow-[0_12px_32px_rgba(30,10,60,0.12)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
            <div>
              <h2 className="font-display text-sm font-bold text-[#1E0A3C]">
                {es ? "Elige tu avatar o sube una foto" : "Choose abstract art or upload a photo"}
              </h2>
              <p className="text-xs text-[#585163]">
                {es ? "10 diseños geométricos o tu propia imagen." : "Pick from 10 geometric art styles or upload your own."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAvatarPickerOpen(false)}
              className="cursor-pointer rounded-full bg-[#F8F7FA] px-3 py-1 text-xs font-semibold text-[#585163] hover:text-[#1E0A3C]"
            >
              {es ? "Cerrar" : "Done"}
            </button>
          </div>

          <div className="grid grid-cols-5 gap-3 sm:grid-cols-10">
            {ABSTRACT_AVATAR_PRESETS.map((preset) => {
              const selected = !activeUser.avatar_url && activeUser.avatar_preset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  title={preset.label}
                  aria-label={preset.label}
                  aria-pressed={selected}
                  onClick={() => {
                    updateProfile({ avatar_preset: preset.id, avatar_url: undefined });
                    setAvatarPickerOpen(false);
                  }}
                  className={`flex cursor-pointer items-center justify-center rounded-full p-0.5 transition-transform hover:scale-105 ${
                    selected ? "ring-2 ring-[#D1410C] ring-offset-2" : ""
                  }`}
                >
                  <UserAvatar name={activeUser.name} avatarPreset={preset.id} size="md" />
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#EEEDF2] pt-3.5">
            <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-full bg-[#FFF0EB] px-4 text-xs font-semibold text-[#D1410C] hover:bg-[#FFDE96]/50">
              <span>{es ? "Subir foto propia" : "Upload your own photo"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="sr-only"
              />
            </label>
            {(activeUser.avatar_url || activeUser.avatar_preset) && (
              <button
                type="button"
                onClick={() => {
                  updateProfile({ avatar_url: undefined, avatar_preset: undefined });
                  setAvatarPickerOpen(false);
                }}
                className="min-h-[38px] cursor-pointer rounded-full px-3 text-xs font-semibold text-[#585163] hover:bg-[#F8F7FA] hover:text-[#1E0A3C]"
              >
                {es ? "Restablecer predeterminado" : "Reset to default"}
              </button>
            )}
          </div>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[200px_1fr] lg:items-start">
        {/* Sticky Section Nav on Desktop */}
        <nav aria-label="Account settings sections" className="hidden space-y-1 lg:sticky lg:top-24 lg:block">
          {[
            { href: "#sec-profile", label: es ? "Perfil" : "Profile" },
            { href: "#sec-interests", label: es ? "Intereses" : "Interests" },
            { href: "#sec-accessibility", label: es ? "Accesibilidad" : "Accessibility" },
            { href: "#sec-privacy", label: es ? "Privacidad" : "Privacy" },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="block rounded-full px-3.5 py-2 text-sm font-semibold text-[#585163] transition-colors hover:bg-[#FFF0EB] hover:text-[#D1410C]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="space-y-8">
          {/* Section 1: Profile */}
          <section id="sec-profile" className="scroll-mt-24 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[#1E0A3C]">
                  {es ? "Perfil" : "Profile"}
                </h2>
                <p className="text-xs text-[#585163]">
                  {es ? "Cómo te ven tus vecinos." : "How neighbors see you."}
                </p>
              </div>
              {savedNotice && (
                <span
                  role="status"
                  className="inline-flex items-center gap-1 rounded-full bg-[#F6FFEA] px-3 py-1 text-xs font-semibold text-[#0F766E]"
                >
                  <Check className="h-3 w-3" aria-hidden="true" />
                  <span>{es ? "Guardado" : "Saved"}</span>
                </span>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="acc-name" className="block text-xs font-semibold text-[#1E0A3C]">
                  {es ? "Nombre" : "Display name"}
                </label>
                <input
                  id="acc-name"
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#D2D0D7] bg-[#FFFFFF] px-3.5 text-sm text-[#1E0A3C] focus:border-[#D1410C] focus:outline-none focus:ring-2 focus:ring-[#D1410C]/20"
                />
              </div>
              <div>
                <label htmlFor="acc-age" className="block text-xs font-semibold text-[#1E0A3C]">
                  {es ? "Grupo de edad (opcional)" : "Age range (optional)"}
                </label>
                <select
                  id="acc-age"
                  value={activeUser.age_range}
                  onChange={(e) => updateProfile({ age_range: e.target.value })}
                  className="mt-1.5 h-11 w-full cursor-pointer rounded-xl border border-[#D2D0D7] bg-[#FFFFFF] px-3 py-0 text-sm leading-none text-[#1E0A3C] focus:border-[#D1410C] focus:outline-none focus:ring-2 focus:ring-[#D1410C]/20"
                >
                  {AGE_RANGES.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="acc-bio" className="block text-xs font-semibold text-[#1E0A3C]">
                {es ? "Biografía corta" : "Short bio"}
              </label>
              <input
                id="acc-bio"
                type="text"
                value={bioInput}
                onChange={(e) => setBioInput(e.target.value)}
                placeholder={es ? "Cuéntale a tus vecinos qué te gusta..." : "Share your town or what you enjoy..."}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#D2D0D7] bg-[#FFFFFF] px-3.5 text-sm text-[#1E0A3C] placeholder:text-[#585163] focus:border-[#D1410C] focus:outline-none focus:ring-2 focus:ring-[#D1410C]/20"
              />
            </div>

            {isProfileDirty && (
              <div className="flex items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    updateProfile({ name: nameInput.trim() || activeUser.name, bio: bioInput.trim() });
                    setSavedNotice(true);
                    setTimeout(() => setSavedNotice(false), 2500);
                  }}
                  className="min-h-[40px] cursor-pointer rounded-full bg-[#D1410C] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#B8380A]"
                >
                  {es ? "Guardar cambios" : "Save changes"}
                </button>
              </div>
            )}
          </section>

          {/* Section 2: Interests */}
          <section id="sec-interests" className="scroll-mt-24 space-y-4 border-t border-[#EEEDF2] pt-7">
            <div>
              <h2 className="font-display text-lg font-bold text-[#1E0A3C]">
                {es ? "Intereses" : "Interests"}
              </h2>
              <p className="text-xs text-[#585163]">
                {es
                  ? "Los cambios ordenan tu tablero al instante."
                  : "Updates rank your Discover board right away."}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const active = activeUser.interests.includes(cat.key);
                return (
                  <button
                    key={cat.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleCategory(cat.key)}
                    className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-[#D1410C] text-white"
                        : "bg-[#F8F7FA] text-[#3A3247] hover:bg-[#FFF0EB]"
                    }`}
                  >
                    {active && <Check className="h-3 w-3" aria-hidden="true" />}
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-2">
              <p className="text-xs font-semibold text-[#1E0A3C]">
                {es ? "Soy... (opcional)" : "I am a... (optional)"}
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
                      className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors ${
                        active
                          ? "bg-[#1E0A3C] text-white"
                          : "bg-[#F8F7FA] text-[#3A3247] hover:bg-[#FFF0EB]"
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

          {/* Section 3: Accessibility */}
          <section id="sec-accessibility" className="scroll-mt-24 space-y-3 border-t border-[#EEEDF2] pt-7">
            <h2 className="font-display text-lg font-bold text-[#1E0A3C]">
              {es ? "Accesibilidad" : "Accessibility"}
            </h2>
            <p className="text-xs text-[#585163]">
              {es
                ? "Destaca eventos con estas opciones."
                : "Highlight events that match these access needs."}
            </p>
            <div className="flex flex-wrap gap-2">
              {ACCESS_NEEDS_CHIPS.map((chip) => {
                const active = activeUser.access_needs.includes(chip.value);
                return (
                  <button
                    key={chip.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleAccess(chip.value)}
                    className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-[#FFF0EB] text-[#D1410C] ring-1 ring-[#D1410C]/30"
                        : "bg-[#F8F7FA] text-[#3A3247] hover:bg-[#FFF0EB]"
                    }`}
                  >
                    {active && <Check className="h-3 w-3" aria-hidden="true" />}
                    <span>{chip.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Section 4: Privacy (inline reassurance, no boxed card) */}
          <section id="sec-privacy" className="scroll-mt-24 space-y-2 border-t border-[#EEEDF2] pt-7">
            <h2 className="font-display text-lg font-bold text-[#1E0A3C]">
              {es ? "Privacidad" : "Privacy"}
            </h2>
            <p className="flex flex-wrap items-center gap-1.5 text-sm text-[#585163]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#0F766E]" aria-hidden="true" />
              <span>
                {es ? (
                  <>
                    Private by default: tus eventos guardados son privados hasta que decidas compartirlos en{" "}
                    <Link href="/my-stuff" className="font-semibold text-[#D1410C] hover:underline">
                      Mis Guardados
                    </Link>
                    .
                  </>
                ) : (
                  <>
                    Private by default: your saved events and RSVPs stay private unless you share them in{" "}
                    <Link href="/my-stuff" className="font-semibold text-[#D1410C] hover:underline">
                      My Stuff
                    </Link>
                    .
                  </>
                )}
              </span>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
