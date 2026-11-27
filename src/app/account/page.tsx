"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Check, KeyRound, LogIn, LogOut, Sliders, UserCheck } from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";
import { DEMO_ACCOUNTS } from "@/data/demo-seed";
import {
  ACCESS_NEEDS_CHIPS,
  AGE_RANGES,
  AUDIENCE_CHIPS,
  CATEGORIES,
} from "@/lib/constants";
import type { CategoryKey } from "@/types/sunroom";

export default function AccountPage() {
  const {
    activeUser,
    isAuthenticated,
    loginWithCredentials,
    logout,
    updateProfile,
    setOnboardingOpen,
  } = useSunroom();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const [nameInput, setNameInput] = useState(activeUser.name);
  const [bioInput, setBioInput] = useState(activeUser.bio ?? "");

  useEffect(() => {
    setNameInput(activeUser.name);
    setBioInput(activeUser.bio ?? "");
  }, [activeUser.id, activeUser.name, activeUser.bio]);

  function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = loginWithCredentials(identifier, password);
    if (!res.ok) {
      setLoginError(res.error ?? "Sign-in failed.");
      return;
    }
    setLoginError(null);
    setIdentifier("");
    setPassword("");
  }

  function handleQuickFill(username: string, pass: string) {
    setIdentifier(username);
    setPassword(pass);
    const res = loginWithCredentials(username, pass);
    if (res.ok) {
      setLoginError(null);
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

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
      {/* Logged Out: Clean Sign-In Screen + 3 Demo Accounts */}
      {!isAuthenticated ? (
        <div className="grid gap-8 lg:grid-cols-12">
          <section className="editorial-panel p-6 sm:p-8 lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C93638]">
              Welcome Back
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold text-[#2A1512]">
              Sign in to Sunroom
            </h1>
            <p className="mt-2 text-sm text-[#5E433D]">
              Sign in to personalize your Pasco &amp; Hillsborough feed, save private RSVPs, and message group boards.
            </p>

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
                  placeholder="e.g. maya_patel or maya@sunroom.local"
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
          </section>

          <section className="editorial-panel p-6 sm:p-8 lg:col-span-6">
            <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-[#2A1512]">
              <KeyRound className="h-5 w-5 text-[#C93638]" aria-hidden="true" />
              <span>3 Demo Accounts (For Judges &amp; Testing)</span>
            </h2>
            <p className="mt-1.5 text-xs text-[#5E433D]">
              Each example account reshapes the ranking of all 60 community listings and social circles.
            </p>

            <div className="mt-4 space-y-3">
              {DEMO_ACCOUNTS.map((acc) => (
                <div
                  key={acc.username}
                  className="rounded-2xl border border-[#E6DDD1] bg-[#FAF7F2] p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-serif text-base font-semibold text-[#2A1512]">
                        {acc.user.name}
                      </p>
                      <p className="text-xs font-medium text-[#C93638]">{acc.personaLabel}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleQuickFill(acc.username, acc.password)}
                      className="rounded-full bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#2A1512] ring-1 ring-[#D6C9B8] hover:ring-[#C93638]"
                    >
                      Sign in as {acc.user.name.split(" ")[0]}
                    </button>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#5E433D]">
                    <span>
                      Username: <code className="rounded bg-[#FFFFFF] px-1.5 py-0.5 font-semibold text-[#2A1512]">{acc.username}</code>
                    </span>
                    <span>
                      Email: <code className="rounded bg-[#FFFFFF] px-1.5 py-0.5 font-semibold text-[#2A1512]">{acc.user.email}</code>
                    </span>
                    <span>
                      Password: <code className="rounded bg-[#FFFFFF] px-1.5 py-0.5 font-semibold text-[#2A1512]">{acc.password}</code>
                    </span>
                  </div>
                </div>
              ))}
            </div>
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

            {/* 3 Example Accounts Switcher / Credentials Reference */}
            <section className="editorial-panel space-y-4 p-6 sm:p-8 lg:col-span-5">
              <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-[#2A1512]">
                <UserCheck className="h-5 w-5 text-[#C93638]" aria-hidden="true" />
                <span>Example Accounts</span>
              </h2>
              <p className="text-xs text-[#5E433D]">
                Test how Sunroom re-orders events for different Pasco &amp; Hillsborough residents, or log out to use the Sign In form.
              </p>

              <div className="space-y-3">
                {DEMO_ACCOUNTS.map((acc) => {
                  const isCurrent = acc.user.id === activeUser.id;
                  return (
                    <div
                      key={acc.username}
                      className={`rounded-2xl border p-4 ${
                        isCurrent
                          ? "border-[#C93638] bg-[#FAF7F2]"
                          : "border-[#E6DDD1] bg-[#FFFFFF]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-serif text-base font-semibold text-[#2A1512]">
                            {acc.user.name}
                          </p>
                          <p className="text-xs font-medium text-[#5E433D]">{acc.personaLabel}</p>
                        </div>
                        {isCurrent ? (
                          <span className="rounded-full bg-[#C93638] px-2.5 py-0.5 text-[11px] font-semibold text-[#FAF7F2]">
                            Active
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              handleQuickFill(acc.username, acc.password);
                              setNameInput(acc.user.name);
                              setBioInput(acc.user.bio ?? "");
                            }}
                            className="rounded-full border border-[#D6C9B8] bg-[#FAF7F2] px-3 py-1 text-xs font-semibold text-[#2A1512] hover:border-[#C93638]"
                          >
                            Switch
                          </button>
                        )}
                      </div>
                      <p className="mt-2 text-[11px] text-[#5E433D]">
                        Login: <code>{acc.username}</code> · Pass: <code>{acc.password}</code>
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
