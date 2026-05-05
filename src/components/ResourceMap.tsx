"use client";

import { useEffect, useMemo, useRef } from "react";
import type { Resource } from "@/lib/resources";

const CATEGORY_COLOR: Record<string, string> = {
  Lab: "#4F75B8",
  "Student Club": "#82B753",
  Society: "#82B753",
  "Open Project": "#D5643C",
  Resource: "#D5643C",
};

function colorFor(cat: string): string {
  return CATEGORY_COLOR[cat] ?? "#9AA3C7";
}

export function ResourceMap({ resources }: { resources: Resource[] }) {
  const mapEl = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<unknown>(null);

  const geo = useMemo(
    () => resources.filter((r) => r.lat != null && r.lng != null),
    [resources]
  );

  useEffect(() => {
    if (!mapEl.current || geo.length === 0) return;
    let cancelled = false;

    (async () => {
      const L = (await import("leaflet")).default ?? (await import("leaflet"));
      // CSS injected once
      if (!document.querySelector('link[data-leaflet="1"]')) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        link.dataset.leaflet = "1";
        document.head.appendChild(link);
      }
      if (cancelled || !mapEl.current) return;

      // tear down any prior instance (HMR)
      if (mapRef.current) {
        try {
          // @ts-expect-error - leaflet runtime type
          mapRef.current.remove();
        } catch {}
      }

      const lats = geo.map((r) => r.lat as number);
      const lngs = geo.map((r) => r.lng as number);
      const center: [number, number] = [
        lats.reduce((a, b) => a + b, 0) / lats.length,
        lngs.reduce((a, b) => a + b, 0) / lngs.length,
      ];

      // @ts-expect-error - leaflet runtime
      const map = L.map(mapEl.current, {
        center,
        zoom: 5,
        scrollWheelZoom: false,
        zoomControl: true,
      });
      mapRef.current = map;

      // @ts-expect-error - leaflet runtime
      L.tileLayer(
        "https://cartodb-basemaps-{s}.global.ssl.fastly.net/dark_all/{z}/{x}/{y}{r}.png",
        {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
          subdomains: "abcd",
          maxZoom: 19,
        }
      ).addTo(map);

      const bounds: [number, number][] = [];
      for (const r of geo) {
        const color = colorFor(r.category);
        // @ts-expect-error - leaflet runtime
        const marker = L.circleMarker([r.lat, r.lng], {
          radius: 8,
          color,
          fillColor: color,
          fillOpacity: 0.85,
          weight: 2,
        }).addTo(map);

        marker.bindPopup(
          `<div style="font-family: 'Nirmala UI', system-ui, sans-serif; min-width:180px;">
             <div style="font-size:10px;text-transform:uppercase;letter-spacing:0.08em;color:${color};font-weight:600;">${r.category}</div>
             <div style="font-weight:600;margin-top:4px;color:#0B1024;">${r.title}</div>
             <div style="font-size:12px;color:#444;margin-top:2px;">${r.org}${r.location ? ` · ${r.location}` : ""}</div>
             <a href="${r.url}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:8px;font-size:12px;color:#4F75B8;text-decoration:none;">Visit ↗</a>
           </div>`
        );
        bounds.push([r.lat as number, r.lng as number]);
      }

      if (bounds.length > 1) {
        // @ts-expect-error - leaflet runtime
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 7 });
      }
    })();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        try {
          // @ts-expect-error - leaflet runtime
          mapRef.current.remove();
        } catch {}
        mapRef.current = null;
      }
    };
  }, [geo]);

  if (geo.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-white/10 bg-white/[0.02] p-8 text-center text-sm text-brand-mute">
        No mappable locations yet. Add lat/lng in resources.xlsx to populate the
        map.
      </div>
    );
  }

  return (
    <div>
      <div
        ref={mapEl}
        className="h-[420px] w-full overflow-hidden rounded-xl border border-brand-line shadow-card"
      />
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-brand-mute">
        <span className="opacity-70">Legend:</span>
        {Object.entries(CATEGORY_COLOR).map(([cat, color]) => (
          <span key={cat} className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full ring-1 ring-white/20"
              style={{ backgroundColor: color }}
            />
            {cat}
          </span>
        ))}
      </div>
    </div>
  );
}
