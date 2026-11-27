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
  const triggerRef = useRef<HTMLElement | null>(null);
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

  const [clickedSignup, setClickedSignup] = useState(false);
  const [selectedBoardId, setSelectedBoardId] = useState("");
  const [selectedFriendId, setSelectedFriendId] = useState("");
  const [actionToast, setActionToast] = useState<string | null>(null);

  const activeEventId = activeModalEvent?.id ?? null;
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (activeEventId) {
      triggerRef.current = document.activeElement as HTMLElement | null;
      setClickedSignup(false);
      setActionToast(null);
      setSelectedBoardId((prev) => prev || (boards[0]?.id ?? ""));
      const firstFriend = demoUsers.find((u) => u.id !== activeUser.id)?.id ?? "";
      setSelectedFriendId((prev) => prev || firstFriend);

      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
      triggerRef.current?.focus();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeEventId, reducedMotion]);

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
    <dialog ref={dialogRef} aria-labelledby="pin-modal-title" className="w-full">
      {ev && (
        <div className="perspective-1200 relative mx-auto w-full max-w-2xl p-2">
          <motion.div
            key={ev.id}
            initial={reducedMotion ? { opacity: 0 } : { scale: 0.96, rotateY: 0 }}
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { scale: 1, rotateY: 180 }
            }
            transition={{
              duration: reducedMotion ? 0.14 : 0.34,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="preserve-3d relative w-full"
          >
            {!reducedMotion && (
              <div
                aria-hidden="true"
                style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
                className="backface-hidden pointer-events-none absolute inset-0 overflow-hidden rounded-[24px] border border-[#E6DDD1] bg-[#FFFFFF] p-6 shadow-2xl"
              >
                <h2 className="font-serif text-2xl font-semibold text-[#2A1512]">{ev.title}</h2>
                <p className="mt-1 text-sm text-[#5E433D]">{ev.org}</p>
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

            <div
              style={
                reducedMotion
                  ? undefined
                  : {
                      transform: "rotateY(180deg)",
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                    }
              }
              className="backface-hidden max-h-[85dvh] overflow-y-auto rounded-[24px] border border-[#E6DDD1] bg-[#FFFFFF] p-6 text-[#2A1512] shadow-2xl sm:p-8"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#EFE8DC] pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {ev.category.map((c) => (
                      <span
                        key={c}
                        className="rounded-full bg-[#F3EDE4] px-2.5 py-0.5 text-xs font-semibold text-[#2A1512]"
                      >
                        {getCategoryLabel(c)}
                      </span>
                    ))}
                    <span className="rounded-full bg-[#62C4DA]/30 px-2.5 py-0.5 text-xs font-semibold text-[#2A1512]">
                      {ev.county} County
                    </span>
                  </div>
                  <h1 id="pin-modal-title" className="mt-2 font-serif text-2xl font-semibold leading-tight text-[#2A1512] sm:text-3xl">
                    {ev.title}
                  </h1>
                  <p className="mt-1 text-sm font-medium text-[#5E433D]">
                    Hosted by {ev.org}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeEventModal}
                  autoFocus
                  aria-label="Close event details"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#D6C9B8] bg-[#FAF7F2] text-[#2A1512] hover:bg-[#F3EDE4]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {ev.status !== "active" && (
                <div className="mt-4 rounded-xl border border-[#FFDE96] bg-[#FFDE96]/35 p-3 text-sm font-medium text-[#2A1512]">
                  <strong className="text-[#C93638]">Schedule Update ({ev.status.replace("_", " ")}):</strong>{" "}
                  {ev.status_note ?? "Check organizer page for updated timing."}
                </div>
              )}

              <div className="mt-5 space-y-5">
                <p className="text-base leading-relaxed text-[#2A1512]">{ev.description}</p>

                <div className="grid gap-4 rounded-2xl border border-[#E6DDD1] bg-[#FAF7F2] p-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#5E433D]">When &amp; Cost</p>
                    <p className="mt-1 text-sm font-semibold text-[#2A1512]">
                      {startDate?.toLocaleDateString("en-US", {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                    <p className="text-sm text-[#2A1512]">
                      {startDate?.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })} ·{" "}
                      <span className="font-semibold text-[#C93638]">{ev.price_label}</span>
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#5E433D]">Where</p>
                    <p className="mt-1 flex items-start gap-1.5 text-sm font-semibold text-[#2A1512]">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C93638]" aria-hidden="true" />
                      <span>{ev.location}</span>
                    </p>
                    <p className="text-xs text-[#5E433D]">{ev.address}</p>
                  </div>
                </div>

                {ev.access_needs.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-[#5E433D]">Accessibility:</span>
                    {ev.access_needs.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-[#E6DDD1] bg-[#FAF7F2] px-2.5 py-0.5 text-xs font-medium text-[#2A1512]"
                      >
                        {tag.replace(/_/g, " ")}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => toggleStar(ev.id)}
                    aria-pressed={isStarred}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                      isStarred
                        ? "border-[#C93638] bg-[#C93638] text-[#FAF7F2]"
                        : "border-[#D6C9B8] bg-[#FAF7F2] text-[#2A1512] hover:border-[#C93638]"
                    }`}
                  >
                    <Star className="h-4 w-4" fill={isStarred ? "currentColor" : "none"} aria-hidden="true" />
                    <span>{isStarred ? "Starred" : "Star"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleBookmark(ev.id)}
                    aria-pressed={isBookmarked}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                      isBookmarked
                        ? "border-[#FA855A] bg-[#FA855A] text-[#2A1512]"
                        : "border-[#D6C9B8] bg-[#FAF7F2] text-[#2A1512] hover:border-[#FA855A]"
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
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#C93638] px-5 py-2 text-sm font-semibold text-[#FAF7F2] hover:bg-[#b02c2e]"
                  >
                    <span>Sign up on organizer page</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>

                {(clickedSignup || isSignedUp) && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#FFDE96] bg-[#FFDE96]/35 p-3.5">
                    {isSignedUp ? (
                      <p className="flex items-center gap-2 text-sm font-semibold text-[#2A1512]">
                        <CheckCircle2 className="h-4 w-4 text-[#C93638]" aria-hidden="true" />
                        Marked as Going in My Stuff
                      </p>
                    ) : (
                      <p className="text-sm font-semibold text-[#2A1512]">
                        Did you finish signing up on {ev.org}&apos;s site?
                      </p>
                    )}
                    <div className="flex items-center gap-2">
                      {!isSignedUp ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setSignedUp(ev.id, true)}
                            className="rounded-full bg-[#C93638] px-3.5 py-1 text-xs font-semibold text-[#FAF7F2]"
                          >
                            Yes, I signed up
                          </button>
                          <button
                            type="button"
                            onClick={() => setClickedSignup(false)}
                            className="rounded-full border border-[#D6C9B8] bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#2A1512]"
                          >
                            Not yet
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSignedUp(ev.id, false)}
                          className="rounded-full border border-[#D6C9B8] bg-[#FFFFFF] px-3 py-1 text-xs font-medium text-[#2A1512]"
                        >
                          Undo
                        </button>
                      )}
                    </div>
                  </div>
                )}

                <div className="space-y-3 rounded-2xl border border-[#E6DDD1] bg-[#FAF7F2] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor="pin-visibility-select" className="flex items-center gap-1.5 text-xs font-semibold text-[#2A1512]">
                      <Lock className="h-3.5 w-3.5 text-[#5E433D]" aria-hidden="true" />
                      <span>Visibility</span>
                    </label>
                    <select
                      id="pin-visibility-select"
                      value={
                        visibility === "group" && userState?.group_id
                          ? `group:${userState.group_id}`
                          : visibility
                      }
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val.startsWith("group:")) {
                          setVisibility(ev.id, "group", val.slice("group:".length));
                        } else {
                          setVisibility(ev.id, val as EventVisibility, null);
                        }
                      }}
                      className="rounded-full border border-[#D6C9B8] bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#2A1512]"
                    >
                      <option value="private">Private (only me)</option>
                      <option value="friends">Friends</option>
                      {groups.length > 0 && (
                        <optgroup label="Share to Group">
                          {groups.map((g) => (
                            <option key={g.id} value={`group:${g.id}`}>
                              Group: {g.name}
                            </option>
                          ))}
                        </optgroup>
                      )}
                    </select>
                  </div>

                  <div className="grid gap-2 pt-1 sm:grid-cols-2">
                    {boards.length > 0 && (
                      <div className="flex items-center gap-1.5">
                        <select
                          aria-label="Choose a group board"
                          value={selectedBoardId}
                          onChange={(e) => setSelectedBoardId(e.target.value)}
                          className="min-w-0 flex-1 rounded-full border border-[#D6C9B8] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#2A1512]"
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
                              setActionToast("Pinned to shared group board.");
                            }
                          }}
                          className="inline-flex items-center gap-1 rounded-full bg-[#62C4DA]/45 px-3 py-1.5 text-xs font-semibold text-[#2A1512] hover:bg-[#62C4DA]/65"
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
                          className="min-w-0 flex-1 rounded-full border border-[#D6C9B8] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#2A1512]"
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
                            setActionToast("Sent event card in Direct Messages.");
                          }}
                          className="inline-flex items-center gap-1 rounded-full bg-[#FA855A]/75 px-3 py-1.5 text-xs font-semibold text-[#2A1512] hover:bg-[#FA855A]"
                        >
                          <Send className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Share DM</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {actionToast && (
                    <p role="status" className="text-xs font-semibold text-[#C93638]">
                      {actionToast}
                    </p>
                  )}
                </div>

                <p className="text-xs text-[#5E433D]">
                  Verified Source:{" "}
                  <a
                    href={ev.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium underline hover:text-[#C93638]"
                  >
                    {ev.source_url}
                  </a>
                  {ev.image_credit ? ` · Photo: ${ev.image_credit}` : ""}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </dialog>
  );
}
