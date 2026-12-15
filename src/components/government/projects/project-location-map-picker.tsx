"use client";

import * as React from "react";
import L from "leaflet";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const PIN_ICON = L.divIcon({
  className: "sorot-gov-map-pin",
  html: `<div style="width:20px;height:20px;border-radius:9999px;background:#E62E2D;border:3px solid #FFFFFF;box-shadow:0 2px 8px rgba(13,13,15,0.35);"></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

function MapViewportSync({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  React.useEffect(() => {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
    map.flyTo([lat, lng], Math.max(map.getZoom(), 13), { duration: 0.7 });
  }, [lat, lng, map]);
  return null;
}

function MapClickHandler({ onSelect }: { onSelect: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onSelect(
        Number(e.latlng.lat.toFixed(6)),
        Number(e.latlng.lng.toFixed(6))
      );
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
  const safeLat = Number.isFinite(latitude) && latitude !== 0 ? latitude : -8.65;
  const safeLng = Number.isFinite(longitude) && longitude !== 0 ? longitude : 115.2167;

  return (
    <div className="h-64 w-full overflow-hidden rounded-2xl border border-border bg-secondary/40">
      <MapContainer
        center={[safeLat, safeLng]}
        zoom={12}
        scrollWheelZoom={true}
        className="h-full w-full z-0"
      >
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
              onChangeCoordinates(
                Number(pos.lat.toFixed(6)),
                Number(pos.lng.toFixed(6))
              );
            },
          }}
        />
      </MapContainer>
    </div>
  );
}
