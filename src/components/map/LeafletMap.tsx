import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { ReportPin } from "@/pages/MapView";

interface LeafletMapProps {
  reports: ReportPin[];
}

const statusColor = (s: string) => {
  if (s === "resolved") return "#22c55e";
  if (s === "in_progress") return "#eab308";
  return "#ff4500";
};

export default function LeafletMap({ reports }: LeafletMapProps) {
  const navigate = useNavigate();
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);
  const markersRef = useRef<L.CircleMarker[]>([]);

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    const map = L.map(mapRef.current, { zoomControl: false }).setView([12.9716, 77.5946], 13);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>',
    }).addTo(map);

    mapInstance.current = map;

    navigator.geolocation?.getCurrentPosition(
      (pos) => map.setView([pos.coords.latitude, pos.coords.longitude], 13),
      () => {}
    );

    return () => {
      map.remove();
      mapInstance.current = null;
    };
  }, []);

  // Update markers when reports change
  useEffect(() => {
    const map = mapInstance.current;
    if (!map) return;

    // Clear old markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    reports.forEach((r) => {
      const marker = L.circleMarker([r.latitude, r.longitude], {
        radius: 8,
        fillColor: statusColor(r.status),
        color: "#fff",
        weight: 2,
        fillOpacity: 0.9,
      })
        .addTo(map)
        .bindPopup(`<strong>${r.title}</strong><br/><span style="text-transform:capitalize">${r.category.replace("_", " ")}</span>`)
        .on("click", () => navigate(`/report/${r.id}`));

      markersRef.current.push(marker);
    });
  }, [reports, navigate]);

  return <div ref={mapRef} className="h-full w-full" />;
}
