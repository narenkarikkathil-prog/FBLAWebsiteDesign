"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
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
import { filterGroupsForUser } from "@/lib/data-client";
import { EventMedia } from "@/components/pins/EventMedia";
import { getCategoryLabel } from "@/lib/constants";
import { trackMetric } from "@/lib/analytics";
import { translateAccessTag, translateCardText, translatePriceLabel } from "@/lib/i18n";
import { formatEventDateLong, formatEventTime } from "@/lib/time";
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
    addEventToGroup,
    demoUsers,
    friendships,
    activeUser,
    isAuthenticated,
    sendDirectMessage,
    locale,
  } = useSunroom();
  const es = locale === "es";

  const acceptedFriends = useMemo(
    () =>
      demoUsers.filter((u) => {
        if (u.id === activeUser.id) return false;
        return friendships.some(
          (f) =>
            f.status === "accepted" &&
            ((f.user_a === activeUser.id && f.user_b === u.id) ||
              (f.user_b === activeUser.id && f.user_a === u.id)),
        );
      }),
    [demoUsers, friendships, activeUser.id],
  );

  const myGroups = useMemo(
    () => filterGroupsForUser(groups, activeUser),
    [groups, activeUser],
  );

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
      const firstGroup = myGroups[0]?.id ?? "";
      setSelectedBoardId((prev) =>
        myGroups.some((g) => g.id === prev) ? prev : firstGroup,
      );
      const firstFriend = acceptedFriends[0]?.id ?? "";
      setSelectedFriendId((prev) =>
        acceptedFriends.some((f) => f.id === prev) ? prev : firstFriend,
      );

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
                className="backface-hidden pointer-events-none absolute inset-0 overflow-hidden rounded-[24px] border border-[#EEEDF2] bg-[#FFFFFF] p-6 shadow-2xl"
              >
                <h2 className="font-display text-2xl font-semibold text-[#1E0A3C]">{ev.title}</h2>
                <p className="mt-1 text-sm text-[#585163]">{ev.org}</p>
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
              className="backface-hidden max-h-[85dvh] overflow-y-auto rounded-[24px] border border-[#EEEDF2] bg-[#FFFFFF] p-6 text-[#1E0A3C] shadow-2xl sm:p-8"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#EEEDF2] pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {ev.category.map((c) => (
                      <span
                        key={c}
                        className="rounded-full bg-[#EEEDF2] px-2.5 py-0.5 text-xs font-semibold text-[#1E0A3C]"
                      >
                        {getCategoryLabel(c, locale)}
                      </span>
                    ))}
                    <span className="rounded-full bg-[#62C4DA]/30 px-2.5 py-0.5 text-xs font-semibold text-[#1E0A3C]">
                      {es ? `Condado de ${ev.county}` : `${ev.county} County`}
                    </span>
                  </div>
                  <h1 id="pin-modal-title" className="mt-2 font-display text-2xl font-semibold leading-tight text-[#1E0A3C] sm:text-3xl">
                    {translateCardText(ev.title, locale)}
                  </h1>
                  <p className="mt-1 text-sm font-medium text-[#585163]">
                    {es ? `Organizado por ${translateCardText(ev.org, locale)}` : `Hosted by ${ev.org}`}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeEventModal}
                  autoFocus
                  aria-label={es ? "Cerrar detalles del evento" : "Close event details"}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#D2D0D7] bg-[#F8F7FA] text-[#1E0A3C] hover:bg-[#EEEDF2]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {ev.status !== "active" && (
                <div className="mt-4 rounded-xl border border-[#FFDE96] bg-[#FFDE96]/35 p-3 text-sm font-medium text-[#1E0A3C]">
                  <strong className="text-[#D1410C]">
                    {es ? "Actualización de Horario" : `Schedule Update (${ev.status.replace("_", " ")})`}:
                  </strong>{" "}
                  {ev.status_note ?? (es ? "Consulta la página del organizador." : "Check organizer page for updated timing.")}
                </div>
              )}

              <div className="mt-5 space-y-5">
                <p className="text-base leading-relaxed text-[#1E0A3C]">{translateCardText(ev.description, locale)}</p>

                <div className="grid gap-4 rounded-2xl bg-[#FFF0EB]/60 p-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-[#585163]">
                      {es ? "Cuándo y costo" : "When & cost"}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#1E0A3C]">
                      {formatEventDateLong(ev.start_time, locale)}
                    </p>
                    <p className="text-sm text-[#1E0A3C]">
                      {formatEventTime(ev.start_time, locale)} ·{" "}
                      <span className="font-semibold text-[#D1410C]">
                        {translatePriceLabel(ev.price_label, ev.price, locale)}
                      </span>
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#585163]">
                      {es ? "Dónde" : "Where"}
                    </p>
                    <p className="mt-1 flex items-start gap-1.5 text-sm font-semibold text-[#1E0A3C]">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D1410C]" aria-hidden="true" />
                      <span>{ev.location}</span>
                    </p>
                    <p className="text-xs text-[#585163]">{ev.address}</p>
                  </div>
                </div>

                {ev.access_needs.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-[#585163]">
                      {es ? "Accesibilidad:" : "Accessibility:"}
                    </span>
                    {ev.access_needs.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-[#EEEDF2] bg-[#F8F7FA] px-2.5 py-0.5 text-xs font-medium text-[#1E0A3C]"
                      >
                        {translateAccessTag(tag, locale)}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleStar(ev.id)}
                    aria-pressed={isStarred}
                    aria-label={
                      isStarred
                        ? es
                          ? "Quitar destacado"
                          : "Remove star"
                        : es
                          ? "Destacar evento"
                          : "Star event"
                    }
                    title={
                      isStarred
                        ? es
                          ? "Destacado"
                          : "Starred"
                        : es
                          ? "Destacar"
                          : "Star"
                    }
                    className={`inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border transition-colors ${
                      isStarred
                        ? "border-[#D1410C] bg-[#D1410C] text-white"
                        : "border-[#EEEDF2] bg-[#F8F7FA] text-[#1E0A3C] hover:border-[#D1410C] hover:text-[#D1410C]"
                    }`}
                  >
                    <Star className="h-4.5 w-4.5" fill={isStarred ? "currentColor" : "none"} aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleBookmark(ev.id)}
                    aria-pressed={isBookmarked}
                    aria-label={
                      isBookmarked
                        ? es
                          ? "Quitar marcador"
                          : "Remove bookmark"
                        : es
                          ? "Guardar evento"
                          : "Bookmark event"
                    }
                    title={
                      isBookmarked
                        ? es
                          ? "Guardado"
                          : "Bookmarked"
                        : es
                          ? "Guardar"
                          : "Bookmark"
                    }
                    className={`inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border transition-colors ${
                      isBookmarked
                        ? "border-[#1E0A3C] bg-[#1E0A3C] text-white"
                        : "border-[#EEEDF2] bg-[#F8F7FA] text-[#1E0A3C] hover:border-[#1E0A3C]"
                    }`}
                  >
                    <Bookmark className="h-4.5 w-4.5" fill={isBookmarked ? "currentColor" : "none"} aria-hidden="true" />
                  </button>

                  <a
                    href={ev.signup_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      trackMetric("signup_click");
                      setClickedSignup(true);
                    }}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#D1410C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B8380A] sm:text-sm"
                  >
                    <span>{es ? "Ir al registro" : "Sign up on organizer page"}</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    aria-pressed={isSignedUp}
                    title={
                      isSignedUp
                        ? es
                          ? "Marcado como inscrito"
                          : "Marked as signed up"
                        : es
                          ? "Haz clic después de inscribirte"
                          : "Click after signing up"
                    }
                    onClick={() => {
                      setSignedUp(ev.id, !isSignedUp);
                      setClickedSignup(false);
                    }}
                    className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E0A3C] sm:text-sm ${
                      isSignedUp
                        ? "border-[#0F766E] bg-[#0F766E] text-white shadow-xs hover:bg-[#0D655E]"
                        : clickedSignup
                          ? "border-[#D1410C] bg-[#FFF0EB] text-[#D1410C] shadow-xs ring-2 ring-[#D1410C]/20 hover:shadow-sm"
                          : "border-[#D1410C]/40 bg-white text-[#D1410C] shadow-xs hover:border-[#D1410C] hover:bg-[#FFF0EB] hover:shadow-sm"
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{isSignedUp ? (es ? "¡Inscrito!" : "Signed up!") : es ? "Ya me inscribí" : "I signed up"}</span>
                  </button>
                </div>

                {(clickedSignup || isSignedUp) && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#FFDE96] bg-[#FFDE96]/35 p-3.5">
                    {isSignedUp ? (
                      <p className="flex items-center gap-2 text-sm font-semibold text-[#1E0A3C]">
                        <CheckCircle2 className="h-4 w-4 text-[#D1410C]" aria-hidden="true" />
                        {es ? "Marcado como Asistiré en Mis Guardados" : "Marked as Going in My Stuff"}
                      </p>
                    ) : (
                      <p className="text-sm font-semibold text-[#1E0A3C]">
                        {es
                          ? `¿Terminaste de inscribirte en el sitio de ${ev.org}?`
                          : `Did you finish signing up on ${ev.org}'s site?`}
                      </p>
                    )}
                    <div className="flex items-center gap-2">
                      {!isSignedUp ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setSignedUp(ev.id, true)}
                            className="rounded-full bg-[#D1410C] px-3.5 py-1 text-xs font-semibold text-[#F8F7FA]"
                          >
                            {es ? "Sí, me inscribí" : "Yes, I signed up"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setClickedSignup(false)}
                            className="rounded-full border border-[#D2D0D7] bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#1E0A3C]"
                          >
                            {es ? "Todavía no" : "Not yet"}
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSignedUp(ev.id, false)}
                          className="rounded-full border border-[#D2D0D7] bg-[#FFFFFF] px-3 py-1 text-xs font-medium text-[#1E0A3C]"
                        >
                          {es ? "Deshacer" : "Undo"}
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {!isAuthenticated ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F8F7FA] p-4">
                    <div className="flex items-center gap-2 text-xs text-[#585163]">
                      <Lock className="h-4 w-4 shrink-0 text-[#D1410C]" aria-hidden="true" />
                      <span>
                        {es
                          ? "Inicia sesión para compartir eventos con amigos o agregarlos a grupos."
                          : "Sign in to share events with friends or add to event groups."}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        href="/account?mode=signin"
                        onClick={() => closeEventModal()}
                        className="rounded-lg border border-[#D2D0D7] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#1E0A3C] hover:bg-[#EEEDF2]"
                      >
                        {es ? "Iniciar Sesión" : "Sign In"}
                      </Link>
                      <Link
                        href="/account?mode=signup"
                        onClick={() => closeEventModal()}
                        className="rounded-lg bg-[#D1410C] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#B8380A]"
                      >
                        {es ? "Crear Cuenta" : "Sign Up"}
                      </Link>
                    </div>
                  </div>
                ) : (
                <div className="space-y-4 border-t border-[#EEEDF2] pt-4">
                  {/* Visibility segmented control */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#585163]">
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{es ? "Visibilidad" : "Visibility"}</span>
                    </span>
                    <div className="inline-flex rounded-full bg-[#F8F7FA] p-1">
                      <button
                        type="button"
                        aria-pressed={visibility === "private"}
                        onClick={() => setVisibility(ev.id, "private", null)}
                        className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                          visibility === "private"
                            ? "bg-[#FFFFFF] text-[#1E0A3C] shadow-xs"
                            : "text-[#585163] hover:text-[#1E0A3C]"
                        }`}
                      >
                        {es ? "Privado" : "Private"}
                      </button>
                      <button
                        type="button"
                        aria-pressed={visibility === "friends"}
                        onClick={() => setVisibility(ev.id, "friends", null)}
                        className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                          visibility === "friends"
                            ? "bg-[#FFFFFF] text-[#1E0A3C] shadow-xs"
                            : "text-[#585163] hover:text-[#1E0A3C]"
                        }`}
                      >
                        {es ? "Amigos" : "Friends"}
                      </button>
                    </div>
                  </div>

                  {/* Clean Add to Group & Send to Friend rows */}
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {myGroups.length > 0 && (
                      <div className="flex items-center gap-1.5 rounded-full bg-[#F8F7FA] p-1 pl-3.5">
                        <select
                          aria-label="Choose an event group"
                          value={selectedBoardId}
                          onChange={(e) => setSelectedBoardId(e.target.value)}
                          className="h-8 min-w-0 flex-1 cursor-pointer bg-transparent py-0 text-xs font-medium text-[#1E0A3C] focus:outline-none"
                        >
                          {myGroups.map((g) => (
                            <option key={g.id} value={g.id}>
                              {g.name}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            if (selectedBoardId) {
                              addEventToGroup(selectedBoardId, ev.id);
                              setActionToast(es ? "Agregado al grupo." : "Added to event group.");
                            }
                          }}
                          className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#FFF0EB] px-3.5 text-xs font-semibold text-[#D1410C] transition-colors hover:bg-[#D1410C] hover:text-white"
                        >
                          <Users className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{es ? "Agregar" : "Add to group"}</span>
                        </button>
                      </div>
                    )}

                    {acceptedFriends.length > 0 ? (
                      <div className="flex items-center gap-1.5 rounded-full bg-[#F8F7FA] p-1 pl-3.5">
                        <select
                          aria-label="Choose friend to message"
                          value={selectedFriendId}
                          onChange={(e) => setSelectedFriendId(e.target.value)}
                          className="h-8 min-w-0 flex-1 cursor-pointer bg-transparent py-0 text-xs font-medium text-[#1E0A3C] focus:outline-none"
                        >
                          {acceptedFriends.map((u) => (
                            <option key={u.id} value={u.id}>
                              {u.name}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!selectedFriendId) return;
                            await sendDirectMessage(
                              selectedFriendId,
                              `Check out "${ev.title}" in ${ev.county} County!`,
                              ev.id,
                            );
                            setActionToast(es ? "Enviado por mensaje." : "Sent in messages.");
                          }}
                          className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#1E0A3C] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#3A3247]"
                        >
                          <Send className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{es ? "Enviar" : "Send"}</span>
                        </button>
                      </div>
                    ) : (
                      <p className="self-center text-xs text-[#585163]">
                        {es
                          ? "Agrega amigos en Social para enviar eventos."
                          : "Add friends in Social to send events."}
                      </p>
                    )}
                  </div>

                  {actionToast && (
                    <p role="status" className="text-xs font-semibold text-[#0F766E]">
                      {actionToast}
                    </p>
                  )}
                </div>
                )}

                <p className="text-xs text-[#585163]">
                  {es ? "Fuente verificada:" : "Verified Source:"}{" "}
                  <a
                    href={ev.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium underline hover:text-[#D1410C]"
                  >
                    {ev.source_url}
                  </a>
                  {ev.image_credit ? ` · ${es ? "Foto:" : "Photo:"} ${ev.image_credit}` : ""}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </dialog>
  );
}
