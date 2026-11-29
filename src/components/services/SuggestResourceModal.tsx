"use client";

import React, { useEffect, useRef, useState } from "react";
import { X, PlusCircle, ShieldCheck, Clock, CheckCircle2 } from "lucide-react";
import { useSunroom } from "@/context/SunroomContext";
import type { CountyRegion } from "@/types/sunroom";

const COUNTIES: CountyRegion[] = [
  "Pasco",
  "Hillsborough",
  "Pinellas",
  "Hernando",
  "Polk",
  "Manatee",
];

const ACCESS_OPTIONS = [
  "Wheelchair Accessible",
  "Free",
  "Spanish / Español",
  "Sensory-Friendly",
  "Transit Nearby",
];

export function SuggestResourceModal() {
  const {
    suggestModalOpen,
    setSuggestModalOpen,
    submissions,
    addResourceSubmission,
    toggleSubmissionStatus,
    locale,
    t,
  } = useSunroom();

  const dialogRef = useRef<HTMLDialogElement>(null);
  const pointerDownTargetRef = useRef<EventTarget | null>(null);

  const [kind, setKind] = useState<"service" | "event">("service");
  const [title, setTitle] = useState("");
  const [org, setOrg] = useState("");
  const [county, setCounty] = useState<CountyRegion>("Pasco");
  const [address, setAddress] = useState("");
  const [hoursOrDate, setHoursOrDate] = useState("");
  const [phoneOrUrl, setPhoneOrUrl] = useState("");
  const [eligibility, setEligibility] = useState("");
  const [description, setDescription] = useState("");
  const [accessNeeds, setAccessNeeds] = useState<string[]>(["Free"]);
  const [justSubmitted, setJustSubmitted] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (suggestModalOpen && !dialog.open) {
      dialog.showModal();
    } else if (!suggestModalOpen && dialog.open) {
      dialog.close();
    }
  }, [suggestModalOpen]);

  const toggleAccess = (tag: string) => {
    setAccessNeeds((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
    );
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) {
      e.currentTarget.reportValidity();
      return;
    }
    addResourceSubmission({
      kind,
      title: title.trim(),
      org: org.trim(),
      county,
      address: address.trim(),
      hours_or_date: hoursOrDate.trim(),
      phone_or_url: phoneOrUrl.trim(),
      eligibility: eligibility.trim() || "Open to local residents",
      description: description.trim(),
      access_needs: accessNeeds,
    });
    setTitle("");
    setOrg("");
    setAddress("");
    setHoursOrDate("");
    setPhoneOrUrl("");
    setEligibility("");
    setDescription("");
    setJustSubmitted(true);
  };

  if (!suggestModalOpen) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="suggest-resource-title"
      onCancel={(e) => {
        e.preventDefault();
        setSuggestModalOpen(false);
      }}
      onPointerDown={(e) => {
        pointerDownTargetRef.current = e.target;
      }}
      onPointerUp={(e) => {
        if (pointerDownTargetRef.current === dialogRef.current && e.target === dialogRef.current) {
          setSuggestModalOpen(false);
        }
      }}
      className="w-full max-w-2xl"
    >
      <div className="max-h-[88dvh] overflow-y-auto rounded-3xl border border-[#E6DDD1] bg-[#FFFFFF] p-5 text-[#2A1512] shadow-2xl sm:p-6">
        <div className="flex items-start justify-between gap-3 border-b border-[#EFE8DC] pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFDE96] px-2.5 py-0.5 text-xs font-semibold text-[#2A1512]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {locale === "es" ? "Flujo Moderado por la Comunidad" : "Moderated Community Intake"}
            </span>
            <h2 id="suggest-resource-title" className="mt-2 font-serif text-xl font-bold text-[#2A1512] sm:text-2xl">
              {t("suggestResource")}
            </h2>
            <p className="mt-1 text-xs text-[#5E433D] sm:text-sm">
              {locale === "es"
                ? "Las sugerencias entran en revisión antes de publicarse para proteger la precisión de los recursos."
                : "New submissions enter a Pending Verification queue before publishing to keep local listings accurate and safe."}
            </p>
          </div>
          <button
            type="button"
            autoFocus
            onClick={() => setSuggestModalOpen(false)}
            aria-label={locale === "es" ? "Cerrar ventana" : "Close modal"}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E6DDD1] bg-[#FAF7F2] text-[#2A1512] hover:border-[#C93638]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {justSubmitted && (
          <div
            role="status"
            className="mt-4 flex items-center gap-2 rounded-2xl border border-[#188038]/30 bg-[#F6FFEA] px-4 py-3 text-sm font-medium text-[#2A1512]"
          >
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[#188038]" aria-hidden="true" />
            <span>
              {locale === "es"
                ? "Enviado a la cola de verificación comunitaria."
                : "Submitted to Pending Community Verification! You can test moderator approval below."}
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="flex gap-2">
            {(["service", "event"] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={kind === option}
                onClick={() => setKind(option)}
                className={`min-h-[44px] flex-1 rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  kind === option
                    ? "bg-[#2A1512] text-[#FAF7F2]"
                    : "border border-[#E6DDD1] bg-[#FAF7F2] text-[#2A1512] hover:bg-[#F3EDE4]"
                }`}
              >
                {option === "service"
                  ? locale === "es"
                    ? "Servicio Continuo / Org"
                    : "Ongoing Service / Org"
                  : locale === "es"
                    ? "Evento Comunitario"
                    : "Community Event"}
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="sub-title" className="block text-xs font-semibold text-[#2A1512]">
                {locale === "es" ? "Nombre del Recurso *" : "Resource or Event Name *"}
              </label>
              <input
                id="sub-title"
                required
                minLength={3}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Wesley Chapel Mobile Pantry"
                className="mt-1 w-full rounded-xl border border-[#E6DDD1] bg-[#FAF7F2] px-3 py-2.5 text-sm text-[#2A1512] invalid:user-invalid:border-[#C93638]"
              />
            </div>
            <div>
              <label htmlFor="sub-org" className="block text-xs font-semibold text-[#2A1512]">
                {locale === "es" ? "Organización *" : "Hosting Organization *"}
              </label>
              <input
                id="sub-org"
                required
                minLength={2}
                value={org}
                onChange={(e) => setOrg(e.target.value)}
                placeholder="e.g., Pasco Food Coalition"
                className="mt-1 w-full rounded-xl border border-[#E6DDD1] bg-[#FAF7F2] px-3 py-2.5 text-sm text-[#2A1512]"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="sub-county" className="block text-xs font-semibold text-[#2A1512]">
                {locale === "es" ? "Condado *" : "County *"}
              </label>
              <select
                id="sub-county"
                value={county}
                onChange={(e) => setCounty(e.target.value as CountyRegion)}
                className="mt-1 w-full rounded-xl border border-[#E6DDD1] bg-[#FAF7F2] px-3 py-2.5 text-sm text-[#2A1512]"
              >
                {COUNTIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="sub-address" className="block text-xs font-semibold text-[#2A1512]">
                {locale === "es" ? "Dirección *" : "Street Address *"}
              </label>
              <input
                id="sub-address"
                required
                minLength={5}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g., 28100 Puppy Ln, Wesley Chapel, FL"
                className="mt-1 w-full rounded-xl border border-[#E6DDD1] bg-[#FAF7F2] px-3 py-2.5 text-sm text-[#2A1512]"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="sub-hours" className="block text-xs font-semibold text-[#2A1512]">
                {locale === "es" ? "Horario o Fecha *" : "Hours or Date/Time *"}
              </label>
              <input
                id="sub-hours"
                required
                value={hoursOrDate}
                onChange={(e) => setHoursOrDate(e.target.value)}
                placeholder="e.g., Sat 9:00 AM – 1:00 PM"
                className="mt-1 w-full rounded-xl border border-[#E6DDD1] bg-[#FAF7F2] px-3 py-2.5 text-sm text-[#2A1512]"
              />
            </div>
            <div>
              <label htmlFor="sub-contact" className="block text-xs font-semibold text-[#2A1512]">
                {locale === "es" ? "Teléfono o Sitio Oficial *" : "Phone or Official URL *"}
              </label>
              <input
                id="sub-contact"
                required
                value={phoneOrUrl}
                onChange={(e) => setPhoneOrUrl(e.target.value)}
                placeholder="e.g., (813) 555-0199"
                className="mt-1 w-full rounded-xl border border-[#E6DDD1] bg-[#FAF7F2] px-3 py-2.5 text-sm text-[#2A1512]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="sub-eligibility" className="block text-xs font-semibold text-[#2A1512]">
              {locale === "es" ? "Requisitos / Elegibilidad" : "Eligibility / Cost"}
            </label>
            <input
              id="sub-eligibility"
              value={eligibility}
              onChange={(e) => setEligibility(e.target.value)}
              placeholder="e.g., Free for all Pasco residents; no ID required"
              className="mt-1 w-full rounded-xl border border-[#E6DDD1] bg-[#FAF7F2] px-3 py-2.5 text-sm text-[#2A1512]"
            />
          </div>

          <div>
            <label htmlFor="sub-desc" className="block text-xs font-semibold text-[#2A1512]">
              {locale === "es" ? "Descripción *" : "Description *"}
            </label>
            <textarea
              id="sub-desc"
              required
              minLength={10}
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Briefly describe what this program offers..."
              className="mt-1 w-full rounded-xl border border-[#E6DDD1] bg-[#FAF7F2] px-3 py-2 text-sm text-[#2A1512]"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#2A1512]">
              {locale === "es" ? "Etiquetas de Accesibilidad" : "Accessibility & Support Tags"}
            </span>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {ACCESS_OPTIONS.map((tag) => {
                const selected = accessNeeds.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleAccess(tag)}
                    className={`min-h-[36px] rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      selected
                        ? "bg-[#62C4DA] font-semibold text-[#2A1512]"
                        : "border border-[#E6DDD1] bg-[#FAF7F2] text-[#5E433D]"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSuggestModalOpen(false)}
              className="min-h-[44px] rounded-full border border-[#E6DDD1] bg-[#FFFFFF] px-4 py-2 text-sm font-semibold text-[#2A1512] hover:bg-[#F3EDE4]"
            >
              {locale === "es" ? "Cancelar" : "Cancel"}
            </button>
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#C93638] px-5 py-2 text-sm font-semibold text-[#FAF7F2] hover:opacity-95"
            >
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              <span>{locale === "es" ? "Enviar para Verificación" : "Submit for Verification"}</span>
            </button>
          </div>
        </form>

        {submissions.length > 0 && (
          <div className="mt-6 border-t border-[#EFE8DC] pt-4">
            <h3 className="font-serif text-sm font-semibold text-[#2A1512]">
              {locale === "es"
                ? `Cola de Moderación (${submissions.length})`
                : `Community Verification Queue (${submissions.length})`}
            </h3>
            <ul className="mt-2 space-y-2">
              {submissions.map((sub) => (
                <li
                  key={sub.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E6DDD1] bg-[#FAF7F2] px-3 py-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#2A1512]">
                      {sub.title} <span className="font-normal text-[#5E433D]">· {sub.county}</span>
                    </p>
                    <p className="text-[#5E433D]">{sub.org} · {sub.hours_or_date}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold ${
                        sub.status === "verified"
                          ? "bg-[#F6FFEA] text-[#188038] ring-1 ring-[#188038]/30"
                          : "bg-[#FFDE96] text-[#2A1512]"
                      }`}
                    >
                      {sub.status === "verified" ? (
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <Clock className="h-3 w-3" aria-hidden="true" />
                      )}
                      {sub.status === "verified" ? t("verifiedBadge") : t("pendingVerificationBadge")}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleSubmissionStatus(sub.id)}
                      className="min-h-[44px] rounded-full border border-[#E6DDD1] bg-[#FFFFFF] px-3 py-1 font-semibold text-[#2A1512] hover:border-[#C93638]"
                    >
                      {sub.status === "verified" ? "Revert" : "Demo: Approve"}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </dialog>
  );
}
