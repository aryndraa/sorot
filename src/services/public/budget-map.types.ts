import type { ProjectStatus } from "@/types/project.types";

export type AdministrativeLevel = "regency" | "city" | "district";

export type BudgetColorTierId =
  | "no_data"
  | "under_10b"
  | "from_10b_to_25b"
  | "from_25b_to_50b"
  | "from_50b_to_100b"
  | "above_100b";

export interface BudgetColorTier {
  id: BudgetColorTierId;
  label: string;
  shortLabel: string;
  minAmount: number | null;
  maxAmount: number | null;
  fillColor: string;
  strokeColor: string;
  hoverFillColor: string;
  swatchClass: string;
}

export interface RegencyBoundaryProperties {
  code: string;
  name: string;
  shortName: string;
  level: "regency" | "city";
  bbox: [number, number, number, number];
  center: [number, number];
}

export interface DistrictBoundaryProperties {
  code: string;
  name: string;
  shortName: string;
  regencyCode: string;
  regencyName: string;
  regencyShortName: string;
  level: "district";
  bbox: [number, number, number, number];
  center: [number, number];
}

export interface GeoJsonMultiPolygonGeometry {
  type: "MultiPolygon" | "Polygon";
  coordinates: number[][][][] | number[][][];
}

export interface RegencyBoundaryFeature {
  type: "Feature";
  id: string;
  properties: RegencyBoundaryProperties;
  geometry: GeoJsonMultiPolygonGeometry;
}

export interface DistrictBoundaryFeature {
  type: "Feature";
  id: string;
  properties: DistrictBoundaryProperties;
  geometry: GeoJsonMultiPolygonGeometry;
}

export interface BoundaryFeatureCollection<TFeature> {
  type: "FeatureCollection";
  metadata?: {
    source: string;
    repository?: string;
    license: string;
  };
  features: TFeature[];
}

/**
 * Representasi proyek untuk perhitungan Sebaran Anggaran.
 * `districtCode` boleh bernilai `null` apabila proyek baru tercatat pada tingkat kabupaten/kota,
 * sehingga tidak pernah dilakukan pembagian rata-rata palsu ke tingkat kecamatan.
 */
export interface BudgetMapProjectItem {
  id: string;
  code: string;
  name: string;
  category: string;
  status: ProjectStatus;
  isPlanned: boolean;
  budgetYear: number;
  fundingSource: string;
  budgetCeiling: number | null;
  realization: number | null;
  progress: number;
  regencyCode: string;
  regencyName: string;
  districtCode: string | null;
  districtName: string | null;
}

export interface BudgetMapFilter {
  year?: string;
  category?: string;
  fundingSource?: string;
  status?: string;
}

export interface RegionBudgetSummary {
  code: string;
  name: string;
  shortName: string;
  level: AdministrativeLevel;
  parentRegencyCode: string | null;
  parentRegencyName: string | null;
  hasData: boolean;
  projectCount: number;
  validBudgetProjectCount: number;
  unassignedDistrictProjectCount: number;
  totalBudgetCeiling: number | null;
  totalRealization: number | null;
  absorptionRate: number | null;
  tier: BudgetColorTier;
  projects: BudgetMapProjectItem[];
}
