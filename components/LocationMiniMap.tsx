"use client";

import { useEffect, useRef } from "react";
import Map from "ol/Map";
import View from "ol/View";
import TileLayer from "ol/layer/Tile";
import OSM from "ol/source/OSM";
import VectorLayer from "ol/layer/Vector";
import VectorSource from "ol/source/Vector";
import Feature from "ol/Feature";
import Point from "ol/geom/Point";
import { fromLonLat } from "ol/proj";
import { Style, Text, Fill } from "ol/style";

const NASHIK: [number, number] = [73.7898, 19.9975];

interface LocationMiniMapProps {
  locationText: string | null;
  structuredData?: Record<string, unknown> | null;
  height?: number;
}

function parseCoords(
  locationText: string | null,
  structuredData?: Record<string, unknown> | null
): [number, number] | null {
  // Prefer structured GPS data
  const gps = (structuredData as { gps?: { latitude?: number; longitude?: number } } | null)?.gps;
  if (gps?.latitude && gps?.longitude) return [gps.longitude, gps.latitude];

  // Parse "lat, lon" string
  if (locationText) {
    const parts = locationText.split(",").map((s) => parseFloat(s.trim()));
    if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
      return [parts[1], parts[0]]; // [lon, lat]
    }
  }

  return null;
}

export default function LocationMiniMap({ locationText, structuredData, height = 220 }: LocationMiniMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Map | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const coords = parseCoords(locationText, structuredData);
    const lonLat = coords ?? NASHIK;
    const center = fromLonLat(lonLat);
    const isApprox = !coords;

    const markerSource = new VectorSource({
      features: [new Feature({ geometry: new Point(center) })],
    });

    const map = new Map({
      target: containerRef.current,
      layers: [
        new TileLayer({ source: new OSM() }),
        new VectorLayer({
          source: markerSource,
          style: new Style({
            text: new Text({
              text: isApprox ? "⚠️" : "📍",
              font: "bold 24px sans-serif",
              fill: new Fill({ color: "#f97316" }),
              offsetY: -14,
            }),
          }),
        }),
      ],
      view: new View({ center, zoom: isApprox ? 12 : 16 }),
      controls: [],
    });

    mapRef.current = map;

    return () => {
      map.setTarget(undefined);
      mapRef.current = null;
    };
  }, [locationText, structuredData]);

  const coords = parseCoords(locationText, structuredData);

  return (
    <div>
      <div
        ref={containerRef}
        style={{ height, width: "100%", border: "2px solid #0a0a0a", borderRadius: 8, overflow: "hidden" }}
      />
      <div className="text-[10px] text-gray-400 mt-1 font-mono">
        {coords
          ? `${coords[1].toFixed(6)}, ${coords[0].toFixed(6)}`
          : "No GPS coordinates — showing Nashik area"}
      </div>
    </div>
  );
}
