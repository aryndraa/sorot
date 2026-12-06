"use client";

import * as React from "react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import {
  CircleMarker,
  MapContainer,
  Marker,
  TileLayer,
  Tooltip,
  ZoomControl,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { PROJECT_STATUS_LABELS } from "@/lib/constants/project-status";
import {
  clusterProjectFeatures,
  type ProjectGeoFeature,
} from "@/services/public/map.service";
import type { ProjectStatus } from "@/types/project.types";

const BALI_FIT_BOUNDS: L.LatLngBoundsExpression = [
  [-8.86, 114.42],
  [-8.05, 115.73],
];

const BALI_MAX_BOUNDS: L.LatLngBoundsExpression = [
  [-9.25, 114.05],
  [-7.75, 116.1],
];

const INITIAL_BALI_ZOOM = 9;
const TARGET_PROJECT_ZOOM = 15;

export const MAP_STATUS_COLORS: Record<
  ProjectStatus,
  { stroke: string; fill: string; dotClass: string }
> = {
  ongoing: { stroke: "#0d0d0f", fill: "#18181b", dotClass: "bg-zinc-900" },
  delayed: { stroke: "#b91c1c", fill: "#e62e2d", dotClass: "bg-primary" },
  completed: { stroke: "#047857", fill: "#10b981", dotClass: "bg-emerald-600" },
  planned: { stroke: "#52525b", fill: "#71717a", dotClass: "bg-zinc-500" },
};

function createClusterIcon(count: number): L.DivIcon {
  return L.divIcon({
    html: `<div style="display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:9999px;background:#0d0d0f;color:#ffffff;border:2.5px solid #ffffff;box-shadow:0 4px 12px rgba(13,13,15,0.28);font-family:var(--font-mono),monospace;font-size:12px;font-weight:700;">${count}</div>`,
    className: "",
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  });
}

