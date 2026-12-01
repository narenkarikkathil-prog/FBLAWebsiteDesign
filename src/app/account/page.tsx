"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, LogIn, LogOut, ShieldCheck, Sliders, Sparkles } from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";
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
    setSignupFlowActive(!isAuthenticated && authMode === "signup");
    return () => setSignupFlowActive(false);
  }, [isAuthenticated, authMode, setSignupFlowActive]);

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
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

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
      {!isAuthenticated ? (
        <div className="grid gap-10 lg:grid-cols-12">
          <section className="lg:col-span-6">
            <div className="flex items-center justify-between gap-2 border-b border-[#EEEDF2] pb-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#D1410C]">
                Welcome Back
              </p>
              <div className="inline-flex rounded-lg bg-[#F8F7FA] p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("signin");
                    setLoginError(null);
                  }}
                  className="cursor-pointer rounded-md bg-[#FFFFFF] px-3 py-1 text-[#1E0A3C] shadow-xs"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("signup");
                    setLoginError(null);
                  }}
                  className="cursor-pointer rounded-md px-3 py-1 text-[#585163] hover:text-[#1E0A3C]"
                >
                  Sign Up
                </button>
              </div>
            </div>

            <h1 className="font-display mt-4 text-3xl font-extrabold tracking-[-0.02em] text-[#1E0A3C]">
              {es ? "Iniciar sesión en Sunroom" : "Sign in to Sunroom"}
            </h1>
            <p className="mt-2 text-sm text-[#585163]">
              {es
                ? "Inicia sesión para personalizar tu calendario en 6 condados, guardar eventos en privado y enviar mensajes."
                : "Sign in to personalize your 6-county Tampa Bay feed, save private RSVPs, and message event groups."}
            </p>

            <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="login-username" className="block text-xs font-semibold text-[#1E0A3C]">
                  Username or Email
                </label>
                <input
                  id="login-username"
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="you@example.com or username"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] px-3.5 text-sm text-[#1E0A3C]"
                />
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-semibold text-[#1E0A3C]">
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] px-3.5 text-sm text-[#1E0A3C]"
                />
              </div>

              {loginError && (
                <p role="alert" className="rounded-lg bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#C93638]">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#D1410C] px-5 text-sm font-semibold text-white hover:bg-[#B8380A]"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>Sign In</span>
              </button>

              <div className="flex items-center justify-between pt-1 text-xs">
                <button
                  type="button"
                  onClick={async () => {
                    const res = await requestPasswordReset(identifier);
                    setResetMessage({ ok: res.ok, text: res.message });
                  }}
                  className="cursor-pointer font-semibold text-[#585163] underline underline-offset-2 hover:text-[#D1410C]"
                >
                  Forgot password? Send reset link
                </button>
              </div>

              {resetMessage && (
                <p
                  role="status"
                  className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                    resetMessage.ok ? "bg-[#ECFDF5] text-[#0F766E]" : "bg-[#FEF2F2] text-[#C93638]"
                  }`}
                >
                  {resetMessage.text}
                </p>
              )}
            </form>
          </section>

          <section className="rounded-xl bg-[#F8F7FA] p-6 sm:p-8 lg:col-span-6">
            <h2 className="font-display flex items-center gap-2 text-xl font-bold text-[#1E0A3C]">
              <Sparkles className="h-5 w-5 text-[#D1410C]" aria-hidden="true" />
              <span>What You Get with a Sunroom Account</span>
            </h2>
            <p className="mt-1.5 text-sm text-[#585163]">
              Everything in Sunroom is built around resident privacy, accessibility, and local connection.
            </p>

            <ul className="mt-5 space-y-3 text-sm text-[#3A3247]">
              <li className="rounded-xl bg-[#FFFFFF] p-4 shadow-2xs">
                <strong className="font-display text-base text-[#1E0A3C]">Personalized 6-County Feed</strong>
                <p className="mt-1 text-xs text-[#585163]">
                  Events and volunteer opportunities are ranked by your interests, accessibility needs, and preferred counties.
                </p>
              </li>
              <li className="rounded-xl bg-[#FFFFFF] p-4 shadow-2xs">
                <strong className="font-display text-base text-[#1E0A3C]">Private-by-Default Saves &amp; Printable Guide</strong>
                <p className="mt-1 text-xs text-[#585163]">
                  Bookmark or RSVP to events privately, export `.ics` calendar files, or print your neighborhood guide.
                </p>
              </li>
              <li className="rounded-xl bg-[#FFFFFF] p-4 shadow-2xs">
                <strong className="font-display text-base text-[#1E0A3C]">Neighborhood Circles &amp; Event Groups</strong>
                <p className="mt-1 text-xs text-[#585163]">
                  Create your own event groups with friends and coordinate local outings together.
                </p>
              </li>
            </ul>
          </section>
        </div>
      ) : (
        /* Signed In: Clean Profile Header Banner + Two-Column Settings Grid */
        <>
          <section className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EEEDF2] pb-6">
            <div className="flex items-center gap-4">
              <div
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-xl font-bold"
                style={{
                  backgroundColor: activeUser.avatar_color,
                  color:
                    activeUser.avatar_color === "#C93638" || activeUser.avatar_color === "#D1410C" || activeUser.avatar_color === "#D95D24"
                      ? "#FFFFFF"
                      : "#1E0A3C",
                }}
                aria-hidden="true"
              >
                {activeUser.name[0]}
              </div>
              <div>
                <p className="text-xs font-semibold text-[#D1410C]">
                  @{activeUser.username ?? "neighbor"}
                </p>
                <h1 className="font-display text-2xl font-extrabold tracking-[-0.02em] text-[#1E0A3C] sm:text-3xl">
                  {activeUser.name}
                </h1>
                {activeUser.bio && <p className="mt-0.5 text-sm text-[#585163]">{activeUser.bio}</p>}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setOnboardingOpen(true)}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#1E0A3C] transition-colors hover:bg-[#F8F7FA]"
              >
                <Sliders className="h-3.5 w-3.5 text-[#D1410C]" aria-hidden="true" />
                <span>Run Interest Transition</span>
              </button>
              <button
                type="button"
                onClick={logout}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg px-4 text-xs font-semibold text-[#585163] transition-colors hover:bg-[#FEF2F2] hover:text-[#C93638]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Log Out</span>
              </button>
            </div>
          </section>

          <div className="grid gap-10 lg:grid-cols-12">
            {/* Main Column: Account & Feed Settings */}
            <section className="space-y-6 lg:col-span-8">
              <div>
                <h2 className="font-display text-xl font-bold text-[#1E0A3C]">
                  Account &amp; Feed Settings
                </h2>
                <p className="mt-1 text-xs text-[#585163]">
                  Changes automatically re-order your home feed by relevance score.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="acc-name" className="block text-xs font-semibold text-[#1E0A3C]">
                    Display Name
                  </label>
                  <input
                    id="acc-name"
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] px-3.5 text-sm text-[#1E0A3C]"
                  />
                </div>
                <div>
                  <label htmlFor="acc-age" className="block text-xs font-semibold text-[#1E0A3C]">
                    Age Range (Optional)
                  </label>
                  <select
                    id="acc-age"
                    value={activeUser.age_range}
                    onChange={(e) => updateProfile({ age_range: e.target.value })}
                    className="mt-1.5 h-11 w-full cursor-pointer rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] px-3 text-sm text-[#1E0A3C]"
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
                  Short Bio
                </label>
                <input
                  id="acc-bio"
                  type="text"
                  value={bioInput}
                  onChange={(e) => setBioInput(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] px-3.5 text-sm text-[#1E0A3C]"
                />
              </div>

              <div>
                <p className="text-xs font-semibold text-[#1E0A3C]">Interests</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => {
                    const active = activeUser.interests.includes(cat.key);
                    return (
                      <button
                        key={cat.key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleCategory(cat.key)}
                        className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? "bg-[#D1410C] text-white"
                            : "bg-[#F8F7FA] text-[#3A3247] hover:bg-[#EEEDF2]"
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#1E0A3C]">I am a... (Optional)</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {AUDIENCE_CHIPS.map((chip) => {
                    const active = activeUser.audience_tags.includes(chip.value);
                    return (
                      <button
                        key={chip.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleAudience(chip.value)}
                        className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? "bg-[#1E0A3C] text-white"
                            : "bg-[#F8F7FA] text-[#3A3247] hover:bg-[#EEEDF2]"
                        }`}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#1E0A3C]">Accessibility Needs (Optional)</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {ACCESS_NEEDS_CHIPS.map((chip) => {
                    const active = activeUser.access_needs.includes(chip.value);
                    return (
                      <button
                        key={chip.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleAccess(chip.value)}
                        className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? "bg-[#FFF0EB] text-[#D1410C] ring-1 ring-[#D1410C]/30"
                            : "bg-[#F8F7FA] text-[#3A3247] hover:bg-[#EEEDF2]"
                        }`}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Clean Bottom Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EEEDF2] pt-5">
                {savedNotice ? (
                  <p role="status" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E]">
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Profile saved and feed re-ranked.</span>
                  </p>
                ) : (
                  <Link href="/" className="text-xs font-semibold text-[#D1410C] hover:underline">
                    View updated feed &rarr;
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    updateProfile({ name: nameInput.trim() || activeUser.name, bio: bioInput.trim() });
                    setSavedNotice(true);
                    setTimeout(() => setSavedNotice(false), 2500);
                  }}
                  className="h-10 cursor-pointer rounded-lg bg-[#D1410C] px-5 text-xs font-semibold text-white hover:bg-[#B8380A]"
                >
                  Save Changes
                </button>
              </div>
            </section>

            {/* Right Sidebar: Clean #F8F7FA Summary Panel */}
            <aside className="lg:col-span-4">
              <div className="space-y-4 rounded-xl bg-[#F8F7FA] p-6">
                <h2 className="font-display flex items-center gap-2 text-lg font-bold text-[#1E0A3C]">
                  <ShieldCheck className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />
                  <span>Privacy &amp; Community Circles</span>
                </h2>
                <p className="text-sm leading-relaxed text-[#585163]">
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
                </p>

                <div className="border-t border-[#EEEDF2] pt-4 text-xs text-[#585163]">
                  <p className="font-semibold text-[#1E0A3C]">Signed-In Profile</p>
                  <p className="mt-1.5">
                    Username: <code className="font-mono text-[#1E0A3C]">@{activeUser.username ?? "neighbor"}</code>
                  </p>
                  {activeUser.email && (
                    <p className="mt-1">
                      Email: <code className="font-mono text-[#1E0A3C]">{activeUser.email}</code>
                    </p>
                  )}
                </div>
              </div>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
