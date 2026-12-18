"use client";

import * as React from "react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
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
  onPinPositionChange?: (next: ReportProblemCoordinates) => void;
  readOnly?: boolean;
  fitBothPins?: boolean;
  allowMapClick?: boolean;
}

function isValidCoordinatePair(
  coord: { latitude: number; longitude: number } | null | undefined
): coord is { latitude: number; longitude: number } {
  return Boolean(
    coord &&
      typeof coord.latitude === "number" &&
      typeof coord.longitude === "number" &&
      Number.isFinite(coord.latitude) &&
      Number.isFinite(coord.longitude) &&
      !(coord.latitude === 0 && coord.longitude === 0) &&
      coord.latitude >= -90 &&
      coord.latitude <= 90 &&
      coord.longitude >= -180 &&
      coord.longitude <= 180
  );
}

function buildLockedPanBounds(
  points: Array<[number, number]>
): L.LatLngBounds {
  const baseBounds = L.latLngBounds(points);
  const center = baseBounds.getCenter();
  const minHalfSpan = 0.0045;
  const latSpan = Math.max(
    (baseBounds.getNorth() - baseBounds.getSouth()) * 0.85,
    minHalfSpan
  );
  const lngSpan = Math.max(
    (baseBounds.getEast() - baseBounds.getWest()) * 0.85,
    minHalfSpan
  );

  return L.latLngBounds(
    [center.lat - latSpan, center.lng - lngSpan],
    [center.lat + latSpan, center.lng + lngSpan]
  );
}

function MapViewportController({
  projectCenter,
  pinPosition,
  fitBothPins,
  lockBounds,
}: {
  projectCenter: { latitude: number; longitude: number } | null;
  pinPosition: ReportProblemCoordinates | null;
  fitBothPins: boolean;
  lockBounds: boolean;
}) {
  const map = useMap();
  const prevKeyRef = React.useRef<string>("none");

  React.useEffect(() => {
    const nextKey = `${
      projectCenter
        ? `${projectCenter.latitude.toFixed(5)},${projectCenter.longitude.toFixed(5)}`
        : "none"
    }|${
      fitBothPins && pinPosition
        ? `${pinPosition.latitude.toFixed(5)},${pinPosition.longitude.toFixed(5)}`
        : ""
    }|${lockBounds ? "locked" : "free"}`;

    if (prevKeyRef.current === nextKey) return;
    prevKeyRef.current = nextKey;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const focusPoints: Array<[number, number]> = [];
    if (projectCenter) {
      focusPoints.push([projectCenter.latitude, projectCenter.longitude]);
    }
    if (fitBothPins && pinPosition) {
      focusPoints.push([pinPosition.latitude, pinPosition.longitude]);
    }

    if (fitBothPins && focusPoints.length > 0) {
      if (lockBounds) {
        map.setMaxBounds(buildLockedPanBounds(focusPoints));
      }

      if (focusPoints.length === 2) {
        const bounds = L.latLngBounds(focusPoints[0], focusPoints[1]);
        if (prefersReducedMotion) {
          map.fitBounds(bounds, { padding: [36, 36], maxZoom: 18, animate: false });
        } else {
          map.flyToBounds(bounds, {
            padding: [36, 36],
            maxZoom: 18,
            duration: 0.65,
            easeLinearity: 0.25,
          });
        }
        return;
      }

      const singlePoint = focusPoints[0];
      if (prefersReducedMotion) {
        map.setView(singlePoint, 18, { animate: false });
      } else {
        map.flyTo(singlePoint, 18, { duration: 0.65, easeLinearity: 0.25 });
      }
      return;
    }

    const targetCenter: [number, number] = projectCenter
      ? [projectCenter.latitude, projectCenter.longitude]
      : BALI_DEFAULT_CENTER;
    const targetZoom = projectCenter ? 15 : 9;

    if (prefersReducedMotion) {
      map.setView(targetCenter, targetZoom, { animate: false });
      return;
    }

    map.flyTo(targetCenter, targetZoom, { duration: 0.85, easeLinearity: 0.25 });
  }, [fitBothPins, lockBounds, map, pinPosition, projectCenter]);

  return null;
}

function MapClickPinHandler({
  enabled,
  onSelectPoint,
}: {
  enabled: boolean;
  onSelectPoint?: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click: (event) => {
      if (!enabled || !onSelectPoint) return;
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
  readOnly = false,
  fitBothPins = false,
  allowMapClick,
}: ReportProjectLocationMapProps) {
  const hasValidCenter = isValidCoordinatePair(projectCenter);
  const hasValidPin = isValidCoordinatePair(pinPosition);
  const canClickMap = !readOnly && (allowMapClick ?? hasValidCenter);
  const lockBounds = readOnly && fitBothPins && (hasValidCenter || hasValidPin);

  const initialCenter: [number, number] =
    hasValidCenter && projectCenter
      ? [projectCenter.latitude, projectCenter.longitude]
      : hasValidPin && pinPosition
        ? [pinPosition.latitude, pinPosition.longitude]
        : BALI_DEFAULT_CENTER;

  return (
    <MapContainer
      center={initialCenter}
      zoom={lockBounds ? 17 : hasValidCenter ? 15 : 9}
      minZoom={lockBounds ? 14 : 8}
      maxZoom={18}
      maxBoundsViscosity={lockBounds ? 1.0 : 0}
      scrollWheelZoom
      zoomControl={false}
      className="z-0 h-full w-full"
    >
      <ZoomControl position="bottomright" />

      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <MapViewportController
        projectCenter={hasValidCenter ? projectCenter : null}
        pinPosition={hasValidPin ? pinPosition : null}
        fitBothPins={fitBothPins}
        lockBounds={lockBounds}
      />

      <MapClickPinHandler
        enabled={canClickMap}
        onSelectPoint={(latitude, longitude) =>
          onPinPositionChange?.({ latitude, longitude, isCustomPin: true })
        }
      />

      {/* Project Center Marker */}
      {hasValidCenter && projectCenter && (
        <CircleMarker
          center={[projectCenter.latitude, projectCenter.longitude]}
          radius={readOnly ? 9 : pinPosition?.isCustomPin ? 7 : 18}
          interactive={readOnly || !pinPosition?.isCustomPin}
          pathOptions={{
            color: readOnly ? "#FFFFFF" : "#0D0D0F",
            fillColor: "#0D0D0F",
            fillOpacity: readOnly ? 0.92 : pinPosition?.isCustomPin ? 0.35 : 0.14,
            weight: readOnly ? 2.5 : 1.5,
          }}
        >
          <Tooltip direction="top" offset={[0, -8]}>
            <div className="space-y-0.5 font-sans">
              <p className="text-[11px] font-bold text-foreground">
                Titik Proyek: {projectName ?? "Lokasi Proyek"}
              </p>
              {projectRegion && (
                <p className="text-[10px] text-muted-foreground">{projectRegion}</p>
              )}
              <p className="font-mono text-[10px] text-muted-foreground tabular-nums">
                {projectCenter.latitude.toFixed(5)}, {projectCenter.longitude.toFixed(5)}
              </p>
            </div>
          </Tooltip>
        </CircleMarker>
      )}

      {/* Problem Location Marker */}
      {hasValidPin && pinPosition && (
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
                {readOnly || pinPosition.isCustomPin
                  ? "Titik Masalah Dilaporkan"
                  : "Titik Lokasi Proyek"}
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
