"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Lock,
  LogIn,
  LogOut,
  MapPin,
  Phone,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";

type QueueFilter = "pending_review" | "verified" | "all";

export default function AdminPortalPage() {
  const {
    isAuthenticated,
    isAdmin,
    activeUser,
    submissions,
    events,
    services,
    toggleSubmissionStatus,
    removeResourceSubmission,
    logout,
  } = useSunroom();

  const [filter, setFilter] = useState<QueueFilter>("pending_review");
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    const pending = submissions.filter((s) => s.status === "pending_review").length;
    const verified = submissions.filter((s) => s.status === "verified").length;
    return { pending, verified, total: submissions.length };
  }, [submissions]);

  const filteredSubmissions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return submissions.filter((sub) => {
      if (filter !== "all" && sub.status !== filter) return false;
      if (q) {
        const hay = `${sub.title} ${sub.org} ${sub.county} ${sub.submitted_by} ${sub.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [submissions, filter, query]);

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#1E0A3C] text-white">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="font-display mt-4 text-3xl font-extrabold tracking-[-0.02em] text-[#1E0A3C]">
          Moderator Access Required
        </h1>
        <p className="mt-2 text-sm text-[#585163]">
          {isAuthenticated
            ? "This portal is restricted to verified Sunroom administrators who review and publish community-suggested events and resources."
            : "Sign in with your Sunroom administrator account to review, approve, or reject community-suggested resources."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {!isAuthenticated ? (
            <Link
              href="/account?mode=signin"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#1E0A3C] px-5 text-sm font-semibold text-white hover:opacity-90"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>Admin Sign In</span>
            </Link>
          ) : (
            <Link
              href="/"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#D1410C] px-5 text-sm font-semibold text-white hover:bg-[#B8380A]"
            >
              <span>Return to Discover</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
      {/* Distinct Moderator Portal Header */}
      <section className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EEEDF2] pb-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-md bg-[#1E0A3C] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
            <ShieldCheck className="h-3.5 w-3.5 text-[#F05537]" aria-hidden="true" />
            <span>Admin Moderation Portal</span>
          </div>
          <h1 className="font-display mt-2 text-3xl font-extrabold tracking-[-0.02em] text-[#1E0A3C] sm:text-4xl">
            Resource &amp; Event Verification Queue
          </h1>
          <p className="mt-1 text-sm text-[#585163]">
            Signed in as <strong className="font-semibold text-[#1E0A3C]">{activeUser.email}</strong>{" "}
            (@{activeUser.username}). Approved items publish immediately to the 6-county Discover feed.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#1E0A3C] hover:bg-[#F8F7FA]"
          >
            <span>View Live Feed</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={logout}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg px-4 text-xs font-semibold text-[#585163] hover:bg-[#FEF2F2] hover:text-[#C93638]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Log Out</span>
          </button>
        </div>
      </section>

      {/* #F8F7FA Stat Blocks */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-[#F8F7FA] p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#585163]">Pending Review</p>
          <p className="font-display mt-1.5 text-3xl font-extrabold text-[#D1410C]">{counts.pending}</p>
          <p className="mt-1 text-xs text-[#716B7A]">Awaiting moderator approval</p>
        </div>
        <div className="rounded-xl bg-[#F8F7FA] p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#585163]">Verified &amp; Published</p>
          <p className="font-display mt-1.5 text-3xl font-extrabold text-[#0F766E]">{counts.verified}</p>
          <p className="mt-1 text-xs text-[#716B7A]">Live in community directory</p>
        </div>
        <div className="rounded-xl bg-[#F8F7FA] p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#585163]">Total Submissions</p>
          <p className="font-display mt-1.5 text-3xl font-extrabold text-[#1E0A3C]">{counts.total}</p>
          <p className="mt-1 text-xs text-[#716B7A]">Resident-suggested listings</p>
        </div>
        <div className="rounded-xl bg-[#F8F7FA] p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#585163]">Live Catalog Size</p>
          <p className="font-display mt-1.5 text-3xl font-extrabold text-[#1E0A3C]">
            {events.length + services.length}
          </p>
          <p className="mt-1 text-xs text-[#716B7A]">
            {events.length} events · {services.length} services
          </p>
        </div>
      </section>

      {/* Queue Controls: Underline Tabs + Search */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EEEDF2] pb-3">
        <div className="-mb-3 flex items-center gap-6" role="tablist" aria-label="Submission status filter">
          {(
            [
              { id: "pending_review", label: `Pending Review (${counts.pending})` },
              { id: "verified", label: `Verified (${counts.verified})` },
              { id: "all", label: `All (${counts.total})` },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`cursor-pointer border-b-2 pb-3 text-sm transition-colors ${
                  active
                    ? "border-[#D1410C] font-bold text-[#1E0A3C]"
                    : "border-transparent font-medium text-[#585163] hover:text-[#1E0A3C]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#716B7A]"
            aria-hidden="true"
          />
          <label htmlFor="admin-queue-search" className="visually-hidden">
            Search submissions
          </label>
          <input
            id="admin-queue-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, org, or county..."
            className="h-9 w-full rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] pl-9 pr-3 text-xs text-[#1E0A3C]"
          />
        </div>
      </div>

      {/* Submission Review List */}
      {filteredSubmissions.length === 0 ? (
        <div className="rounded-xl bg-[#F8F7FA] p-12 text-center">
          <h2 className="font-display text-lg font-bold text-[#1E0A3C]">
            {filter === "pending_review"
              ? "No pending submissions to review"
              : "No submissions match this filter"}
          </h2>
          <p className="mt-1.5 text-sm text-[#585163]">
            When community members suggest a new local event or ongoing service, it appears here for verification before publishing.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#EEEDF2] rounded-xl border border-[#EEEDF2] bg-[#FFFFFF]">
          {filteredSubmissions.map((sub) => (
            <article key={sub.id} className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-start">
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ${
                      sub.status === "verified"
                        ? "bg-[#ECFDF5] text-[#0F766E]"
                        : "bg-[#FFF8E6] text-[#7A4F01]"
                    }`}
                  >
                    {sub.status === "verified" ? (
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <Clock className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span>{sub.status === "verified" ? "Verified & Published" : "Pending Review"}</span>
                  </span>

                  <span className="rounded-md bg-[#F8F7FA] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#585163]">
                    {sub.kind === "service" ? "Ongoing Service" : "Community Event"}
                  </span>

                  <span className="text-xs font-medium text-[#716B7A]">
                    Submitted by {sub.submitted_by} ·{" "}
                    {new Date(sub.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>

                <div>
                  <h2 className="font-display text-lg font-bold text-[#1E0A3C]">{sub.title}</h2>
                  <p className="text-xs font-semibold text-[#585163]">
                    {sub.org} · {sub.county} County
                  </p>
                </div>

                <p className="text-sm text-[#3A3247]">{sub.description}</p>

                <div className="flex flex-wrap gap-x-5 gap-y-1.5 pt-1 text-xs text-[#585163]">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-[#D1410C]" aria-hidden="true" />
                    {sub.hours_or_date}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#D1410C]" aria-hidden="true" />
                    {sub.address}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5 text-[#D1410C]" aria-hidden="true" />
                    {sub.phone_or_url}
                  </span>
                </div>

                {sub.access_needs.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {sub.access_needs.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-[#F8F7FA] px-2 py-0.5 text-[11px] font-medium text-[#585163]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Admin Action Buttons */}
              <div className="flex shrink-0 flex-wrap items-center gap-2 lg:flex-col lg:items-end">
                {sub.status === "pending_review" ? (
                  <button
                    type="button"
                    onClick={() => toggleSubmissionStatus(sub.id)}
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0F766E] px-4 text-xs font-semibold text-white hover:opacity-90"
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>Approve &amp; Publish</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => toggleSubmissionStatus(sub.id)}
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#1E0A3C] hover:bg-[#F8F7FA]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Revert to Pending</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => removeResourceSubmission(sub.id)}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-[#C93638] hover:bg-[#FEF2F2]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reject &amp; Remove</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
