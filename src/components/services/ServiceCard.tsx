"use client";

import React, { useState } from "react";
import { MapPin, Clock, Phone, Copy, Check, ShieldCheck, ExternalLink, Globe2 } from "lucide-react";
import type { CommunityService } from "@/types/sunroom";
import { SERVICE_CATEGORY_META } from "@/lib/i18n";
import { useSunroom } from "@/context/SunroomContext";

export function ServiceCard({ service }: { service: CommunityService }) {
  const { locale, t } = useSunroom();
  const [copiedPhone, setCopiedPhone] = useState(false);

  const meta = SERVICE_CATEGORY_META[service.service_category];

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
    <article className="editorial-card flex min-w-0 flex-col justify-between overflow-hidden p-5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold text-[#2A1512]"
            style={{ backgroundColor: meta.badgeBg }}
          >
            {locale === "es" ? meta.es : meta.en}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#F6FFEA] px-2.5 py-0.5 text-[11px] font-semibold text-[#2A1512] ring-1 ring-[#E2D7C8]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#188038]" aria-hidden="true" />
            {t("lastVerified")} {service.last_verified}
          </span>
        </div>

        <h3 className="mt-3 font-serif text-lg font-semibold leading-snug text-[#2A1512]">
          {service.name}
        </h3>
        <p className="mt-0.5 text-xs font-medium text-[#5E433D]">
          {service.org} · {service.county} County
        </p>

        {locale === "es" && (
          <p className="mt-1.5 inline-block rounded-md bg-[#F3EDE4] px-2 py-0.5 text-[11px] font-medium text-[#5E433D]">
            {t("englishListingNote")}
          </p>
        )}

        <p className="mt-2.5 text-sm leading-relaxed text-[#2A1512]">
          {service.description}
        </p>

        <dl className="mt-3 space-y-1.5 rounded-xl border border-[#EFE8DC] bg-[#FAF7F2] p-3 text-xs text-[#2A1512]">
          <div className="flex items-start gap-2">
            <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C93638]" aria-hidden="true" />
            <div>
              <dt className="inline font-semibold">{t("hoursLabel")}: </dt>
              <dd className="inline text-[#5E433D]">{service.hours}</dd>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C93638]" aria-hidden="true" />
            <dd className="text-[#5E433D]">{service.address}</dd>
          </div>
          <div className="flex items-start gap-2">
            <Globe2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C93638]" aria-hidden="true" />
            <div>
              <dt className="inline font-semibold">{t("languagesLabel")}: </dt>
              <dd className="inline text-[#5E433D]">{service.languages.join(", ")}</dd>
            </div>
          </div>
        </dl>

        <p className="mt-2.5 text-xs text-[#5E433D]">
          <span className="font-semibold text-[#2A1512]">{t("eligibilityLabel")}: </span>
          {service.eligibility}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {service.access_needs.map((tag) => (
            <span
              key={tag}
              className="meta-pill bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-medium text-[#2A1512]"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EFE8DC] pt-3">
        <button
          type="button"
          onClick={() => void handleCopyPhone()}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#E2D7C8] bg-[#FAF7F2] px-3.5 py-1.5 text-xs font-semibold text-[#2A1512] hover:border-[#C93638]"
        >
          {copiedPhone ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#188038]" aria-hidden="true" />
              <span>{t("copied")}</span>
            </>
          ) : (
            <>
              <Phone className="h-3.5 w-3.5 text-[#C93638]" aria-hidden="true" />
              <span>{service.phone}</span>
              <Copy className="h-3 w-3 text-[#5E433D]" aria-hidden="true" />
            </>
          )}
        </button>

        <a
          href={service.source_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-[#C93638] hover:bg-[#F3EDE4]"
        >
          <span>{t("verifiedSource")}</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
