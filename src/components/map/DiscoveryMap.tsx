"use client";

import React, { useEffect, useRef, useState } from "react";
import type { CommunityEvent } from "@/types/sunroom";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";

interface DiscoveryMapProps {
  events: CommunityEvent[];
  onSelectEvent: (event: CommunityEvent) => void;
}

export function DiscoveryMap({ events, onSelectEvent }: DiscoveryMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const clusterRef = useRef<import("leaflet").Layer | null>(null);
  const onSelectRef = useRef(onSelectEvent);
  const [tileError, setTileError] = useState(false);

  onSelectRef.current = onSelectEvent;

  // Initialize Leaflet map once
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

  // Update only the MarkerClusterGroup layer when filtered events change (preserves pan/zoom)
  useEffect(() => {
    let cancelled = false;

    async function syncMarkers() {
      const L = (await import("leaflet")).default;
      const { MarkerClusterGroup } = await import("leaflet.markercluster");

      // Wait briefly if map is still initializing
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
            html: `<div style="width:36px;height:36px;border-radius:9999px;background:#FFDE96;color:#2A1512;border:2.5px solid #2A1512;box-shadow:2px 2px 0 #2A1512;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13px;">${count}</div>`,
            className: "sunroom-cluster-icon",
            iconSize: [36, 36],
          });
        },
      });

      for (const ev of events) {
        const markerColor = ev.county === "Pasco" ? "#C93638" : "#FA855A";
        const icon = L.divIcon({
          className: "sunroom-map-marker",
          html: `<div style="width:28px;height:28px;border-radius:9999px;background:${markerColor};border:2.5px solid #2A1512;box-shadow:2px 2px 0 #2A1512;display:flex;align-items:center;justify-content:center;"><span style="width:9px;height:9px;border-radius:9999px;background:#FFDE96;border:1.5px solid #2A1512;"></span></div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 28],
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
        metaEl.style.marginBottom = "8px";

        const btnEl = document.createElement("button");
        btnEl.type = "button";
        btnEl.textContent = "Flip Pin Details";
        btnEl.style.background = "#FFDE96";
        btnEl.style.color = "#2A1512";
        btnEl.style.border = "2px solid #2A1512";
        btnEl.style.borderRadius = "9999px";
        btnEl.style.padding = "4px 12px";
        btnEl.style.fontWeight = "700";
        btnEl.style.fontSize = "12px";
        btnEl.style.cursor = "pointer";
        btnEl.onclick = () => onSelectRef.current(ev);

        popupNode.appendChild(titleEl);
        popupNode.appendChild(metaEl);
        popupNode.appendChild(btnEl);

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
  }, [events]);

  return (
    <div className="space-y-3">
      {tileError && (
        <div
          role="status"
          className="rounded-2xl border-2 border-[#2A1512] bg-[#FFDE96] px-4 py-2 text-xs font-bold text-[#2A1512]"
        >
          Map tiles couldn&apos;t load (offline or restricted network) — markers remain clickable, or switch to List View anytime.
        </div>
      )}
      <div
        ref={containerRef}
        aria-label="Interactive map of Pasco and Hillsborough community events"
        className="h-[480px] w-full rounded-[24px] border-2 border-[#2A1512] bg-[#FFFDF5] shadow-[6px_6px_0px_#2A1512]"
      />
      <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-[#2A1512]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded-full border-2 border-[#2A1512] bg-[#C93638]" aria-hidden="true" />
          Pasco County Pin
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded-full border-2 border-[#2A1512] bg-[#FA855A]" aria-hidden="true" />
          Hillsborough County Pin
        </span>
      </div>
    </div>
  );
}
