"use client";

import * as React from "react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import {
  MapContainer,
  Marker,
  Pane,
  Polygon,
  ZoomControl,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { cn } from "@/lib/utils";
import { formatCurrencyCompact, formatPercentage } from "@/lib/helpers/format-currency";
import { BUDGET_NO_DATA_TIER } from "@/services/public/budget-map.service";
import type {
  BudgetColorTierId,
  DistrictBoundaryFeature,
  GeoJsonMultiPolygonGeometry,
  RegencyBoundaryFeature,
  RegionBudgetSummary,
} from "@/services/public/budget-map.types";

const BALI_ISLAND_BOUNDS: L.LatLngBoundsExpression = [
  [-8.86, 114.42],
  [-8.05, 115.73],
];

const BALI_MAX_BOUNDS: L.LatLngBoundsExpression = [
  [-9.2, 114.08],
  [-7.75, 116.08],
];

/**
 * Konversi koordinat GeoJSON ([lng, lat]) menjadi format Leaflet ([lat, lng])
 * untuk komponen `<Polygon>` agar path SVG tidak pernah di-remount saat warna berubah.
 */
function geoJsonToLeafletPositions(
  geometry: GeoJsonMultiPolygonGeometry
): L.LatLngExpression[][][] {
  if (geometry.type === "Polygon") {
    const poly = geometry.coordinates as number[][][];
    return [
      poly.map((ring) =>
        ring.map(([lng, lat]) => [lat ?? 0, lng ?? 0] as [number, number])
      ),
    ];
  }

  const multi = geometry.coordinates as number[][][][];
  return multi.map((poly) =>
    poly.map((ring) =>
      ring.map(([lng, lat]) => [lat ?? 0, lng ?? 0] as [number, number])
    )
  );
}

function bboxToLeafletBounds(bbox: [number, number, number, number]): L.LatLngBounds {
  const [minLng, minLat, maxLng, maxLat] = bbox;
  return L.latLngBounds([minLat, minLng], [maxLat, maxLng]);
}

function ringAbsArea(ring: number[][]): number {
  let area = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    const [x1, y1] = ring[i] ?? [0, 0];
    const [x2, y2] = ring[i + 1] ?? [0, 0];
    area += x1 * y2 - x2 * y1;
  }
  return Math.abs(area) / 2;
}

/**
 * Menghitung titik label visual yang benar-benar berada di dalam daratan polygon terluas
 * menggunakan irisan horizontal (scanline) sehingga label wilayah cekung/kepulauan tidak melenceng ke laut.
 */
function computeVisualLabelLatLng(
  geometry: GeoJsonMultiPolygonGeometry,
  fallbackCenter: [number, number]
): [number, number] {
  const polygons =
    geometry.type === "Polygon"
      ? [geometry.coordinates as number[][][]]
      : (geometry.coordinates as number[][][][]);

  let largestRing: number[][] | null = null;
  let largestArea = -1;
  for (const poly of polygons) {
    const outer = poly[0];
    if (!outer || outer.length < 4) continue;
    const area = ringAbsArea(outer);
    if (area > largestArea) {
      largestArea = area;
      largestRing = outer;
    }
  }

  if (!largestRing) {
    return [fallbackCenter[1], fallbackCenter[0]];
  }

  let minLat = Infinity;
  let maxLat = -Infinity;
  for (const pt of largestRing) {
    const lat = pt[1] ?? 0;
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
  }

  let bestWidth = -1;
  let bestPoint: [number, number] = [fallbackCenter[1], fallbackCenter[0]];

  const steps = 11;
  for (let s = 2; s <= steps - 2; s++) {
    const y = minLat + ((maxLat - minLat) * s) / steps;
    const xs: number[] = [];

    for (let i = 0; i < largestRing.length - 1; i++) {
      const [x1, y1] = largestRing[i] ?? [0, 0];
      const [x2, y2] = largestRing[i + 1] ?? [0, 0];
      if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) {
        const x = x1 + ((y - y1) * (x2 - x1)) / (y2 - y1);
        xs.push(x);
      }
    }

    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const width = (xs[k + 1] ?? 0) - (xs[k] ?? 0);
      if (width > bestWidth) {
        bestWidth = width;
        bestPoint = [y, ((xs[k] ?? 0) + (xs[k + 1] ?? 0)) / 2];
      }
    }
  }

  return bestPoint;
}

