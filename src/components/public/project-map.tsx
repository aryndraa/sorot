"use client";

import * as React from "react";
import "leaflet/dist/leaflet.css";
import Link from "next/link";
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from "react-leaflet";
import { formatCurrencyCompact } from "@/lib/helpers/format-currency";
import { PROJECT_STATUS_LABELS } from "@/lib/constants/project-status";
import type { ProjectStatus, PublicProjectSummary } from "@/types/project.types";

const BALI_CENTER: [number, number] = [-8.4095, 115.1889];

const REGION_VIEWPORTS: Record<string, { center: [number, number]; zoom: number }> = {
  all: { center: BALI_CENTER, zoom: 9 },
  "Kota Denpasar": { center: [-8.6705, 115.2126], zoom: 12 },
  "Kabupaten Badung": { center: [-8.65, 115.1682], zoom: 11 },
  "Kabupaten Gianyar": { center: [-8.5069, 115.2625], zoom: 11 },
  "Kabupaten Tabanan": { center: [-8.5094, 115.0586], zoom: 11 },
  "Kabupaten Buleleng": { center: [-8.112, 115.0882], zoom: 11 },
  "Kabupaten Bangli": { center: [-8.3222, 115.3538], zoom: 11 },
  "Kabupaten Karangasem": { center: [-8.4488, 115.6126], zoom: 11 },
  "Kabupaten Klungkung": { center: [-8.6242, 115.4814], zoom: 11 },
  "Kabupaten Jembrana": { center: [-8.3568, 114.6336], zoom: 11 },
};

const MARKER_COLORS: Record<ProjectStatus, { stroke: string; fill: string }> = {
  ongoing: { stroke: "#0d0d0f", fill: "#18181b" },
  completed: { stroke: "#047857", fill: "#10b981" },
  delayed: { stroke: "#b91c1c", fill: "#e62e2d" },
  planned: { stroke: "#52525b", fill: "#71717a" },
};

function MapCameraController({ selectedRegion }: { selectedRegion: string }) {
  const map = useMap();
  const isFirstRenderRef = React.useRef(true);

  React.useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }

    const viewport = REGION_VIEWPORTS[selectedRegion] ?? REGION_VIEWPORTS.all;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      map.setView(viewport.center, viewport.zoom, { animate: false });
      return;
    }

    map.flyTo(viewport.center, viewport.zoom, { duration: 1.2, easeLinearity: 0.25 });
  }, [map, selectedRegion]);

  return null;
}

interface ProjectMapProps {
  projects: PublicProjectSummary[];
  selectedRegion?: string;
}

export function ProjectMap({ projects, selectedRegion = "all" }: ProjectMapProps) {
  return (
    <MapContainer
      center={BALI_CENTER}
      zoom={9}
      scrollWheelZoom={false}
      className="z-0 h-full w-full"
    >
      <MapCameraController selectedRegion={selectedRegion} />

      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {projects.map((project) => {
        const colors = MARKER_COLORS[project.status];

        return (
          <CircleMarker
            key={project.id}
            center={[project.latitude, project.longitude]}
            radius={8}
            pathOptions={{
              color: colors.stroke,
              fillColor: colors.fill,
              fillOpacity: 0.85,
              weight: 2,
            }}
          >
            <Popup>
              <div className="min-w-[210px] space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {project.code}
                  </span>
                  <span className="font-semibold text-foreground">
                    {PROJECT_STATUS_LABELS[project.status]}
                  </span>
                </div>
                <p className="font-heading text-sm font-bold leading-snug text-foreground">
                  {project.name}
                </p>
                <p className="text-muted-foreground">{project.region}</p>
                <div className="flex items-center justify-between border-t border-border pt-2 tabular-nums">
                  <span>Progres: {project.progress}%</span>
                  <span>{formatCurrencyCompact(project.budgetCeiling)}</span>
                </div>
                <Link
                  href={`/projects/${project.id}`}
                  className="inline-block font-medium text-primary hover:underline"
                >
                  Lihat detail proyek →
                </Link>
              </div>
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
