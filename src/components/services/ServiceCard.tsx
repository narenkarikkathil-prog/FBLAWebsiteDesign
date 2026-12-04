"use client";

import React, { useState } from "react";
import { MapPin, Clock, Phone, Copy, Check, ShieldCheck, ExternalLink, Globe2 } from "lucide-react";
import type { CommunityService } from "@/types/sunroom";
import { SERVICE_CATEGORY_META, translateAccessTag, translateCardText } from "@/lib/i18n";
import { getTranslatedService } from "@/lib/i18n-services";
import { useSunroom } from "@/context/SunroomContext";

export function ServiceCard({ service }: { service: CommunityService }) {
  const { locale, t } = useSunroom();
  const [copiedPhone, setCopiedPhone] = useState(false);

  const meta = SERVICE_CATEGORY_META[service.service_category];
  const localized = getTranslatedService(service, locale);

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(service.phone);
    } catch {
      // Ignore clipboard errors
    }
    setCopiedPhone(true);
    window.setTimeout(() => setCopiedPhone(false), 1800);
  };

  return (
    <article className="editorial-card flex min-w-0 flex-col justify-between overflow-hidden bg-[#FFFFFF] p-5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold text-[#1E0A3C]"
            style={{ backgroundColor: meta.badgeBg }}
          >
            {locale === "es" ? meta.es : meta.en}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-semibold text-[#0F766E]">
            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
            {t("lastVerified")} {service.last_verified}
          </span>
        </div>

        <h3 className="mt-3 font-display text-base font-bold leading-snug text-[#1E0A3C]">
          {localized.name}
        </h3>
        <p className="mt-0.5 text-xs font-medium text-[#585163]">
          {translateCardText(service.org, locale)} ·{" "}
          {locale === "es" ? `Condado de ${service.county}` : `${service.county} County`}
        </p>

        <p className="mt-2.5 text-sm leading-relaxed text-[#3A3247]">
          {localized.description}
        </p>

        <dl className="mt-3 space-y-1.5 rounded-lg bg-[#F8F7FA] p-3 text-xs text-[#3A3247]">
          <div className="flex items-start gap-2">
            <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D1410C]" aria-hidden="true" />
            <div>
              <dt className="inline font-semibold text-[#1E0A3C]">{t("hoursLabel")}: </dt>
              <dd className="inline text-[#585163]">{localized.hours}</dd>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D1410C]" aria-hidden="true" />
            <dd className="text-[#585163]">{service.address}</dd>
          </div>
          <div className="flex items-start gap-2">
            <Globe2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D1410C]" aria-hidden="true" />
            <div>
              <dt className="inline font-semibold text-[#1E0A3C]">{t("languagesLabel")}: </dt>
              <dd className="inline text-[#585163]">
                {service.languages.map((lang) => translateCardText(lang, locale)).join(", ")}
              </dd>
            </div>
          </div>
        </dl>

        <p className="mt-2.5 text-xs text-[#585163]">
          <span className="font-semibold text-[#1E0A3C]">{t("eligibilityLabel")}: </span>
          {localized.eligibility}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {service.access_needs.map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-[#F8F7FA] px-2 py-0.5 text-[11px] font-medium text-[#585163]"
            >
              {translateAccessTag(tag, locale)}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EEEDF2] pt-3">
        <button
          type="button"
          onClick={() => void handleCopyPhone()}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#F8F7FA] px-3 text-xs font-semibold text-[#1E0A3C] transition-colors hover:bg-[#FFF0EB] hover:text-[#D1410C]"
        >
          {copiedPhone ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
              <span>{t("copied")}</span>
            </>
          ) : (
            <>
              <Phone className="h-3.5 w-3.5 text-[#D1410C]" aria-hidden="true" />
              <span>{service.phone}</span>
              <Copy className="h-3 w-3 text-[#716B7A]" aria-hidden="true" />
            </>
          )}
        </button>

        <a
          href={service.source_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-[#D1410C] hover:bg-[#FFF0EB]"
        >
          <span>{t("verifiedSource")}</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
