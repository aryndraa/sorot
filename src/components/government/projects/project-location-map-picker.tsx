"use client";

import * as React from "react";
import L from "leaflet";
import { MapContainer, Marker, TileLayer, ZoomControl, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const BALI_MAX_BOUNDS: L.LatLngBoundsExpression = [
  [-8.95, 114.35],
  [-8.0, 115.8],
];

const BALI_DEFAULT_CENTER = { lat: -8.65, lng: 115.2167 };

const PIN_ICON = L.divIcon({
  className: "sorot-gov-map-pin",
  html: `<div style="width:20px;height:20px;border-radius:9999px;background:#E62E2D;border:3px solid #FFFFFF;box-shadow:0 2px 8px rgba(13,13,15,0.35);"></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

function clampToBaliBounds(lat: number, lng: number): [number, number] {
  const clampedLat = Math.min(Math.max(lat, -8.92), -8.03);
  const clampedLng = Math.min(Math.max(lng, 114.38), 115.77);
  return [clampedLat, clampedLng];
}

function MapViewportSync({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  React.useEffect(() => {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
    const target = clampToBaliBounds(lat, lng);
    map.flyTo(target, Math.max(map.getZoom(), 13), { duration: 0.7 });
  }, [lat, lng, map]);
  return null;
}

function MapClickHandler({ onSelect }: { onSelect: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      const [clampedLat, clampedLng] = clampToBaliBounds(e.latlng.lat, e.latlng.lng);
      onSelect(Number(clampedLat.toFixed(6)), Number(clampedLng.toFixed(6)));
    },
  });
  return null;
}

export interface ProjectLocationMapPickerProps {
  latitude: number;
  longitude: number;
  onChangeCoordinates: (lat: number, lng: number) => void;
}

export function ProjectLocationMapPicker({
  latitude,
  longitude,
  onChangeCoordinates,
}: ProjectLocationMapPickerProps) {
  const rawLat =
    Number.isFinite(latitude) && latitude !== 0 ? latitude : BALI_DEFAULT_CENTER.lat;
  const rawLng =
    Number.isFinite(longitude) && longitude !== 0 ? longitude : BALI_DEFAULT_CENTER.lng;
  const [safeLat, safeLng] = clampToBaliBounds(rawLat, rawLng);

  return (
    <div className="h-64 w-full overflow-hidden rounded-2xl border border-border bg-secondary/40">
      <MapContainer
        center={[safeLat, safeLng]}
        zoom={12}
        minZoom={9}
        maxZoom={18}
        maxBounds={BALI_MAX_BOUNDS}
        maxBoundsViscosity={1.0}
        scrollWheelZoom={true}
        zoomControl={false}
        className="z-0 h-full w-full"
      >
        <ZoomControl position="bottomright" />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapViewportSync lat={safeLat} lng={safeLng} />
        <MapClickHandler onSelect={onChangeCoordinates} />
        <Marker
          position={[safeLat, safeLng]}
          icon={PIN_ICON}
          draggable={true}
          eventHandlers={{
            dragend(e) {
              const marker = e.target as L.Marker;
              const pos = marker.getLatLng();
              const [clampedLat, clampedLng] = clampToBaliBounds(pos.lat, pos.lng);
              onChangeCoordinates(
                Number(clampedLat.toFixed(6)),
                Number(clampedLng.toFixed(6))
              );
            },
          }}
        />
      </MapContainer>
    </div>
  );
}
