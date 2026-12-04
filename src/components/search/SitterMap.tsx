"use client";

import { useEffect, useRef, useState } from "react";
import { LngLatBounds, Map as MapLibre, Marker, NavigationControl, setWorkerUrl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { formatCLP, type SearchItem, type SearchResult } from "@/lib/sitters";

// Served from our origin, as in PaxFlow: no blob: workers.
setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).toString());

const STYLE = "https://tiles.openfreemap.org/styles/positron";
/** All of Chile's mainland, for a search with no place. */
const CHILE: [[number, number], [number, number]] = [[-76, -56], [-66, -17.5]];

const PIN =
  "rounded-full border border-white/80 bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground shadow-md transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const PIN_ACTIVE = ["scale-110", "ring-2", "ring-ink", "z-10"];

/**
 * The results on a map: each sitter is a pill with their price at their approximate position (~1 km),
 * never an address. Hovering a card in the list highlights its pill; a pill opens the profile.
 */
export default function SitterMap({
  result,
  activeId,
  onHover,
}: {
  result: SearchResult;
  activeId: number | null;
  onHover: (id: number | null) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<MapLibre | null>(null);
  const pins = useRef(new Map<number, HTMLElement>());
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    if (!container.current) return;
    try {
      map.current = new MapLibre({
        container: container.current,
        style: STYLE,
        bounds: CHILE,
        cooperativeGestures: true,
        dragRotate: false,
        attributionControl: { compact: true },
        locale: {
          "CooperativeGesturesHandler.WindowsHelpText": "Usa Ctrl + rueda para acercar el mapa",
          "CooperativeGesturesHandler.MacHelpText": "Usa ⌘ + rueda para acercar el mapa",
          "CooperativeGesturesHandler.MobileHelpText": "Usa dos dedos para mover el mapa",
          "NavigationControl.ZoomIn": "Acercar",
          "NavigationControl.ZoomOut": "Alejar",
          "Map.Title": "Mapa de cuidadores",
        },
      });
    } catch {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- only known by trying (no WebGL)
      setBroken(true);
      return;
    }
    map.current.addControl(new NavigationControl({ showCompass: false }));
    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const markers: Marker[] = [];
    const placed = pins.current;
    placed.clear();
    const bounds = new LngLatBounds();
    const located = result.items.filter(
      (s): s is SearchItem & { approxLat: number; approxLng: number } => s.approxLat != null && s.approxLng != null,
    );
    // Sitters of the same commune share its centre: fan them out a little so every pill is reachable.
    const seen = new Map<string, number>();
    for (const sitter of located) {
      const key = `${sitter.approxLat},${sitter.approxLng}`;
      const n = seen.get(key) ?? 0;
      seen.set(key, n + 1);
      const angle = n * 2.4;
      const offset = n === 0 ? 0 : 0.004 * Math.sqrt(n);
      const lngLat: [number, number] = [
        Number(sitter.approxLng) + offset * Math.cos(angle),
        Number(sitter.approxLat) + offset * Math.sin(angle),
      ];
      const el = document.createElement("a");
      el.href = `/cuidadores/${sitter.id}`;
      el.className = PIN;
      el.textContent = formatCLP(sitter.ownerPrice);
      el.setAttribute("aria-label", `${sitter.displayName}, ${formatCLP(sitter.ownerPrice)}`);
      el.addEventListener("mouseenter", () => onHover(sitter.id));
      el.addEventListener("mouseleave", () => onHover(null));
      placed.set(sitter.id, el);
      markers.push(new Marker({ element: el }).setLngLat(lngLat).addTo(m));
      bounds.extend(lngLat);
    }
    if (result.center) bounds.extend([result.center.lng, result.center.lat]);
    // The container may have grown since the map was made (the page lays out around it): measure
    // again before framing, and frame again once the style is in.
    const frame = () => {
      m.resize();
      m.fitBounds(bounds.isEmpty() ? CHILE : bounds, { padding: 60, maxZoom: 13, duration: 0 });
    };
    frame();
    if (!m.loaded()) m.once("load", frame);
    return () => markers.forEach((marker) => marker.remove());
  }, [result, onHover]);

  useEffect(() => {
    pins.current.forEach((el, id) => {
      for (const cls of PIN_ACTIVE) el.classList.toggle(cls, id === activeId);
    });
  }, [activeId, result]);

  if (broken) {
    return (
      <div className="grid h-full min-h-72 place-items-center rounded-panel border border-line bg-cream p-6 text-center text-sm text-muted-foreground">
        Tu navegador no puede mostrar el mapa, pero la lista tiene todos los resultados.
      </div>
    );
  }
  return <div ref={container} className="h-full min-h-72 w-full overflow-hidden rounded-panel border border-line" />;
}
