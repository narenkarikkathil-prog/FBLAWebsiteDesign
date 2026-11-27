"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Bookmark,
  CheckCircle2,
  ExternalLink,
  Lock,
  MapPin,
  Send,
  Star,
  Users,
  X,
} from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";
import { EventMedia } from "@/components/pins/EventMedia";
import { getCategoryLabel } from "@/lib/constants";
import { trackMetric } from "@/lib/analytics";
import type { EventVisibility } from "@/types/sunroom";

export function PinFlipModal() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const reducedMotion = useReducedMotion();
  const {
    activeModalEvent,
    closeEventModal,
    getUserEventState,
    toggleStar,
    toggleBookmark,
    setSignedUp,
    setVisibility,
    groups,
    boards,
    pinToBoard,
    demoUsers,
    activeUser,
    sendDirectMessage,
  } = useSunroom();

  const [flipped, setFlipped] = useState(false);
  const [clickedSignup, setClickedSignup] = useState(false);
  const [selectedBoardId, setSelectedBoardId] = useState("");
  const [selectedFriendId, setSelectedFriendId] = useState("");
  const [actionToast, setActionToast] = useState<string | null>(null);

  // Sync native <dialog> modal open/close ONLY when activeModalEvent changes (prevents board/friend updates from resetting toast/flip)
  const activeEventId = activeModalEvent?.id ?? null;
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (activeEventId) {
      setClickedSignup(false);
      setActionToast(null);
      setSelectedBoardId((prev) => prev || (boards[0]?.id ?? ""));
      const firstFriend = demoUsers.find((u) => u.id !== activeUser.id)?.id ?? "";
      setSelectedFriendId((prev) => prev || firstFriend);

      if (!dialog.open) {
        dialog.showModal();
      }
      if (reducedMotion) {
        setFlipped(true);
      } else {
        setFlipped(false);
        const timer = setTimeout(() => setFlipped(true), 120);
        return () => clearTimeout(timer);
      }
    } else if (dialog.open) {
      dialog.close();
      setFlipped(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeEventId, reducedMotion]);

  // Light dismiss (click outside dialog rect) + Esc sync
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
      if (pressedOutside && isOutside(e)) {
        closeEventModal();
      }
    };
    const onClose = () => closeEventModal();

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    dialog.addEventListener("close", onClose);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
      dialog.removeEventListener("close", onClose);
    };
  }, [closeEventModal]);

  const ev = activeModalEvent;
  const userState = ev ? getUserEventState(ev.id) : undefined;
  const isStarred = userState?.starred ?? false;
  const isBookmarked = userState?.bookmarked ?? false;
  const isSignedUp = userState?.signed_up ?? false;
  const visibility: EventVisibility = userState?.visibility ?? "private";

  const startDate = ev ? new Date(ev.start_time) : null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="pin-modal-title"
      className="w-full"
    >
      {ev && (
        <div className="perspective-1200 relative mx-auto w-full max-w-2xl p-2">
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { scale: 0.88, rotateY: 0, opacity: 0.6 }}
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { scale: 1, rotateY: flipped ? 180 : 0, opacity: 1 }
            }
            transition={{ duration: reducedMotion ? 0.18 : 0.62, type: "spring", stiffness: 170, damping: 20 }}
            className="preserve-3d relative w-full"
          >
            {/* Front Card (shown briefly during flip start when motion enabled) */}
            {!reducedMotion && (
              <div
                aria-hidden={flipped}
                className="backface-hidden absolute inset-0 rounded-[24px] border-2 border-[#2A1512] bg-[#FFDE96] p-6 shadow-[6px_6px_0px_#2A1512]"
              >
                <h2 className="font-serif text-2xl font-bold text-[#2A1512]">{ev.title}</h2>
                <p className="mt-1 text-sm font-semibold text-[#2A1512]">{ev.org}</p>
                <div className="mt-4">
                  <EventMedia
                    title={ev.title}
                    imageUrl={ev.image_url}
                    imageCredit={ev.image_credit}
                    primaryCategory={ev.category[0]}
                    heightClass="h-56"
                  />
                </div>
              </div>
            )}

            {/* Back Card (Full Details after Y-axis flip, or crossfade under reduced motion) */}
            <div
              style={reducedMotion ? undefined : { transform: "rotateY(180deg)" }}
              className="backface-hidden max-h-[85dvh] overflow-y-auto rounded-[24px] border-2 border-[#2A1512] bg-[#FFFDF5] p-5 text-[#2A1512] shadow-[6px_6px_0px_#2A1512] sm:p-7"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-4 border-b-2 border-[#2A1512]/15 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {ev.category.map((c) => (
                      <span
                        key={c}
                        className="rounded-full border border-[#2A1512] bg-[#FFDE96] px-2.5 py-0.5 text-xs font-bold text-[#2A1512]"
                      >
                        {getCategoryLabel(c)}
                      </span>
                    ))}
                    <span className="rounded-full border border-[#2A1512] bg-[#62C4DA] px-2.5 py-0.5 text-xs font-bold text-[#2A1512]">
                      {ev.county} County
                    </span>
                  </div>
                  <h1 id="pin-modal-title" className="mt-2 font-serif text-2xl font-bold leading-tight text-[#C93638] sm:text-3xl">
                    {ev.title}
                  </h1>
                  <p className="mt-1 text-sm font-semibold text-[#2A1512]">
                    Hosted by {ev.org}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeEventModal}
                  autoFocus
                  aria-label="Close event details"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#2A1512] bg-[#FFDE96] text-[#2A1512] hover:bg-[#FA855A]"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              {/* Status Alert if not active */}
              {ev.status !== "active" && (
                <div className="mt-4 rounded-xl border-2 border-[#2A1512] bg-[#FFDE96] p-3 text-sm font-semibold text-[#2A1512]">
                  <strong className="text-[#C93638]">Schedule Update ({ev.status.replace("_", " ")}):</strong>{" "}
                  {ev.status_note ?? "Check organizer page for updated timing."}
                </div>
              )}

              {/* Full Details */}
              <div className="mt-4 space-y-4">
                <p className="text-base leading-relaxed text-[#2A1512]">{ev.description}</p>

                <div className="grid gap-3 rounded-2xl border-2 border-[#2A1512] bg-[#F6FFEA] p-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#4D2C26]">When &amp; Cost</p>
                    <p className="mt-1 text-sm font-bold text-[#2A1512]">
                      {startDate?.toLocaleDateString("en-US", {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                    <p className="text-sm font-medium text-[#2A1512]">
                      {startDate?.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })} ·{" "}
                      <span className="font-bold text-[#C93638]">{ev.price_label}</span>
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#4D2C26]">Where</p>
                    <p className="mt-1 flex items-start gap-1.5 text-sm font-bold text-[#2A1512]">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C93638]" aria-hidden="true" />
                      <span>{ev.location}</span>
                    </p>
                    <p className="text-xs font-medium text-[#4D2C26]">{ev.address}</p>
                  </div>
                </div>

                {/* Accessibility features */}
                {ev.access_needs.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-[#2A1512]">Accessibility:</span>
                    {ev.access_needs.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-[#2A1512] bg-[#FFFDF5] px-2.5 py-0.5 text-xs font-semibold text-[#2A1512]"
                      >
                        {tag.replace(/_/g, " ")}
                      </span>
                    ))}
                  </div>
                )}

                {/* Star, Bookmark & Sign Up Actions */}
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => toggleStar(ev.id)}
                    aria-pressed={isStarred}
                    className={`inline-flex items-center gap-1.5 rounded-full border-2 border-[#2A1512] px-4 py-2 text-sm font-bold ${
                      isStarred ? "bg-[#C93638] text-[#F6FFEA]" : "bg-[#FFDE96] text-[#2A1512]"
                    }`}
                  >
                    <Star className="h-4 w-4" fill={isStarred ? "currentColor" : "none"} aria-hidden="true" />
                    <span>{isStarred ? "Starred" : "Star"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleBookmark(ev.id)}
                    aria-pressed={isBookmarked}
                    className={`inline-flex items-center gap-1.5 rounded-full border-2 border-[#2A1512] px-4 py-2 text-sm font-bold ${
                      isBookmarked ? "bg-[#FA855A] text-[#2A1512]" : "bg-[#FFFDF5] text-[#2A1512]"
                    }`}
                  >
                    <Bookmark className="h-4 w-4" fill={isBookmarked ? "currentColor" : "none"} aria-hidden="true" />
                    <span>{isBookmarked ? "Bookmarked" : "Bookmark"}</span>
                  </button>

                  <a
                    href={ev.signup_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      trackMetric("signup_click");
                      setClickedSignup(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#2A1512] bg-[#C93638] px-5 py-2 text-sm font-bold text-[#F6FFEA] shadow-[3px_3px_0px_#2A1512] hover:bg-[#a92a2c]"
                  >
                    <span>Sign up on organizer page</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>

                {/* Self-Confirm External Sign Up Prompt */}
                {(clickedSignup || isSignedUp) && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#2A1512] bg-[#FFDE96] p-3.5">
                    {isSignedUp ? (
                      <p className="flex items-center gap-2 text-sm font-bold text-[#2A1512]">
                        <CheckCircle2 className="h-5 w-5 text-[#C93638]" aria-hidden="true" />
                        Marked as Signed Up in My Stuff!
                      </p>
                    ) : (
                      <p className="text-sm font-bold text-[#2A1512]">
                        Did you sign up on {ev.org}&apos;s site?
                      </p>
                    )}
                    <div className="flex items-center gap-2">
                      {!isSignedUp ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setSignedUp(ev.id, true)}
                            className="rounded-full border-2 border-[#2A1512] bg-[#C93638] px-3.5 py-1 text-xs font-bold text-[#F6FFEA]"
                          >
                            Yes, I signed up
                          </button>
                          <button
                            type="button"
                            onClick={() => setClickedSignup(false)}
                            className="rounded-full border-2 border-[#2A1512] bg-[#FFFDF5] px-3 py-1 text-xs font-bold text-[#2A1512]"
                          >
                            Not yet
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSignedUp(ev.id, false)}
                          className="rounded-full border border-[#2A1512] bg-[#FFFDF5] px-3 py-1 text-xs font-semibold text-[#2A1512]"
                        >
                          Undo
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Visibility & Social Share Controls */}
                <div className="space-y-3 rounded-2xl border-2 border-[#2A1512] bg-[#F6FFEA] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor="pin-visibility-select" className="flex items-center gap-1.5 text-xs font-bold text-[#2A1512]">
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Who can see your save/RSVP?</span>
                    </label>
                    <select
                      id="pin-visibility-select"
                      value={visibility}
                      onChange={(e) => setVisibility(ev.id, e.target.value as EventVisibility, groups[0]?.id)}
                      className="rounded-full border-2 border-[#2A1512] bg-[#FFFDF5] px-3 py-1 text-xs font-bold text-[#2A1512]"
                    >
                      <option value="private">Private (only me)</option>
                      <option value="friends">Friends</option>
                      <option value="group">Group ({groups[0]?.name ?? "Community Crew"})</option>
                    </select>
                  </div>

                  <div className="grid gap-2 pt-1 sm:grid-cols-2">
                    {boards.length > 0 && (
                      <div className="flex items-center gap-1.5">
                        <select
                          aria-label="Choose a group board"
                          value={selectedBoardId}
                          onChange={(e) => setSelectedBoardId(e.target.value)}
                          className="min-w-0 flex-1 rounded-full border-2 border-[#2A1512] bg-[#FFFDF5] px-3 py-1.5 text-xs font-semibold text-[#2A1512]"
                        >
                          {boards.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.name}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            if (selectedBoardId) {
                              pinToBoard(selectedBoardId, ev.id);
                              setActionToast("Pinned to shared group board!");
                            }
                          }}
                          className="inline-flex items-center gap-1 rounded-full border-2 border-[#2A1512] bg-[#62C4DA] px-3 py-1.5 text-xs font-bold text-[#2A1512]"
                        >
                          <Users className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Add to Board</span>
                        </button>
                      </div>
                    )}

                    {selectedFriendId && (
                      <div className="flex items-center gap-1.5">
                        <select
                          aria-label="Choose friend to message"
                          value={selectedFriendId}
                          onChange={(e) => setSelectedFriendId(e.target.value)}
                          className="min-w-0 flex-1 rounded-full border-2 border-[#2A1512] bg-[#FFFDF5] px-3 py-1.5 text-xs font-semibold text-[#2A1512]"
                        >
                          {demoUsers
                            .filter((u) => u.id !== activeUser.id)
                            .map((u) => (
                              <option key={u.id} value={u.id}>
                                {u.name}
                              </option>
                            ))}
                        </select>
                        <button
                          type="button"
                          onClick={async () => {
                            await sendDirectMessage(
                              selectedFriendId,
                              `Check out "${ev.title}" in ${ev.county} County!`,
                              ev.id,
                            );
                            setActionToast("Sent event card in Direct Messages!");
                          }}
                          className="inline-flex items-center gap-1 rounded-full border-2 border-[#2A1512] bg-[#FA855A] px-3 py-1.5 text-xs font-bold text-[#2A1512]"
                        >
                          <Send className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Share DM</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {actionToast && (
                    <p role="status" className="text-xs font-bold text-[#C93638]">
                      {actionToast}
                    </p>
                  )}
                </div>

                {/* Source Citation Link */}
                <p className="text-xs text-[#4D2C26]">
                  Verified Source:{" "}
                  <a
                    href={ev.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold underline hover:text-[#C93638]"
                  >
                    {ev.source_url}
                  </a>
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </dialog>
  );
}
