"use client";

import React, { useEffect, useRef, useState } from "react";
import type { CommunityEvent, CommunityService, CountyRegion } from "@/types/sunroom";
import { formatEventDate } from "@/lib/time";
import { ChevronDown, ChevronUp, Layers } from "lucide-react";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";

export const COUNTY_COLORS: Record<CountyRegion, string> = {
  Pasco: "#D1410C",
  Hillsborough: "#1D4ED8",
  Pinellas: "#0F766E",
  Hernando: "#7C3AED",
  Polk: "#B45309",
  Manatee: "#BE185D",
};

interface DiscoveryMapProps {
  events: CommunityEvent[];
  services?: CommunityService[];
  highlightedEventId?: string | null;
  onSelectEvent: (event: CommunityEvent) => void;
  onVisibleEventsChange?: (visibleIds: Set<string>) => void;
}

export function DiscoveryMap({
  events,
  services = [],
  highlightedEventId = null,
  onSelectEvent,
  onVisibleEventsChange,
}: DiscoveryMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const clusterRef = useRef<import("leaflet").Layer | null>(null);
  const markersByIdRef = useRef<Map<string, import("leaflet").Marker>>(new Map());
  const onSelectRef = useRef(onSelectEvent);
  const onVisibleRef = useRef(onVisibleEventsChange);
  const eventsRef = useRef(events);
  const [tileError, setTileError] = useState(false);
  const [legendOpen, setLegendOpen] = useState(false);

  onSelectRef.current = onSelectEvent;
  onVisibleRef.current = onVisibleEventsChange;
  eventsRef.current = events;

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

      const tileLayer = L.tileLayer(
        "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
          attribution: "&copy; OpenStreetMap contributors",
          maxZoom: 18,
        },
      );
      tileLayer.on("tileerror", () => setTileError(true));
      tileLayer.on("tileload", () => setTileError(false));
      tileLayer.addTo(map);

      const tilePane = map.getPane("tilePane");
      if (tilePane) {
        tilePane.style.filter = "grayscale(0.35) brightness(1.06) contrast(0.92) sepia(0.16)";
      }

      const emitVisible = () => {
        if (!onVisibleRef.current || !mapRef.current) return;
        const bounds = mapRef.current.getBounds();
        const visible = new Set<string>();
        for (const ev of eventsRef.current) {
          if (bounds.contains([ev.lat, ev.lng])) {
            visible.add(ev.id);
          }
        }
        onVisibleRef.current(visible);
      };

      map.on("moveend", emitVisible);
      map.on("zoomend", emitVisible);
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
      markersByIdRef.current.clear();

      const cluster = new MarkerClusterGroup({
        maxClusterRadius: 42,
        spiderfyOnMaxZoom: true,
        showCoverageOnHover: false,
        iconCreateFunction: (c) => {
          const count = c.getChildCount();
          return L.divIcon({
            html: `<div style="width:36px;height:36px;border-radius:9999px;background:#FFF0EB;color:#1E0A3C;border:2.5px solid #D1410C;box-shadow:0 0 0 4px rgba(255,222,150,0.6),0 3px 10px rgba(30,10,60,0.18);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;">${count}</div>`,
            className: "sunroom-cluster-icon",
            iconSize: [36, 36],
          });
        },
      });

      for (const ev of events) {
        const markerColor = COUNTY_COLORS[ev.county] ?? "#1E0A3C";
        const isHighlighted = ev.id === highlightedEventId;
        const size = isHighlighted ? 30 : 24;
        const icon = L.divIcon({
          className: "sunroom-map-marker",
          html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${markerColor};border:${isHighlighted ? "3px solid #FFDE96" : "2px solid #FFFFFF"};box-shadow:${isHighlighted ? "0 0 0 4px rgba(209,65,12,0.35),0 4px 12px rgba(30,10,60,0.35)" : "0 2px 6px rgba(30,10,60,0.28)"};display:flex;align-items:center;justify-content:center;"><span style="width:6px;height:6px;border-radius:9999px;background:#FFFFFF;"></span></div>`,
          iconSize: [size, size],
          iconAnchor: [size / 2, size],
        });

        const marker = L.marker([ev.lat, ev.lng], { icon });
        markersByIdRef.current.set(ev.id, marker);

        const d = formatEventDate(ev.start_time, "en");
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
        metaEl.textContent = `${ev.location} · ${d} · ${ev.price_label}`;
        metaEl.style.fontSize = "12px";
        metaEl.style.color = "#585163";
        metaEl.style.marginBottom = "10px";

        const btnEl = document.createElement("button");
        btnEl.type = "button";
        btnEl.textContent = "Open details";
        btnEl.style.background = "#D1410C";
        btnEl.style.color = "#FFFFFF";
        btnEl.style.border = "none";
        btnEl.style.borderRadius = "9999px";
        btnEl.style.padding = "6px 14px";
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
        const icon = L.divIcon({
          className: "sunroom-service-marker",
          html: `<div style="width:24px;height:24px;border-radius:6px;background:#1E0A3C;border:2px solid #FFFFFF;box-shadow:0 2px 6px rgba(30,10,60,0.28);display:flex;align-items:center;justify-content:center;color:#FFDE96;font-size:10px;font-weight:800;">S</div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 24],
        });

        const marker = L.marker([svc.lat, svc.lng], { icon });
        const popupNode = document.createElement("div");
        popupNode.style.fontFamily = "var(--font-sans), Inter, sans-serif";
        popupNode.style.color = "#1E0A3C";
        popupNode.style.minWidth = "220px";

        const badgeEl = document.createElement("span");
        badgeEl.textContent = `Service · ${svc.county}`;
        badgeEl.style.display = "inline-block";
        badgeEl.style.fontSize = "10px";
        badgeEl.style.fontWeight = "700";
        badgeEl.style.background = "#FFF0EB";
        badgeEl.style.color = "#D1410C";
        badgeEl.style.padding = "2px 8px";
        badgeEl.style.borderRadius = "9999px";
        badgeEl.style.marginBottom = "4px";

        const titleEl = document.createElement("strong");
        titleEl.textContent = svc.name;
        titleEl.style.display = "block";
        titleEl.style.fontSize = "13px";
        titleEl.style.marginBottom = "4px";

        const metaEl = document.createElement("div");
        metaEl.textContent = `${svc.hours} · ${svc.phone}`;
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

      if (onVisibleRef.current) {
        const bounds = map.getBounds();
        const visible = new Set<string>();
        for (const ev of events) {
          if (bounds.contains([ev.lat, ev.lng])) {
            visible.add(ev.id);
          }
        }
        onVisibleRef.current(visible);
      }
    }

    void syncMarkers();
    return () => {
      cancelled = true;
    };
  }, [events, services, highlightedEventId]);

  return (
    <div className="space-y-3">
      {tileError && (
        <div
          role="status"
          className="rounded-xl bg-[#FFF8E6] px-4 py-2 text-xs font-semibold text-[#1E0A3C]"
        >
          Map tiles could not load right now. Pins still work, or you can browse the list.
        </div>
      )}
      <div className="relative overflow-hidden rounded-2xl shadow-[0_2px_12px_rgba(30,10,60,0.08)]">
        <div
          ref={containerRef}
          aria-label="Interactive map of Tampa Bay community events and services"
          className="relative z-0 isolate h-[360px] w-full bg-[#FFF0EB]/40 sm:h-[480px] lg:h-[580px]"
        />

        {/* Collapsible Legend Chip */}
        <div className="pointer-events-auto absolute bottom-3 left-3 z-[400] max-w-[calc(100%-24px)]">
          <button
            type="button"
            aria-expanded={legendOpen}
            onClick={() => setLegendOpen((p) => !p)}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-[#EEEDF2] bg-[#FFFFFF]/95 px-3.5 py-1.5 text-xs font-semibold text-[#1E0A3C] shadow-[0_4px_14px_rgba(30,10,60,0.12)] backdrop-blur-xs"
          >
            <Layers className="h-3.5 w-3.5 text-[#D1410C]" aria-hidden="true" />
            <span>Legend</span>
            {legendOpen ? (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          {legendOpen && (
            <div className="mt-2 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 rounded-2xl border border-[#EEEDF2] bg-[#FFFFFF]/95 p-3 text-[11px] font-medium text-[#3A3247] shadow-[0_6px_20px_rgba(30,10,60,0.14)] backdrop-blur-xs">
              {(Object.entries(COUNTY_COLORS) as [CountyRegion, string][]).map(([county, color]) => (
                <span key={county} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
                  {county}
                </span>
              ))}
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap border-l border-[#EEEDF2] pl-3">
                <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-[4px] bg-[#1E0A3C] text-[8px] font-bold text-[#FFDE96]" aria-hidden="true">
                  S
                </span>
                Ongoing Service
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
