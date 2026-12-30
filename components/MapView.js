"use client";
import { useEffect, useRef } from "react";

export default function MapView({ center, pins, focus, className = "h-72" }) {
  const el = useRef(null);
  const ref = useRef({});

  useEffect(() => {
    let dead = false;
    import("leaflet").then(({ default: L }) => {
      if (dead || !el.current) return;
      if (!ref.current.map) {
        ref.current.map = L.map(el.current, { scrollWheelZoom: false });
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(ref.current.map);
        ref.current.layer = L.layerGroup().addTo(ref.current.map);
      }
      const { map, layer } = ref.current;
      layer.clearLayers();
      ref.current.markers = {};
      const icon = (cls = "") => L.divIcon({ className: "", html: `<div class="pin ${cls}"></div>`, iconSize: [20, 20], iconAnchor: [10, 10] });
      L.marker([center.lat, center.lng], { icon: icon("pin-me"), title: "You are here" }).addTo(layer);
      pins.forEach((p) => {
        // Popup content is built with textContent so user-entered names cannot inject HTML.
        const box = document.createElement("div");
        const b = document.createElement("strong"); b.textContent = p.name;
        const s = document.createElement("div"); s.textContent = p.detail;
        const a = document.createElement("a");
        a.textContent = "Get directions"; a.target = "_blank"; a.rel = "noreferrer"; a.href = p.directions;
        box.append(b, s, a);
        ref.current.markers[p.id] = L.marker([p.lat, p.lng], { icon: icon(), title: p.name }).bindPopup(box).addTo(layer);
      });
      map.fitBounds(L.latLngBounds([[center.lat, center.lng], ...pins.map((p) => [p.lat, p.lng])]).pad(0.2), { maxZoom: 14 });
    });
    return () => { dead = true; };
  }, [center, pins]);

  useEffect(() => { if (focus) ref.current.markers?.[focus.id]?.openPopup(); }, [focus]);
  useEffect(() => () => { ref.current.map?.remove(); ref.current = {}; }, []);

  return <div ref={el} className={`z-0 w-full overflow-hidden rounded-xl ${className}`} />;
}