function MapController({
  selectedFeature,
  isPreviewOpen,
  onZoomChange,
}: {
  selectedFeature: ProjectGeoFeature | null;
  isPreviewOpen: boolean;
  onZoomChange: (zoom: number) => void;
}) {
  const map = useMap();
  const isFlyingRef = React.useRef(false);
  const wasPreviewOpenRef = React.useRef(isPreviewOpen);

  useMapEvents({
    zoomend: () => {
      onZoomChange(map.getZoom());
    },
    moveend: () => {
      if (isFlyingRef.current) {
        isFlyingRef.current = false;
        onZoomChange(map.getZoom());
      }
    },
  });

  const syncBoundsAndMinZoom = React.useCallback(() => {
    if (isFlyingRef.current) return;
    map.invalidateSize({ animate: false });
    const fitZoom = map.getBoundsZoom(BALI_FIT_BOUNDS, false, L.point(48, 48));
    const clampedMinZoom = Math.max(8, Math.min(fitZoom, 10));
    map.setMinZoom(clampedMinZoom);
    if (map.getZoom() < clampedMinZoom) {
      map.setZoom(clampedMinZoom, { animate: false });
    }
    map.panInsideBounds(BALI_MAX_BOUNDS, { animate: false });
    onZoomChange(map.getZoom());
  }, [map, onZoomChange]);

  // Set initial adaptive minZoom based on container dimensions on mount
  React.useEffect(() => {
    syncBoundsAndMinZoom();
  }, [syncBoundsAndMinZoom]);

  // Recalculate Leaflet viewport when container width changes (desktop slide-in/out or window resize)
  React.useEffect(() => {
    const container = map.getContainer();
    const observer = new ResizeObserver(() => {
      syncBoundsAndMinZoom();
    });
    observer.observe(container);

    const timer = setTimeout(() => {
      syncBoundsAndMinZoom();
    }, 320);

    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, [isPreviewOpen, map, syncBoundsAndMinZoom]);

  // Smoothly pan & zoom into selected project location (both on initial URL query and marker click)
  React.useEffect(() => {
    const didJustOpenPreview = !wasPreviewOpenRef.current && isPreviewOpen;
    wasPreviewOpenRef.current = isPreviewOpen;

    if (!selectedFeature) return;

    const [lng, lat] = selectedFeature.geometry.coordinates;
    const delayMs = didJustOpenPreview ? 330 : 120;

    const timer = setTimeout(() => {
      map.invalidateSize({ animate: false });
      const targetZoom = Math.max(map.getZoom(), TARGET_PROJECT_ZOOM);
      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (prefersReducedMotion) {
        map.setView([lat, lng], targetZoom, { animate: false });
        onZoomChange(targetZoom);
        return;
      }

      isFlyingRef.current = true;
      map.flyTo([lat, lng], targetZoom, { duration: 1.0, easeLinearity: 0.25 });
    }, delayMs);

    return () => {
      clearTimeout(timer);
      isFlyingRef.current = false;
    };
  }, [isPreviewOpen, map, onZoomChange, selectedFeature]);

  return null;
}

function ClusterMarkerItem({
  latitude,
  longitude,
  count,
  currentZoom,
}: {
  latitude: number;
  longitude: number;
  count: number;
  currentZoom: number;
}) {
  const map = useMap();
  const icon = React.useMemo(() => createClusterIcon(count), [count]);

  return (
    <Marker
      position={[latitude, longitude]}
      icon={icon}
      eventHandlers={{
        click: () => {
          map.flyTo([latitude, longitude], Math.min(13, currentZoom + 2), {
            duration: 0.7,
            easeLinearity: 0.25,
          });
        },
      }}
    >
      <Tooltip direction="top" offset={[0, -14]}>
        <span className="font-sans text-xs font-semibold">
          {count} proyek di area ini (klik untuk perbesar)
        </span>
      </Tooltip>
    </Marker>
  );
}

interface InteractiveBaliMapProps {
  features: ProjectGeoFeature[];
  selectedProjectId: string | null;
  onSelectProject: (projectId: string) => void;
}

export function InteractiveBaliMap({
  features,
  selectedProjectId,
  onSelectProject,
}: InteractiveBaliMapProps) {
  const [currentZoom, setCurrentZoom] = React.useState(INITIAL_BALI_ZOOM);

  const selectedFeature = React.useMemo(
    () => features.find((item) => item.properties.id === selectedProjectId) ?? null,
    [features, selectedProjectId]
  );

  const clusters = React.useMemo(() => {
    if (!selectedFeature) {
      return clusterProjectFeatures(features, currentZoom);
    }
    const others = features.filter((item) => item.properties.id !== selectedFeature.properties.id);
    const baseClusters = clusterProjectFeatures(others, currentZoom);
    return [
      ...baseClusters,
      {
        id: selectedFeature.properties.id,
        latitude: selectedFeature.geometry.coordinates[1],
        longitude: selectedFeature.geometry.coordinates[0],
        features: [selectedFeature],
      },
    ];
  }, [currentZoom, features, selectedFeature]);

  return (
    <MapContainer
      bounds={BALI_FIT_BOUNDS}
      boundsOptions={{ padding: [24, 24] }}
      maxBounds={BALI_MAX_BOUNDS}
      maxBoundsViscosity={0.85}
      minZoom={9}
      maxZoom={17}
      scrollWheelZoom
      zoomControl={false}
      className="z-0 h-full w-full"
    >
      <ZoomControl position="bottomright" />

      <MapController
        selectedFeature={selectedFeature}
        isPreviewOpen={selectedProjectId !== null}
        onZoomChange={setCurrentZoom}
      />

      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {clusters.map((cluster) => {
        if (cluster.features.length > 1) {
          return (
            <ClusterMarkerItem
              key={`cluster-${cluster.id}-${cluster.features.length}`}
              latitude={cluster.latitude}
              longitude={cluster.longitude}
              count={cluster.features.length}
              currentZoom={currentZoom}
            />
          );
        }

        const feature = cluster.features[0];
        if (!feature) return null;

        const props = feature.properties;
        const [lng, lat] = feature.geometry.coordinates;
        const colors = MAP_STATUS_COLORS[props.status];
        const isSelected = props.id === selectedProjectId;

        return (
          <React.Fragment key={props.id}>
            {isSelected && (
              <CircleMarker
                center={[lat, lng]}
                radius={19}
                interactive={false}
                pathOptions={{
                  color: colors.stroke,
                  fillColor: colors.fill,
                  fillOpacity: 0.18,
                  weight: 2,
                }}
              />
            )}

            <CircleMarker
              center={[lat, lng]}
              radius={isSelected ? 11 : 8}
              pathOptions={{
                color: "#ffffff",
                fillColor: colors.fill,
                fillOpacity: isSelected ? 1 : 0.9,
                weight: isSelected ? 2.5 : 2,
              }}
              eventHandlers={{
                click: () => onSelectProject(props.id),
              }}
            >
              <Tooltip direction="top" offset={[0, -8]}>
                <div className="space-y-0.5 font-sans">
                  <p className="text-[11px] font-bold text-foreground">{props.name}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {props.region} · {PROJECT_STATUS_LABELS[props.status]}
                    {!(props.isPlanned || props.status === "planned") && ` (${props.progress}%)`}
                  </p>
                </div>
              </Tooltip>
            </CircleMarker>
          </React.Fragment>
        );
      })}
    </MapContainer>
  );
}
