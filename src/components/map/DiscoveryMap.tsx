"use client";

import React, { useEffect, useRef, useState } from "react";
import type { CommunityEvent, CommunityService, CountyRegion } from "@/types/sunroom";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";

const COUNTY_COLORS: Record<CountyRegion, string> = {
  Pasco: "#D1410C",
  Hillsborough: "#F05537",
  Pinellas: "#0284C7",
  Hernando: "#1E0A3C",
  Polk: "#7C4D25",
  Manatee: "#0F766E",
};

interface DiscoveryMapProps {
  events: CommunityEvent[];
  services?: CommunityService[];
  onSelectEvent: (event: CommunityEvent) => void;
}

export function DiscoveryMap({ events, services = [], onSelectEvent }: DiscoveryMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const clusterRef = useRef<import("leaflet").Layer | null>(null);
  const onSelectRef = useRef(onSelectEvent);
  const [tileError, setTileError] = useState(false);

  onSelectRef.current = onSelectEvent;

  useEffect(() => {
    let cancelled = false;

    async function initMap() {
      const L = (await import("leaflet")).default;
      if (cancelled || !containerRef.current || mapRef.current) return;

      const map = L.map(containerRef.current, {
        center: [28.14, -82.46],
        zoom: 10,
        scrollWheelZoom: false,
      });
      mapRef.current = map;

      const tileLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 18,
      });
      tileLayer.on("tileerror", () => setTileError(true));
      tileLayer.on("tileload", () => setTileError(false));
      tileLayer.addTo(map);
    }

    void initMap();
    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function syncMarkers() {
      const L = (await import("leaflet")).default;
      const { MarkerClusterGroup } = await import("leaflet.markercluster");

      let attempts = 0;
      while (!mapRef.current && attempts < 20 && !cancelled) {
        await new Promise((r) => setTimeout(r, 50));
        attempts++;
      }
      if (cancelled || !mapRef.current) return;

      const map = mapRef.current;
      if (clusterRef.current) {
        map.removeLayer(clusterRef.current);
        clusterRef.current = null;
      }

      const cluster = new MarkerClusterGroup({
        maxClusterRadius: 42,
        spiderfyOnMaxZoom: true,
        showCoverageOnHover: false,
        iconCreateFunction: (c) => {
          const count = c.getChildCount();
          return L.divIcon({
            html: `<div style="width:34px;height:34px;border-radius:9999px;background:#FFFFFF;color:#1E0A3C;border:2px solid #D1410C;box-shadow:0 2px 8px rgba(30,10,60,0.18);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;">${count}</div>`,
            className: "sunroom-cluster-icon",
            iconSize: [34, 34],
          });
        },
      });

      for (const ev of events) {
        const markerColor = COUNTY_COLORS[ev.county] ?? "#1E0A3C";
        const icon = L.divIcon({
          className: "sunroom-map-marker",
          html: `<div style="width:24px;height:24px;border-radius:9999px;background:${markerColor};border:2px solid #FFFFFF;box-shadow:0 2px 6px rgba(30,10,60,0.28);display:flex;align-items:center;justify-content:center;"><span style="width:6px;height:6px;border-radius:9999px;background:#FFFFFF;"></span></div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 24],
        });

        const marker = L.marker([ev.lat, ev.lng], { icon });
        const d = new Date(ev.start_time).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });

        const popupNode = document.createElement("div");
        popupNode.style.fontFamily = "var(--font-sans), Inter, sans-serif";
        popupNode.style.color = "#1E0A3C";
        popupNode.style.minWidth = "210px";

        const titleEl = document.createElement("strong");
        titleEl.textContent = ev.title;
        titleEl.style.display = "block";
        titleEl.style.fontSize = "14px";
        titleEl.style.marginBottom = "4px";

        const metaEl = document.createElement("div");
        metaEl.textContent = `${ev.location} • ${d} • ${ev.price_label}`;
        metaEl.style.fontSize = "12px";
        metaEl.style.color = "#585163";
        metaEl.style.marginBottom = "10px";

        const btnEl = document.createElement("button");
        btnEl.type = "button";
        btnEl.textContent = "View Details";
        btnEl.style.background = "#D1410C";
        btnEl.style.color = "#FFFFFF";
        btnEl.style.border = "none";
        btnEl.style.borderRadius = "8px";
        btnEl.style.padding = "6px 12px";
        btnEl.style.fontWeight = "600";
        btnEl.style.fontSize = "12px";
        btnEl.style.cursor = "pointer";
        btnEl.onclick = () => onSelectRef.current(ev);

        popupNode.appendChild(titleEl);
        popupNode.appendChild(metaEl);
        popupNode.appendChild(btnEl);

        marker.bindPopup(popupNode);
        cluster.addLayer(marker);
      }

      for (const svc of services) {
        const markerColor = COUNTY_COLORS[svc.county] ?? "#1E0A3C";
        const icon = L.divIcon({
          className: "sunroom-service-marker",
          html: `<div style="width:24px;height:24px;border-radius:6px;background:${markerColor};border:2px solid #FFFFFF;box-shadow:0 2px 6px rgba(30,10,60,0.28);display:flex;align-items:center;justify-content:center;"><span style="width:7px;height:7px;border-radius:2px;background:#ECFDF5;"></span></div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 24],
        });

        const marker = L.marker([svc.lat, svc.lng], { icon });
        const popupNode = document.createElement("div");
        popupNode.style.fontFamily = "var(--font-sans), Inter, sans-serif";
        popupNode.style.color = "#1E0A3C";
        popupNode.style.minWidth = "220px";

        const badgeEl = document.createElement("span");
        badgeEl.textContent = "Ongoing Service";
        badgeEl.style.display = "inline-block";
        badgeEl.style.fontSize = "10px";
        badgeEl.style.fontWeight = "700";
        badgeEl.style.background = "#FFF0EB";
        badgeEl.style.color = "#D1410C";
        badgeEl.style.padding = "2px 8px";
        badgeEl.style.borderRadius = "6px";
        badgeEl.style.marginBottom = "4px";

        const titleEl = document.createElement("strong");
        titleEl.textContent = svc.name;
        titleEl.style.display = "block";
        titleEl.style.fontSize = "13px";
        titleEl.style.marginBottom = "4px";

        const metaEl = document.createElement("div");
        metaEl.textContent = `${svc.hours} • ${svc.phone}`;
        metaEl.style.fontSize = "12px";
        metaEl.style.color = "#585163";

        popupNode.appendChild(badgeEl);
        popupNode.appendChild(titleEl);
        popupNode.appendChild(metaEl);

        marker.bindPopup(popupNode);
        cluster.addLayer(marker);
      }

      const layer = cluster as unknown as import("leaflet").Layer;
      map.addLayer(layer);
      clusterRef.current = layer;
    }

    void syncMarkers();
    return () => {
      cancelled = true;
    };
  }, [events, services]);

  return (
    <div className="space-y-3">
      {tileError && (
        <div
          role="status"
          className="rounded-lg bg-[#FFF8E6] px-4 py-2 text-xs font-semibold text-[#1E0A3C]"
        >
          Map tiles couldn&apos;t load offline — markers remain interactive, or switch to List View anytime.
        </div>
      )}
      <div className="relative overflow-hidden rounded-2xl shadow-[0_2px_12px_rgba(30,10,60,0.08)]">
        <div
          ref={containerRef}
          aria-label="Interactive map of Tampa Bay and nearby community events and services"
          className="relative z-0 isolate h-[400px] w-full bg-[#F8F7FA] sm:h-[480px] lg:h-[540px]"
        />

        {/* Floating Map Legend Pill Overlaid at Bottom */}
        <div className="pointer-events-auto absolute bottom-3 left-1/2 z-[400] hidden max-w-[94%] -translate-x-1/2 flex-wrap items-center justify-center gap-x-4 gap-y-1.5 rounded-full border border-[#EEEDF2] bg-[#FFFFFF]/95 px-4 py-2 text-[11px] font-medium text-[#3A3247] shadow-[0_4px_16px_rgba(30,10,60,0.14)] backdrop-blur-xs sm:flex">
          {(Object.entries(COUNTY_COLORS) as [CountyRegion, string][]).map(([county, color]) => (
            <span key={county} className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
              {county}
            </span>
          ))}
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap border-l border-[#EEEDF2] pl-3">
            <span className="h-2.5 w-2.5 rounded-[3px] bg-[#1E0A3C]" aria-hidden="true" />
            Service
          </span>
        </div>
      </div>
    </div>
  );
}
