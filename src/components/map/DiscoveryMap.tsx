"use client";

import React, { useEffect, useRef, useState } from "react";
import type { CommunityEvent, CommunityService, CountyRegion } from "@/types/sunroom";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";

const COUNTY_COLORS: Record<CountyRegion, string> = {
  Pasco: "#C93638",
  Hillsborough: "#FA855A",
  Pinellas: "#62C4DA",
  Hernando: "#2A1512",
  Polk: "#7C4D25",
  Manatee: "#3B6E52",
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
            html: `<div style="width:34px;height:34px;border-radius:9999px;background:#FFFFFF;color:#2A1512;border:2px solid #C93638;box-shadow:0 2px 8px rgba(42,21,18,0.18);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;">${count}</div>`,
            className: "sunroom-cluster-icon",
            iconSize: [34, 34],
          });
        },
      });

      for (const ev of events) {
        const markerColor = COUNTY_COLORS[ev.county] ?? "#2A1512";
        const icon = L.divIcon({
          className: "sunroom-map-marker",
          html: `<div style="width:24px;height:24px;border-radius:9999px;background:${markerColor};border:2px solid #FFFFFF;box-shadow:0 2px 6px rgba(42,21,18,0.28);display:flex;align-items:center;justify-content:center;"><span style="width:7px;height:7px;border-radius:9999px;background:#FFDE96;"></span></div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 24],
        });

        const marker = L.marker([ev.lat, ev.lng], { icon });
        const d = new Date(ev.start_time).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });

        const popupNode = document.createElement("div");
        popupNode.style.fontFamily = "var(--font-dm-sans), sans-serif";
        popupNode.style.color = "#2A1512";
        popupNode.style.minWidth = "210px";

        const titleEl = document.createElement("strong");
        titleEl.textContent = ev.title;
        titleEl.style.display = "block";
        titleEl.style.fontSize = "14px";
        titleEl.style.marginBottom = "4px";

        const metaEl = document.createElement("div");
        metaEl.textContent = `${ev.location} • ${d} • ${ev.price_label}`;
        metaEl.style.fontSize = "12px";
        metaEl.style.color = "#5E433D";
        metaEl.style.marginBottom = "10px";

        const btnEl = document.createElement("button");
        btnEl.type = "button";
        btnEl.textContent = "View Details";
        btnEl.style.background = "#C93638";
        btnEl.style.color = "#FAF7F2";
        btnEl.style.border = "none";
        btnEl.style.borderRadius = "9999px";
        btnEl.style.padding = "5px 14px";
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
        const markerColor = COUNTY_COLORS[svc.county] ?? "#2A1512";
        const icon = L.divIcon({
          className: "sunroom-service-marker",
          html: `<div style="width:24px;height:24px;border-radius:6px;background:${markerColor};border:2px solid #FFFFFF;box-shadow:0 2px 6px rgba(42,21,18,0.28);display:flex;align-items:center;justify-content:center;"><span style="width:8px;height:8px;border-radius:2px;background:#F6FFEA;"></span></div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 24],
        });

        const marker = L.marker([svc.lat, svc.lng], { icon });
        const popupNode = document.createElement("div");
        popupNode.style.fontFamily = "var(--font-dm-sans), sans-serif";
        popupNode.style.color = "#2A1512";
        popupNode.style.minWidth = "220px";

        const badgeEl = document.createElement("span");
        badgeEl.textContent = "Ongoing Service";
        badgeEl.style.display = "inline-block";
        badgeEl.style.fontSize = "10px";
        badgeEl.style.fontWeight = "700";
        badgeEl.style.background = "#FFDE96";
        badgeEl.style.padding = "2px 8px";
        badgeEl.style.borderRadius = "9999px";
        badgeEl.style.marginBottom = "4px";

        const titleEl = document.createElement("strong");
        titleEl.textContent = svc.name;
        titleEl.style.display = "block";
        titleEl.style.fontSize = "13px";
        titleEl.style.marginBottom = "4px";

        const metaEl = document.createElement("div");
        metaEl.textContent = `${svc.hours} • ${svc.phone}`;
        metaEl.style.fontSize = "12px";
        metaEl.style.color = "#5E433D";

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
          className="rounded-2xl border border-[#FFDE96] bg-[#FFDE96]/35 px-4 py-2 text-xs font-semibold text-[#2A1512]"
        >
          Map tiles couldn&apos;t load offline — markers remain interactive, or switch to List View anytime.
        </div>
      )}
      <div
        ref={containerRef}
        aria-label="Interactive map of Tampa Bay and nearby community events and services"
        className="relative z-0 isolate h-[480px] w-full overflow-hidden rounded-[22px] border border-[#E6DDD1] bg-[#FFFFFF] shadow-sm"
      />
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#5E433D]">
        {(Object.entries(COUNTY_COLORS) as [CountyRegion, string][]).map(([county, color]) => (
          <span key={county} className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
            {county} County
          </span>
        ))}
        <span className="inline-flex items-center gap-1.5 border-l border-[#E6DDD1] pl-4">
          <span className="h-3 w-3 rounded-[3px] bg-[#2A1512]" aria-hidden="true" />
          Square = Ongoing Service
        </span>
      </div>
    </div>
  );
}