const DARK_FILL_TIER_IDS: ReadonlySet<BudgetColorTierId> = new Set([
  "from_50b_to_100b",
  "above_100b",
]);

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function createRegionLabelIcon(params: {
  name: string;
  tierId: BudgetColorTierId;
  isHighlighted: boolean;
}): L.DivIcon {
  const { name, tierId, isHighlighted } = params;
  const safeName = escapeHtml(name);
  const isDarkBg = DARK_FILL_TIER_IDS.has(tierId);
  const isNoData = tierId === "no_data";

  const textColor = isDarkBg
    ? "#FFFFFF"
    : isNoData
      ? isHighlighted
        ? "#18181B"
        : "#64748B"
      : "#18181B";

  const textHalo = isDarkBg
    ? "0 1px 2px rgba(2,44,34,0.85), 0 0 4px rgba(2,44,34,0.55)"
    : "0 1px 2px rgba(255,255,255,0.96), 0 0 4px rgba(255,255,255,0.9)";

  const fontSize = isHighlighted ? "11.5px" : "10.5px";
  const fontWeight = isHighlighted ? "700" : "600";

  return L.divIcon({
    className: "pointer-events-none select-none",
    html: `<span style="display:inline-block;transform:translate(-50%,-50%);white-space:nowrap;font-family:var(--font-sans),sans-serif;font-size:${fontSize};font-weight:${fontWeight};letter-spacing:-0.01em;color:${textColor};text-shadow:${textHalo};line-height:1.2;pointer-events:none;">${safeName}</span>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

interface PreparedRegencyShape {
  feature: RegencyBoundaryFeature;
  positions: L.LatLngExpression[][][];
  bounds: L.LatLngBounds;
  labelLatLng: [number, number];
}

interface PreparedDistrictShape {
  feature: DistrictBoundaryFeature;
  positions: L.LatLngExpression[][][];
  bounds: L.LatLngBounds;
  labelLatLng: [number, number];
}

interface HoverCardState {
  summary: RegionBudgetSummary;
  subtitle: string;
}

/**
 * Pengendali kamera dan sinkronisasi zoom bertingkat (Bali <-> Kabupaten <-> Kecamatan).
 * Menggunakan padding asimetris agar wilayah aktif tetap berada di area bersih kanvas
 * (tidak tertutup bar breadcrumb kiri atas maupun legenda kiri bawah).
 */
function BudgetMapCameraController({
  activeRegencyShape,
  activeDistrictShape,
  isSidebarOpen,
  onZoomOutToIsland,
}: {
  activeRegencyShape: PreparedRegencyShape | null;
  activeDistrictShape: PreparedDistrictShape | null;
  isSidebarOpen: boolean;
  onZoomOutToIsland: () => void;
}) {
  const map = useMap();
  const isAnimatingRef = React.useRef(false);
  const animUnlockTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const baliFitZoomRef = React.useRef<number>(9.2);
  const regencyFitZoomRef = React.useRef<number | null>(null);
  const hasSettledInRegencyRef = React.useRef(false);
  const prevTargetKeyRef = React.useRef<string>("island");
  const prevSidebarOpenRef = React.useRef<boolean>(isSidebarOpen);

  const clearAnimLock = React.useCallback(() => {
    if (animUnlockTimerRef.current) {
      clearTimeout(animUnlockTimerRef.current);
      animUnlockTimerRef.current = null;
    }
    isAnimatingRef.current = false;
  }, []);

  const lockAnimation = React.useCallback(
    (durationMs: number) => {
      clearAnimLock();
      isAnimatingRef.current = true;
      animUnlockTimerRef.current = setTimeout(() => {
        isAnimatingRef.current = false;
        animUnlockTimerRef.current = null;
      }, durationMs);
    },
    [clearAnimLock]
  );

  const prefersReducedMotion = React.useCallback(() => {
    return (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }, []);

  const syncMinZoom = React.useCallback(() => {
    if (isAnimatingRef.current) return;
    map.invalidateSize({ animate: false });
    const fitZoom = map.getBoundsZoom(BALI_ISLAND_BOUNDS, false, L.point(48, 48));
    const safeMinZoom = Math.max(8, Math.min(fitZoom - 0.2, 9.8));
    baliFitZoomRef.current = fitZoom;
    map.setMinZoom(safeMinZoom);
  }, [map]);

  React.useEffect(() => {
    syncMinZoom();
    map.fitBounds(BALI_ISLAND_BOUNDS, {
      paddingTopLeft: [36, 68],
      paddingBottomRight: [36, 48],
      animate: false,
    });
    baliFitZoomRef.current = map.getZoom();
    return () => {
      clearAnimLock();
    };
  }, [clearAnimLock, map, syncMinZoom]);

  React.useEffect(() => {
    const container = map.getContainer();
    const observer = new ResizeObserver(() => {
      if (!isAnimatingRef.current) {
        syncMinZoom();
      }
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [map, syncMinZoom]);

  useMapEvents({
    moveend: () => {
      if (isAnimatingRef.current) {
        clearAnimLock();
      }
      if (activeRegencyShape && !activeDistrictShape && regencyFitZoomRef.current === null) {
        regencyFitZoomRef.current = map.getZoom();
        hasSettledInRegencyRef.current = true;
      } else if (activeRegencyShape && !hasSettledInRegencyRef.current) {
        hasSettledInRegencyRef.current = true;
      }
    },
    zoomend: () => {
      if (isAnimatingRef.current) return;
      if (!activeRegencyShape || !hasSettledInRegencyRef.current) return;

      const currentZoom = map.getZoom();
      const entryZoom = regencyFitZoomRef.current ?? baliFitZoomRef.current + 1.4;
      const exitThreshold = Math.max(
        baliFitZoomRef.current + 0.35,
        Math.min(entryZoom - 0.65, baliFitZoomRef.current + 0.85)
      );

      if (currentZoom <= exitThreshold) {
        onZoomOutToIsland();
      }
    },
  });

  React.useEffect(() => {
    const targetKey = activeDistrictShape
      ? `district:${activeDistrictShape.feature.properties.code}`
      : activeRegencyShape
        ? `regency:${activeRegencyShape.feature.properties.code}`
        : "island";

    const didSidebarJustToggle = prevSidebarOpenRef.current !== isSidebarOpen;
    prevSidebarOpenRef.current = isSidebarOpen;

    if (prevTargetKeyRef.current === targetKey) return;
    const previousKey = prevTargetKeyRef.current;
    prevTargetKeyRef.current = targetKey;

    const layoutDelayMs = didSidebarJustToggle ? 180 : 20;

    const timer = setTimeout(() => {
      map.invalidateSize({ animate: false });
      const reduced = prefersReducedMotion();

      if (!activeRegencyShape) {
        hasSettledInRegencyRef.current = false;
        regencyFitZoomRef.current = null;

        const islandOptions: L.FitBoundsOptions = {
          paddingTopLeft: [36, 68],
          paddingBottomRight: [36, 48],
        };

        if (reduced) {
          map.fitBounds(BALI_ISLAND_BOUNDS, { ...islandOptions, animate: false });
          return;
        }

        lockAnimation(760);
        map.flyToBounds(BALI_ISLAND_BOUNDS, {
          ...islandOptions,
          duration: 0.68,
          easeLinearity: 0.24,
        });
        return;
      }

      if (activeDistrictShape) {
        hasSettledInRegencyRef.current = true;
        if (regencyFitZoomRef.current === null) {
          regencyFitZoomRef.current = map.getBoundsZoom(
            activeRegencyShape.bounds,
            false,
            L.point(56, 56)
          );
        }

        const districtOptions: L.FitBoundsOptions = {
          paddingTopLeft: [64, 96],
          paddingBottomRight: [64, 96],
          maxZoom: 12.6,
        };

        if (reduced) {
          map.fitBounds(activeDistrictShape.bounds, { ...districtOptions, animate: false });
          return;
        }

        lockAnimation(660);
        map.flyToBounds(activeDistrictShape.bounds, {
          ...districtOptions,
          duration: 0.56,
          easeLinearity: 0.25,
        });
        return;
      }

      const wasInSameRegency = previousKey.startsWith("district:");
      if (!wasInSameRegency) {
        hasSettledInRegencyRef.current = false;
        regencyFitZoomRef.current = null;
      }

      const regencyOptions: L.FitBoundsOptions = {
        paddingTopLeft: [48, 88],
        paddingBottomRight: [48, 92],
        maxZoom: 12.1,
      };

      if (reduced) {
        map.fitBounds(activeRegencyShape.bounds, { ...regencyOptions, animate: false });
        regencyFitZoomRef.current = map.getZoom();
        hasSettledInRegencyRef.current = true;
        return;
      }

      lockAnimation(780);
      map.flyToBounds(activeRegencyShape.bounds, {
        ...regencyOptions,
        duration: 0.68,
        easeLinearity: 0.22,
      });
    }, layoutDelayMs);

    return () => clearTimeout(timer);
  }, [
    activeDistrictShape,
    activeRegencyShape,
    isSidebarOpen,
    lockAnimation,
    map,
    prefersReducedMotion,
  ]);

  return null;
}

export interface BaliBudgetMapProps {
  regencyFeatures: RegencyBoundaryFeature[];
  districtFeatures: DistrictBoundaryFeature[];
  regencySummaries: Record<string, RegionBudgetSummary>;
  activeRegencyDistrictSummaries: Record<string, RegionBudgetSummary>;
  activeRegencyCode: string | null;
  activeDistrictCode: string | null;
  isSidebarOpen: boolean;
  onSelectRegency: (regencyCode: string) => void;
  onSelectDistrict: (districtCode: string) => void;
  onExitToIsland: () => void;
}

export function BaliBudgetMap({
  regencyFeatures,
  districtFeatures,
  regencySummaries,
  activeRegencyDistrictSummaries,
  activeRegencyCode,
  activeDistrictCode,
  isSidebarOpen,
  onSelectRegency,
  onSelectDistrict,
  onExitToIsland,
}: BaliBudgetMapProps) {
  const wrapperRef = React.useRef<HTMLDivElement | null>(null);
  const [hoveredCode, setHoveredCode] = React.useState<string | null>(null);
  const [pointerPos, setPointerPos] = React.useState<{ x: number; y: number } | null>(null);
  const [containerBox, setContainerBox] = React.useState<{ width: number; height: number }>({
    width: 960,
    height: 640,
  });
  const clickLockedRef = React.useRef<boolean>(false);

  // Renderer SVG dengan padding besar (0.85) agar garis tepi polygon aktif tidak pernah terpotong saat zoom/pan
  const svgRenderer = React.useMemo(() => L.svg({ padding: 0.85 }), []);

  // Track wrapper size so cursor-following hover card stays strictly inside the visible map frame
  React.useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const updateSize = () => {
      setContainerBox({ width: el.clientWidth, height: el.clientHeight });
    };
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Coordinated fade-in / fade-out of Kecamatan layer during level switches
  const [revealedForRegency, setRevealedForRegency] = React.useState<string | null>(
    activeRegencyCode
  );
  const [lingeringDistrictData, setLingeringDistrictData] = React.useState<{
    regencyCode: string;
    summaries: Record<string, RegionBudgetSummary>;
  } | null>(
    activeRegencyCode
      ? { regencyCode: activeRegencyCode, summaries: activeRegencyDistrictSummaries }
      : null
  );

  React.useEffect(() => {
    if (activeRegencyCode) {
      let innerRaf = 0;
      const outerRaf = requestAnimationFrame(() => {
        innerRaf = requestAnimationFrame(() => {
          setRevealedForRegency(activeRegencyCode);
          setLingeringDistrictData({
            regencyCode: activeRegencyCode,
            summaries: activeRegencyDistrictSummaries,
          });
        });
      });
      return () => {
        cancelAnimationFrame(outerRaf);
        if (innerRaf) cancelAnimationFrame(innerRaf);
      };
    }

    const unmountTimer = setTimeout(() => {
      setRevealedForRegency(null);
      setLingeringDistrictData(null);
    }, 350);
    return () => clearTimeout(unmountTimer);
  }, [activeRegencyCode, activeRegencyDistrictSummaries]);

  const displayedRegencyForDistricts =
    activeRegencyCode ?? lingeringDistrictData?.regencyCode ?? null;
  const areDistrictsVisible =
    activeRegencyCode !== null && revealedForRegency === activeRegencyCode;
  const effectiveDistrictSummaries = React.useMemo(
    () =>
      activeRegencyCode
        ? activeRegencyDistrictSummaries
        : (lingeringDistrictData?.summaries ?? {}),
    [activeRegencyCode, activeRegencyDistrictSummaries, lingeringDistrictData]
  );

  const preparedRegencies = React.useMemo<PreparedRegencyShape[]>(
    () =>
      regencyFeatures.map((feature) => ({
        feature,
        positions: geoJsonToLeafletPositions(feature.geometry),
        bounds: bboxToLeafletBounds(feature.properties.bbox),
        labelLatLng: computeVisualLabelLatLng(feature.geometry, feature.properties.center),
      })),
    [regencyFeatures]
  );

  const preparedDistrictsByRegency = React.useMemo(() => {
    const grouped = new Map<string, PreparedDistrictShape[]>();
    for (const feature of districtFeatures) {
      const regCode = feature.properties.regencyCode;
      const list = grouped.get(regCode) ?? [];
      list.push({
        feature,
        positions: geoJsonToLeafletPositions(feature.geometry),
        bounds: bboxToLeafletBounds(feature.properties.bbox),
        labelLatLng: computeVisualLabelLatLng(feature.geometry, feature.properties.center),
      });
      grouped.set(regCode, list);
    }
    return grouped;
  }, [districtFeatures]);

  const activeRegencyShape = React.useMemo(
    () =>
      activeRegencyCode
        ? (preparedRegencies.find((r) => r.feature.properties.code === activeRegencyCode) ?? null)
        : null,
    [activeRegencyCode, preparedRegencies]
  );

  const visibleDistrictShapes = React.useMemo(
    () =>
      displayedRegencyForDistricts
        ? (preparedDistrictsByRegency.get(displayedRegencyForDistricts) ?? [])
        : [],
    [displayedRegencyForDistricts, preparedDistrictsByRegency]
  );

  const activeDistrictShape = React.useMemo(() => {
    if (!activeRegencyCode || !activeDistrictCode) return null;
    const list = preparedDistrictsByRegency.get(activeRegencyCode) ?? [];
    return list.find((d) => d.feature.properties.code === activeDistrictCode) ?? null;
  }, [activeDistrictCode, activeRegencyCode, preparedDistrictsByRegency]);

  const hoveredRegencyShape = React.useMemo(
    () =>
      hoveredCode && hoveredCode !== activeRegencyCode
        ? (preparedRegencies.find((r) => r.feature.properties.code === hoveredCode) ?? null)
        : null,
    [activeRegencyCode, hoveredCode, preparedRegencies]
  );

  const hoveredDistrictShape = React.useMemo(
    () =>
      hoveredCode && activeRegencyCode
        ? (visibleDistrictShapes.find((d) => d.feature.properties.code === hoveredCode) ?? null)
        : null,
    [activeRegencyCode, hoveredCode, visibleDistrictShapes]
  );

  const hoverCard = React.useMemo<HoverCardState | null>(() => {
    if (!hoveredCode) return null;

    if (activeRegencyCode) {
      const distSummary = effectiveDistrictSummaries[hoveredCode];
      if (distSummary) {
        return {
          summary: distSummary,
          subtitle: distSummary.hasData
            ? "Klik kecamatan untuk rincian lengkap"
            : "Belum ada proyek pada filter saat ini",
        };
      }
    }

    const regSummary = regencySummaries[hoveredCode];
    if (regSummary && hoveredCode !== activeRegencyCode) {
      return {
        summary: regSummary,
        subtitle: activeRegencyCode
          ? "Klik untuk pindah ke kabupaten ini"
          : "Klik wilayah untuk zoom ke tingkat kecamatan",
      };
    }

    return null;
  }, [activeRegencyCode, effectiveDistrictSummaries, hoveredCode, regencySummaries]);

  const acquireClickGate = React.useCallback(() => {
    if (clickLockedRef.current) return false;
    clickLockedRef.current = true;
    setTimeout(() => {
      clickLockedRef.current = false;
    }, 260);
    return true;
  }, []);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = wrapperRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPointerPos({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    });
  };

  // Hitung koordinat kartu hover ringkas yang tetap mendepani peta & aman dari tepi viewport
  const cardWidth = 224;
  const cardHeight = 104;
  const clampedHoverPosition = React.useMemo(() => {
    if (!pointerPos) return null;
    const preferLeftSide = pointerPos.x + cardWidth + 30 > containerBox.width;
    const rawX = preferLeftSide ? pointerPos.x - cardWidth - 20 : pointerPos.x + 22;
    const rawY =
      pointerPos.y + cardHeight + 24 > containerBox.height
        ? pointerPos.y - cardHeight - 16
        : pointerPos.y + 16;

    return {
      x: Math.max(14, Math.min(rawX, Math.max(14, containerBox.width - cardWidth - 14))),
      y: Math.max(14, Math.min(rawY, Math.max(14, containerBox.height - cardHeight - 14))),
    };
  }, [containerBox.height, containerBox.width, pointerPos]);

  return (
    <div
      ref={wrapperRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        setHoveredCode(null);
        setPointerPos(null);
      }}
      className="relative h-full w-full overflow-hidden"
    >
      {/* Cartographic 2D background + smooth vector transitions respecting prefers-reduced-motion */}
      <style>{`
        .sorot-budget-map.leaflet-container {
          background-color: #AAD3DF;
          background-image:
            radial-gradient(circle at 50% 45%, rgba(188, 224, 234, 0.55) 0%, rgba(154, 202, 217, 0.45) 100%);
          font-family: var(--font-sans), ui-sans-serif, system-ui, sans-serif;
        }
        .sorot-budget-map .leaflet-island-shadow-pane {
          filter: drop-shadow(0 12px 22px rgba(15, 42, 66, 0.16));
        }
        .sorot-budget-map path.leaflet-interactive,
        .sorot-budget-map path.sorot-vector-path {
          transition:
            fill 300ms cubic-bezier(0.16, 1, 0.3, 1),
            fill-opacity 440ms cubic-bezier(0.16, 1, 0.3, 1),
            stroke 260ms cubic-bezier(0.16, 1, 0.3, 1),
            stroke-opacity 440ms cubic-bezier(0.16, 1, 0.3, 1),
            stroke-width 220ms ease;
          outline: none;
        }
        @media (prefers-reduced-motion: reduce) {
          .sorot-budget-map path.leaflet-interactive,
          .sorot-budget-map path.sorot-vector-path {
            transition: none !important;
          }
        }
      `}</style>

      <MapContainer
        bounds={BALI_ISLAND_BOUNDS}
        boundsOptions={{ padding: [36, 36] }}
        maxBounds={BALI_MAX_BOUNDS}
        maxBoundsViscosity={0.9}
        minZoom={8.5}
        maxZoom={14.5}
        zoomSnap={0.1}
        zoomDelta={0.5}
        renderer={svgRenderer}
        scrollWheelZoom
        doubleClickZoom={false}
        zoomControl={false}
        attributionControl={false}
        className="sorot-budget-map z-0 h-full w-full"
      >
        <ZoomControl position="bottomright" />

        <BudgetMapCameraController
          activeRegencyShape={activeRegencyShape}
          activeDistrictShape={activeDistrictShape}
          isSidebarOpen={isSidebarOpen}
          onZoomOutToIsland={onExitToIsland}
        />

        {/* Layer 0: Subtle Island Drop-Shadow Base to lift Bali cleanly off the coastal canvas */}
        <Pane
          name="island-shadow-pane"
          className="leaflet-island-shadow-pane"
          style={{ zIndex: 330, pointerEvents: "none" }}
        >
          {preparedRegencies.map(({ feature, positions }) => (
            <Polygon
              key={`shadow-${feature.properties.code}`}
              positions={positions}
              renderer={svgRenderer}
              interactive={false}
              pathOptions={{
                fillColor: "#8DBCCB",
                fillOpacity: 1,
                stroke: false,
              }}
            />
          ))}
        </Pane>

        {/* Layer 1: 9 Kabupaten/Kota Fill Polygons */}
        <Pane name="regencies-pane" style={{ zIndex: 350 }}>
          {preparedRegencies.map(({ feature, positions }) => {
            const code = feature.properties.code;
            const summary = regencySummaries[code];
            const tier = summary?.tier ?? BUDGET_NO_DATA_TIER;
            const isThisActiveRegency = activeRegencyCode === code;
            const isInDistrictMode = activeRegencyCode !== null;
            const isHovered = hoveredCode === code;

            let fillColor = isHovered ? tier.hoverFillColor : tier.fillColor;
            let fillOpacity = 0.96;
            let strokeColor = tier.id === "no_data" ? "#94A3B8" : "#FFFFFF";
            let strokeWeight = 1.45;
            let strokeOpacity = 1;

            if (isInDistrictMode) {
              if (isThisActiveRegency) {
                fillOpacity = areDistrictsVisible ? 0.02 : 0.72;
                strokeColor = "#0D0D0F";
                strokeWeight = 1.5;
                strokeOpacity = 0.4;
              } else {
                fillColor = isHovered ? "#E2E8F0" : "#F1F5F9";
                fillOpacity = isHovered ? 0.88 : 0.72;
                strokeColor = "#CBD5E1";
                strokeWeight = 1.15;
                strokeOpacity = 0.9;
              }
            }

            return (
              <Polygon
                key={code}
                positions={positions}
                renderer={svgRenderer}
                interactive={!isThisActiveRegency}
                pathOptions={{
                  fillColor,
                  fillOpacity,
                  color: strokeColor,
                  weight: strokeWeight,
                  opacity: strokeOpacity,
                  lineJoin: "round",
                  lineCap: "round",
                }}
                eventHandlers={{
                  mouseover: () => setHoveredCode(code),
                  mouseout: () => setHoveredCode((prev) => (prev === code ? null : prev)),
                  click: () => {
                    if (!acquireClickGate()) return;
                    onSelectRegency(code);
                  },
                }}
              />
            );
          })}
        </Pane>

        {/* Layer 2: Kecamatan Polygons ONLY for Selected Kabupaten/Kota */}
        <Pane name="districts-pane" style={{ zIndex: 410 }}>
          {visibleDistrictShapes.map(({ feature, positions }) => {
            const distCode = feature.properties.code;
            const summary = effectiveDistrictSummaries[distCode];
            const tier = summary?.tier ?? BUDGET_NO_DATA_TIER;
            const isSelectedDistrict = activeDistrictCode === distCode;
            const isHovered = hoveredCode === distCode;

            const fillColor = isHovered ? tier.hoverFillColor : tier.fillColor;
            const fillOpacity = areDistrictsVisible ? (isSelectedDistrict ? 1 : 0.96) : 0;
            const strokeColor = tier.id === "no_data" ? "#94A3B8" : "#FFFFFF";
            const strokeWeight = 1.35;
            const strokeOpacity = areDistrictsVisible ? 1 : 0;

            return (
              <Polygon
                key={distCode}
                positions={positions}
                renderer={svgRenderer}
                interactive={Boolean(activeRegencyCode)}
                pathOptions={{
                  fillColor,
                  fillOpacity,
                  color: strokeColor,
                  weight: strokeWeight,
                  opacity: strokeOpacity,
                  lineJoin: "round",
                  lineCap: "round",
                }}
                eventHandlers={{
                  mouseover: () => setHoveredCode(distCode),
                  mouseout: () => setHoveredCode((prev) => (prev === distCode ? null : prev)),
                  click: (event) => {
                    L.DomEvent.stopPropagation(event);
                    if (!acquireClickGate()) return;
                    onSelectDistrict(distCode);
                  },
                }}
              />
            );
          })}
        </Pane>

        {/* Layer 3: Soft Premium Hover Highlight Border Above Neighbor Fills */}
        <Pane name="hover-outline-pane" style={{ zIndex: 428, pointerEvents: "none" }}>
          {hoveredRegencyShape && (
            <>
              <Polygon
                key={`hover-reg-halo-${hoveredRegencyShape.feature.properties.code}`}
                positions={hoveredRegencyShape.positions}
                renderer={svgRenderer}
                interactive={false}
                pathOptions={{
                  className: "sorot-vector-path",
                  fill: false,
                  color: "#FFFFFF",
                  weight: 4.2,
                  opacity: 0.55,
                  lineJoin: "round",
                  lineCap: "round",
                }}
              />
              <Polygon
                key={`hover-reg-${hoveredRegencyShape.feature.properties.code}`}
                positions={hoveredRegencyShape.positions}
                renderer={svgRenderer}
                interactive={false}
                pathOptions={{
                  className: "sorot-vector-path",
                  fill: false,
                  color: "#0F172A",
                  weight: 1.6,
                  opacity: 0.62,
                  lineJoin: "round",
                  lineCap: "round",
                }}
              />
            </>
          )}
          {hoveredDistrictShape && areDistrictsVisible && (
            <>
              <Polygon
                key={`hover-dist-halo-${hoveredDistrictShape.feature.properties.code}`}
                positions={hoveredDistrictShape.positions}
                renderer={svgRenderer}
                interactive={false}
                pathOptions={{
                  className: "sorot-vector-path",
                  fill: false,
                  color: "#FFFFFF",
                  weight: 4,
                  opacity: 0.58,
                  lineJoin: "round",
                  lineCap: "round",
                }}
              />
              <Polygon
                key={`hover-dist-${hoveredDistrictShape.feature.properties.code}`}
                positions={hoveredDistrictShape.positions}
                renderer={svgRenderer}
                interactive={false}
                pathOptions={{
                  className: "sorot-vector-path",
                  fill: false,
                  color: "#0F172A",
                  weight: 1.55,
                  opacity: 0.65,
                  lineJoin: "round",
                  lineCap: "round",
                }}
              />
            </>
          )}
        </Pane>

        {/* Layer 4: Active Kabupaten Outer Halo + Crisp Border (Never overlapped by neighbor strokes) */}
        {activeRegencyShape && (
          <Pane name="active-regency-outline-pane" style={{ zIndex: 435, pointerEvents: "none" }}>
            <Polygon
              key={`halo-reg-${activeRegencyShape.feature.properties.code}`}
              positions={activeRegencyShape.positions}
              renderer={svgRenderer}
              interactive={false}
              pathOptions={{
                className: "sorot-vector-path",
                fill: false,
                color: "#FFFFFF",
                weight: 5,
                opacity: 0.92,
                lineJoin: "round",
                lineCap: "round",
              }}
            />
            <Polygon
              key={`outline-reg-${activeRegencyShape.feature.properties.code}`}
              positions={activeRegencyShape.positions}
              renderer={svgRenderer}
              interactive={false}
              pathOptions={{
                className: "sorot-vector-path",
                fill: false,
                color: "#0D0D0F",
                weight: 2.4,
                opacity: 1,
                lineJoin: "round",
                lineCap: "round",
              }}
            />
          </Pane>
        )}

        {/* Layer 5: Active Kecamatan Double-Stroke Highlight Above Kabupaten Border */}
        {activeDistrictShape && areDistrictsVisible && (
          <Pane name="active-district-outline-pane" style={{ zIndex: 442, pointerEvents: "none" }}>
            <Polygon
              key={`halo-dist-${activeDistrictShape.feature.properties.code}`}
              positions={activeDistrictShape.positions}
              renderer={svgRenderer}
              interactive={false}
              pathOptions={{
                className: "sorot-vector-path",
                fill: false,
                color: "#FFFFFF",
                weight: 5.5,
                opacity: 0.96,
                lineJoin: "round",
                lineCap: "round",
              }}
            />
            <Polygon
              key={`outline-dist-${activeDistrictShape.feature.properties.code}`}
              positions={activeDistrictShape.positions}
              renderer={svgRenderer}
              interactive={false}
              pathOptions={{
                className: "sorot-vector-path",
                fill: false,
                color: "#0D0D0F",
                weight: 2.8,
                opacity: 1,
                lineJoin: "round",
                lineCap: "round",
              }}
            />
          </Pane>
        )}

        {/* Layer 6: Minimal Cartographic Region Name Labels */}
        <Pane name="labels-pane" style={{ zIndex: 455, pointerEvents: "none" }}>
          {activeRegencyCode === null
            ? preparedRegencies.map(({ feature, labelLatLng }) => {
                const code = feature.properties.code;
                const summary = regencySummaries[code];
                const tier = summary?.tier ?? BUDGET_NO_DATA_TIER;

                return (
                  <Marker
                    key={`lbl-reg-${code}-${tier.id}-${hoveredCode === code ? "h" : "n"}`}
                    position={labelLatLng}
                    interactive={false}
                    icon={createRegionLabelIcon({
                      name: feature.properties.shortName,
                      tierId: tier.id,
                      isHighlighted: hoveredCode === code,
                    })}
                  />
                );
              })
            : areDistrictsVisible &&
              visibleDistrictShapes.map(({ feature, labelLatLng }) => {
                const distCode = feature.properties.code;
                const summary = effectiveDistrictSummaries[distCode];
                const tier = summary?.tier ?? BUDGET_NO_DATA_TIER;
                const isSelectedOrHovered =
                  activeDistrictCode === distCode || hoveredCode === distCode;

                return (
                  <Marker
                    key={`lbl-dist-${distCode}-${tier.id}-${isSelectedOrHovered ? "h" : "n"}`}
                    position={labelLatLng}
                    interactive={false}
                    icon={createRegionLabelIcon({
                      name: feature.properties.shortName,
                      tierId: tier.id,
                      isHighlighted: isSelectedOrHovered,
                    })}
                  />
                );
              })}
        </Pane>
      </MapContainer>

      {/* Understated Compact Hover Tooltip (z-30 in front of map, non-intrusive light glass card) */}
      {hoverCard && (
        <div
          aria-live="polite"
          style={
            clampedHoverPosition
              ? {
                  transform: `translate3d(${clampedHoverPosition.x}px, ${clampedHoverPosition.y}px, 0)`,
                }
              : undefined
          }
          className={cn(
            "pointer-events-none absolute top-0 left-0 z-30 hidden w-[224px] rounded-xl border border-border/85 bg-card/95 px-3 py-2.5 shadow-lg backdrop-blur-md transition-transform duration-75 ease-out md:block",
            !clampedHoverPosition && "top-4 right-4 left-auto"
          )}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-heading text-xs font-bold leading-snug text-foreground">
                {hoverCard.summary.name}
              </p>
              {hoverCard.summary.level === "district" && hoverCard.summary.parentRegencyName && (
                <p className="truncate text-[10px] text-muted-foreground">
                  {hoverCard.summary.parentRegencyName}
                </p>
              )}
            </div>
            <span
              className={cn(
                "mt-1 h-2.5 w-2.5 shrink-0 rounded-full border",
                hoverCard.summary.tier.swatchClass
              )}
              aria-hidden="true"
            />
          </div>

          {hoverCard.summary.hasData && hoverCard.summary.totalBudgetCeiling !== null ? (
            <div className="mt-1.5 flex items-baseline justify-between gap-2 border-t border-border/60 pt-1.5">
              <span className="font-mono text-xs font-bold text-foreground tabular-nums">
                {formatCurrencyCompact(hoverCard.summary.totalBudgetCeiling)}
              </span>
              <span className="text-[10.5px] text-muted-foreground tabular-nums">
                {hoverCard.summary.projectCount} proyek
                {hoverCard.summary.absorptionRate !== null
                  ? ` · ${formatPercentage(hoverCard.summary.absorptionRate, 0)}`
                  : ""}
              </span>
            </div>
          ) : (
            <p className="mt-1.5 border-t border-border/60 pt-1.5 text-[10.5px] text-muted-foreground">
              Belum ada data proyek
            </p>
          )}

          <p className="mt-1 text-[10px] text-muted-foreground">{hoverCard.subtitle}</p>
        </div>
      )}
    </div>
  );
}
