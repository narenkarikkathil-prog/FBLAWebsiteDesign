"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, LogIn, LogOut, ShieldCheck, Sliders, Sparkles, UserPlus } from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";
import {
  ACCESS_NEEDS_CHIPS,
  AGE_RANGES,
  AUDIENCE_CHIPS,
  CATEGORIES,
} from "@/lib/constants";
import type { CategoryKey } from "@/types/sunroom";

export default function AccountPage() {
  const router = useRouter();
  const {
    activeUser,
    isAuthenticated,
    loginWithCredentials,
    registerUser,
    logout,
    updateProfile,
    setOnboardingOpen,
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
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupAgeRange, setSignupAgeRange] = useState("prefer_not_to_say");
  const [signupInterests, setSignupInterests] = useState<CategoryKey[]>(["food", "music"]);
  const [loginError, setLoginError] = useState<string | null>(null);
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
    setIdentifier("");
    setPassword("");
    router.push("/");
  }

  async function handleSignupSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await registerUser({
      name: signupName,
      email: signupEmail,
      password: signupPassword,
      age_range: signupAgeRange,
      interests: signupInterests,
    });
    if (!res.ok) {
      setLoginError(res.error ?? "Sign-up failed.");
      return;
    }
    setLoginError(null);
    setSignupName("");
    setSignupEmail("");
    setSignupPassword("");
    router.push("/");
  }

  function toggleSignupInterest(cat: CategoryKey) {
    setSignupInterests((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
    );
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

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
      {/* Logged Out: Clean Sign-In / Sign-Up Screen + 3 Demo Accounts */}
      {!isAuthenticated ? (
        <div className="grid gap-8 lg:grid-cols-12">
          <section className="editorial-panel p-6 sm:p-8 lg:col-span-6">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#C93638]">
                {authMode === "signin" ? "Welcome Back" : "Join Sunroom"}
              </p>
              <div className="inline-flex rounded-full border border-[#E6DDD1] bg-[#FAF7F2] p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("signin");
                    setLoginError(null);
                  }}
                  className={`rounded-full px-3 py-1 transition-colors ${
                    authMode === "signin"
                      ? "bg-[#C93638] text-[#FAF7F2]"
                      : "text-[#2A1512] hover:bg-[#F3EDE4]"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("signup");
                    setLoginError(null);
                  }}
                  className={`rounded-full px-3 py-1 transition-colors ${
                    authMode === "signup"
                      ? "bg-[#C93638] text-[#FAF7F2]"
                      : "text-[#2A1512] hover:bg-[#F3EDE4]"
                  }`}
                >
                  Sign Up
                </button>
              </div>
            </div>

            <h1 className="mt-2 font-serif text-3xl font-semibold text-[#2A1512]">
              {authMode === "signin"
                ? es
                  ? "Iniciar sesión en Sunroom"
                  : "Sign in to Sunroom"
                : es
                  ? "Crea tu cuenta de Sunroom"
                  : "Create your Sunroom account"}
            </h1>
            <p className="mt-2 text-sm text-[#5E433D]">
              {authMode === "signin"
                ? es
                  ? "Inicia sesión para personalizar tu calendario en 6 condados, guardar eventos en privado y enviar mensajes."
                  : "Sign in to personalize your 6-county Tampa Bay feed, save private RSVPs, and message group boards."
                : es
                  ? "Únete a vecinos en 6 condados de Tampa Bay, conecta con amigos y organiza tableros compartidos."
                  : "Join neighbors across 6 Tampa Bay counties, connect with friends by email, and organize shared event boards."}
            </p>

            {authMode === "signin" ? (
              <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="login-username" className="block text-xs font-semibold text-[#2A1512]">
                    Username or Email
                  </label>
                  <input
                    id="login-username"
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="you@example.com or username"
                    className="mt-1.5 w-full rounded-xl border border-[#D6C9B8] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#2A1512]"
                  />
                </div>

                <div>
                  <label htmlFor="login-password" className="block text-xs font-semibold text-[#2A1512]">
                    Password
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="mt-1.5 w-full rounded-xl border border-[#D6C9B8] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#2A1512]"
                  />
                </div>

                {loginError && (
                  <p role="alert" className="rounded-xl bg-[#C93638]/10 px-3 py-2 text-xs font-semibold text-[#C93638]">
                    {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C93638] px-5 py-2.5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#b02c2e]"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  <span>Sign In</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignupSubmit} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="signup-name" className="block text-xs font-semibold text-[#2A1512]">
                    Full Name
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    required
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    placeholder="e.g. Alex Rivera"
                    className="mt-1.5 w-full rounded-xl border border-[#D6C9B8] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#2A1512]"
                  />
                </div>

                <div>
                  <label htmlFor="signup-email" className="block text-xs font-semibold text-[#2A1512]">
                    Email Address
                  </label>
                  <input
                    id="signup-email"
                    type="email"
                    required
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="alex@example.com"
                    className="mt-1.5 w-full rounded-xl border border-[#D6C9B8] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#2A1512]"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="signup-password" className="block text-xs font-semibold text-[#2A1512]">
                      Password (6+ chars)
                    </label>
                    <input
                      id="signup-password"
                      type="password"
                      required
                      minLength={6}
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      placeholder="Create a password"
                      className="mt-1.5 w-full rounded-xl border border-[#D6C9B8] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#2A1512]"
                    />
                  </div>
                  <div>
                    <label htmlFor="signup-age" className="block text-xs font-semibold text-[#2A1512]">
                      Age Range (optional)
                    </label>
                    <select
                      id="signup-age"
                      value={signupAgeRange}
                      onChange={(e) => setSignupAgeRange(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#D6C9B8] bg-[#FAF7F2] px-3 py-2.5 text-sm text-[#2A1512]"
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
                  <span className="block text-xs font-semibold text-[#2A1512]">
                    Pick a few interests (optional)
                  </span>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {CATEGORIES.map((cat) => {
                      const active = signupInterests.includes(cat.key);
                      return (
                        <button
                          key={cat.key}
                          type="button"
                          onClick={() => toggleSignupInterest(cat.key)}
                          aria-pressed={active}
                          className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                            active
                              ? "border-[#C93638] bg-[#C93638] text-[#FAF7F2]"
                              : "border-[#D6C9B8] bg-[#FAF7F2] text-[#2A1512]"
                          }`}
                        >
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {loginError && (
                  <p role="alert" className="rounded-xl bg-[#C93638]/10 px-3 py-2 text-xs font-semibold text-[#C93638]">
                    {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C93638] px-5 py-2.5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#b02c2e]"
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  <span>Create Account</span>
                </button>
              </form>
            )}
          </section>

          <section className="editorial-panel p-6 sm:p-8 lg:col-span-6">
            <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-[#2A1512]">
              <Sparkles className="h-5 w-5 text-[#C93638]" aria-hidden="true" />
              <span>What You Get with a Sunroom Account</span>
            </h2>
            <p className="mt-1.5 text-sm text-[#5E433D]">
              Everything in Sunroom is built around resident privacy, accessibility, and local connection.
            </p>

            <ul className="mt-5 space-y-3 text-sm text-[#2A1512]">
              <li className="rounded-2xl border border-[#E6DDD1] bg-[#FAF7F2] p-4">
                <strong className="font-serif text-base">Personalized 6-County Feed</strong>
                <p className="mt-1 text-xs text-[#5E433D]">
                  Events and volunteer opportunities are ranked by your interests, accessibility needs, and preferred counties.
                </p>
              </li>
              <li className="rounded-2xl border border-[#E6DDD1] bg-[#FAF7F2] p-4">
                <strong className="font-serif text-base">Private-by-Default Saves &amp; Printable Guide</strong>
                <p className="mt-1 text-xs text-[#5E433D]">
                  Bookmark or RSVP to events privately, export `.ics` calendar files, or print your neighborhood guide.
                </p>
              </li>
              <li className="rounded-2xl border border-[#E6DDD1] bg-[#FAF7F2] p-4">
                <strong className="font-serif text-base">Neighborhood Circles &amp; Shared Boards</strong>
                <p className="mt-1 text-xs text-[#5E433D]">
                  Create your own groups and shared event boards with neighbors you invite.
                </p>
              </li>
            </ul>
          </section>
        </div>
      ) : (
        /* Signed In: Account Settings, Preferences & Logout */
        <>
          <section className="editorial-panel flex flex-wrap items-center justify-between gap-4 p-6 sm:p-8">
            <div className="flex items-center gap-4">
              <div
                className="flex h-14 w-14 items-center justify-center rounded-full text-xl font-bold"
                style={{
                  backgroundColor: activeUser.avatar_color,
                  color: activeUser.avatar_color === "#C93638" ? "#FAF7F2" : "#2A1512",
                }}
                aria-hidden="true"
              >
                {activeUser.name[0]}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#C93638]">
                  Signed In · @{activeUser.username ?? "neighbor"}
                </p>
                <h1 className="font-serif text-2xl font-semibold text-[#2A1512] sm:text-3xl">
                  {activeUser.name}
                </h1>
                <p className="text-sm text-[#5E433D]">{activeUser.bio}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setOnboardingOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D6C9B8] bg-[#FAF7F2] px-4 py-2 text-xs font-semibold text-[#2A1512] hover:border-[#C93638]"
              >
                <Sliders className="h-3.5 w-3.5 text-[#C93638]" aria-hidden="true" />
                <span>Run Interest Transition</span>
              </button>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#C93638] px-4 py-2 text-xs font-semibold text-[#FAF7F2] hover:bg-[#b02c2e]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Log Out</span>
              </button>
            </div>
          </section>

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Profile & Preferences Editor */}
            <section className="editorial-panel space-y-6 p-6 sm:p-8 lg:col-span-7">
              <div>
                <h2 className="font-serif text-xl font-semibold text-[#2A1512]">
                  Account &amp; Feed Settings
                </h2>
                <p className="mt-1 text-xs text-[#5E433D]">
                  Changes automatically re-order your home feed by relevance score.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="acc-name" className="block text-xs font-semibold text-[#2A1512]">
                    Display Name
                  </label>
                  <input
                    id="acc-name"
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#D6C9B8] bg-[#FAF7F2] px-3.5 py-2 text-sm text-[#2A1512]"
                  />
                </div>
                <div>
                  <label htmlFor="acc-age" className="block text-xs font-semibold text-[#2A1512]">
                    Age Range (Optional)
                  </label>
                  <select
                    id="acc-age"
                    value={activeUser.age_range}
                    onChange={(e) => updateProfile({ age_range: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#D6C9B8] bg-[#FAF7F2] px-3.5 py-2 text-sm text-[#2A1512]"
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
                <label htmlFor="acc-bio" className="block text-xs font-semibold text-[#2A1512]">
                  Short Bio
                </label>
                <input
                  id="acc-bio"
                  type="text"
                  value={bioInput}
                  onChange={(e) => setBioInput(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#D6C9B8] bg-[#FAF7F2] px-3.5 py-2 text-sm text-[#2A1512]"
                />
              </div>

              <div>
                <p className="text-xs font-semibold text-[#2A1512]">Interests</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => {
                    const active = activeUser.interests.includes(cat.key);
                    return (
                      <button
                        key={cat.key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleCategory(cat.key)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? "bg-[#C93638] text-[#FAF7F2]"
                            : "bg-[#FAF7F2] text-[#2A1512] ring-1 ring-[#D6C9B8]"
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#2A1512]">I am a... (Optional)</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {AUDIENCE_CHIPS.map((chip) => {
                    const active = activeUser.audience_tags.includes(chip.value);
                    return (
                      <button
                        key={chip.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleAudience(chip.value)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                          active
                            ? "bg-[#FFDE96] text-[#2A1512]"
                            : "bg-[#FAF7F2] text-[#2A1512] ring-1 ring-[#D6C9B8]"
                        }`}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#2A1512]">Accessibility Needs (Optional)</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {ACCESS_NEEDS_CHIPS.map((chip) => {
                    const active = activeUser.access_needs.includes(chip.value);
                    return (
                      <button
                        key={chip.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleAccess(chip.value)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                          active
                            ? "bg-[#62C4DA]/45 text-[#2A1512]"
                            : "bg-[#FAF7F2] text-[#2A1512] ring-1 ring-[#D6C9B8]"
                        }`}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#E6DDD1] pt-4">
                {savedNotice ? (
                  <p role="status" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C93638]">
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Profile saved and feed re-ranked.</span>
                  </p>
                ) : (
                  <Link href="/" className="text-xs font-semibold text-[#C93638] underline">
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
                  className="rounded-full bg-[#C93638] px-5 py-2 text-xs font-semibold text-[#FAF7F2]"
                >
                  Save Changes
                </button>
              </div>
            </section>

            {/* Privacy & Account Status */}
            <section className="editorial-panel space-y-4 p-6 sm:p-8 lg:col-span-5">
              <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-[#2A1512]">
                <ShieldCheck className="h-5 w-5 text-[#188038]" aria-hidden="true" />
                <span>Privacy &amp; Community Circles</span>
              </h2>
              <p className="text-sm text-[#5E433D]">
                Your saved events and RSVPs default to <strong className="text-[#2A1512]">Private</strong>. Share individual pins with friends or groups anytime from <Link href="/my-stuff" className="font-semibold text-[#C93638] underline">My Stuff</Link> or <Link href="/social" className="font-semibold text-[#C93638] underline">Social</Link>.
              </p>
              <div className="rounded-2xl border border-[#E6DDD1] bg-[#FAF7F2] p-4 text-xs text-[#5E433D]">
                <p className="font-semibold text-[#2A1512]">Signed-In Profile</p>
                <p className="mt-1">Username: <code>{activeUser.username ?? "neighbor"}</code></p>
                {activeUser.email && <p className="mt-0.5">Email: <code>{activeUser.email}</code></p>}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
