"use client";

import * as React from "react";
import "leaflet/dist/leaflet.css";
import {
  CircleMarker,
  MapContainer,
  TileLayer,
  Tooltip,
  ZoomControl,
  useMap,
  useMapEvents,
} from "react-leaflet";

const BALI_DEFAULT_CENTER: [number, number] = [-8.4095, 115.1889];

export interface ReportProblemCoordinates {
  latitude: number;
  longitude: number;
  isCustomPin: boolean;
}

interface ReportProjectLocationMapProps {
  projectName: string | null;
  projectRegion: string | null;
  projectCenter: { latitude: number; longitude: number } | null;
  pinPosition: ReportProblemCoordinates | null;
  onPinPositionChange: (next: ReportProblemCoordinates) => void;
}

function MapViewportController({
  projectCenter,
}: {
  projectCenter: { latitude: number; longitude: number } | null;
}) {
  const map = useMap();
  const prevKeyRef = React.useRef<string>("none");

  React.useEffect(() => {
    const nextKey = projectCenter
      ? `${projectCenter.latitude.toFixed(5)},${projectCenter.longitude.toFixed(5)}`
      : "none";

    if (prevKeyRef.current === nextKey) return;
    prevKeyRef.current = nextKey;

    const targetCenter: [number, number] = projectCenter
      ? [projectCenter.latitude, projectCenter.longitude]
      : BALI_DEFAULT_CENTER;
    const targetZoom = projectCenter ? 15 : 9;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      map.setView(targetCenter, targetZoom, { animate: false });
      return;
    }

    map.flyTo(targetCenter, targetZoom, { duration: 0.85, easeLinearity: 0.25 });
  }, [map, projectCenter]);

  return null;
}

function MapClickPinHandler({
  enabled,
  onSelectPoint,
}: {
  enabled: boolean;
  onSelectPoint: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click: (event) => {
      if (!enabled) return;
      onSelectPoint(
        Number(event.latlng.lat.toFixed(6)),
        Number(event.latlng.lng.toFixed(6))
      );
    },
  });
  return null;
}

export function ReportProjectLocationMap({
  projectName,
  projectRegion,
  projectCenter,
  pinPosition,
  onPinPositionChange,
}: ReportProjectLocationMapProps) {
  const hasValidCenter = Boolean(
    projectCenter &&
      Number.isFinite(projectCenter.latitude) &&
      Number.isFinite(projectCenter.longitude)
  );

  const initialCenter: [number, number] = hasValidCenter && projectCenter
    ? [projectCenter.latitude, projectCenter.longitude]
    : BALI_DEFAULT_CENTER;

  return (
    <MapContainer
      center={initialCenter}
      zoom={hasValidCenter ? 15 : 9}
      minZoom={8}
      maxZoom={18}
      scrollWheelZoom
      zoomControl={false}
      className="z-0 h-full w-full"
    >
      <ZoomControl position="bottomright" />

      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <MapViewportController projectCenter={hasValidCenter ? projectCenter : null} />

      <MapClickPinHandler
        enabled={hasValidCenter}
        onSelectPoint={(latitude, longitude) =>
          onPinPositionChange({ latitude, longitude, isCustomPin: true })
        }
      />

      {/* Project Center Reference Marker */}
      {hasValidCenter && projectCenter && (
        <CircleMarker
          center={[projectCenter.latitude, projectCenter.longitude]}
          radius={pinPosition?.isCustomPin ? 7 : 18}
          interactive={!pinPosition?.isCustomPin}
          pathOptions={{
            color: "#0D0D0F",
            fillColor: "#0D0D0F",
            fillOpacity: pinPosition?.isCustomPin ? 0.35 : 0.14,
            weight: 1.5,
          }}
        >
          <Tooltip direction="top" offset={[0, -8]}>
            <div className="space-y-0.5 font-sans">
              <p className="text-[11px] font-bold text-foreground">
                {projectName ?? "Lokasi Proyek"}
              </p>
              {projectRegion && (
                <p className="text-[10px] text-muted-foreground">{projectRegion}</p>
              )}
            </div>
          </Tooltip>
        </CircleMarker>
      )}

      {/* Problem Location Pin (initialized at project center, adjustable by clicking map) */}
      {hasValidCenter && pinPosition && (
        <CircleMarker
          center={[pinPosition.latitude, pinPosition.longitude]}
          radius={9}
          pathOptions={{
            color: "#FFFFFF",
            fillColor: "#E62E2D",
            fillOpacity: 1,
            weight: 2.5,
          }}
        >
          <Tooltip direction="top" offset={[0, -10]}>
            <div className="space-y-0.5 font-sans">
              <p className="text-[11px] font-bold text-foreground">
                {pinPosition.isCustomPin ? "Titik Permasalahan Dipilih" : "Titik Lokasi Proyek"}
              </p>
              <p className="font-mono text-[10px] text-muted-foreground tabular-nums">
                {pinPosition.latitude.toFixed(5)}, {pinPosition.longitude.toFixed(5)}
              </p>
            </div>
          </Tooltip>
        </CircleMarker>
      )}
    </MapContainer>
  );
}
