import { MOCK_PROJECTS } from "@/lib/constants/mock-projects";
import type { ProjectStatus, PublicProjectSummary } from "@/types/project.types";

export interface GeoJsonPointGeometry {
  type: "Point";
  coordinates: [number, number]; // [longitude, latitude] per RFC 7946
}

export interface ProjectGeoFeatureProperties {
  id: string;
  code: string;
  name: string;
  category: string;
  region: string;
  status: ProjectStatus;
  progress: number;
  budgetCeiling: number;
  description: string;
  imageUrl: string;
  startDate: string;
  endDate: string;
  isDemonstrationCoordinate: boolean;
}

export interface ProjectGeoFeature {
  type: "Feature";
  id: string;
  geometry: GeoJsonPointGeometry;
  properties: ProjectGeoFeatureProperties;
}

export interface ProjectGeoFeatureCollection {
  type: "FeatureCollection";
  features: ProjectGeoFeature[];
}

export interface MapProjectFilter {
  q?: string;
  status?: string;
  category?: string;
  year?: string;
}

export interface MarkerClusterItem {
  id: string;
  latitude: number;
  longitude: number;
  features: ProjectGeoFeature[];
}

/**
 * Converts public project summaries into a valid RFC 7946 GeoJSON FeatureCollection.
 */
export function toProjectFeatureCollection(
  projects: PublicProjectSummary[] = MOCK_PROJECTS
): ProjectGeoFeatureCollection {
  const features: ProjectGeoFeature[] = projects
    .filter(
      (project) => Number.isFinite(project.latitude) && Number.isFinite(project.longitude)
    )
    .map((project) => ({
      type: "Feature",
      id: project.id,
      geometry: {
        type: "Point",
        coordinates: [project.longitude, project.latitude],
      },
      properties: {
        id: project.id,
        code: project.code,
        name: project.name,
        category: project.category,
        region: project.region,
        status: project.status,
        progress: project.progress,
        budgetCeiling: project.budgetCeiling,
        description: project.description,
        imageUrl: project.imageUrl,
        startDate: project.startDate,
        endDate: project.endDate,
        isDemonstrationCoordinate: true,
      },
    }));

  return {
    type: "FeatureCollection",
    features,
  };
}

/**
 * Dynamically extracts sorted unique categories from the available GeoJSON features.
 */
export function getDynamicMapCategories(collection: ProjectGeoFeatureCollection): string[] {
  const categories = new Set<string>();
  for (const feature of collection.features) {
    if (feature.properties.category) {
      categories.add(feature.properties.category);
    }
  }
  return Array.from(categories).sort((a, b) => a.localeCompare(b, "id"));
}

/**
 * Dynamically extracts sorted unique years from the available GeoJSON features.
 */
export function getDynamicMapYears(collection: ProjectGeoFeatureCollection): string[] {
  const years = new Set<string>();
  for (const feature of collection.features) {
    const startYear = new Date(feature.properties.startDate).getFullYear();
    const endYear = new Date(feature.properties.endDate).getFullYear();
    if (!Number.isNaN(startYear)) years.add(String(startYear));
    if (!Number.isNaN(endYear)) years.add(String(endYear));
  }
  return Array.from(years).sort((a, b) => Number(a) - Number(b));
}

/**
 * Filters GeoJSON features by search query (name, region, description), status, category, and year.
 */
export function filterProjectFeatures(
  collection: ProjectGeoFeatureCollection,
  filter: MapProjectFilter
): ProjectGeoFeature[] {
  const normalizedQuery = (filter.q ?? "").trim().toLowerCase();

  return collection.features.filter((feature) => {
    const props = feature.properties;

    if (normalizedQuery) {
      const searchable = [props.name, props.region, props.code, props.description];
      if (!searchable.some((value) => value.toLowerCase().includes(normalizedQuery))) {
        return false;
      }
    }

    if (filter.status && filter.status !== "all" && props.status !== filter.status) {
      return false;
    }

    if (filter.category && filter.category !== "all" && props.category !== filter.category) {
      return false;
    }

    if (filter.year && filter.year !== "all") {
      const startYear = String(new Date(props.startDate).getFullYear());
      const endYear = String(new Date(props.endDate).getFullYear());
      if (startYear !== filter.year && endYear !== filter.year) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Groups nearby GeoJSON features into clusters based on the current map zoom level
 * to prevent overlapping markers at island-wide zoom while keeping individual pins crisp when zoomed in.
 */
export function clusterProjectFeatures(
  features: ProjectGeoFeature[],
  zoom: number
): MarkerClusterItem[] {
  if (zoom >= 12) {
    return features.map((feature) => ({
      id: feature.properties.id,
      latitude: feature.geometry.coordinates[1],
      longitude: feature.geometry.coordinates[0],
      features: [feature],
    }));
  }

  // Threshold in degrees scales with zoom level (~0.12° at zoom 9, ~0.04° at zoom 11)
  const threshold = zoom <= 9 ? 0.11 : zoom === 10 ? 0.065 : 0.03;
  const clusters: MarkerClusterItem[] = [];

  for (const feature of features) {
    const [lng, lat] = feature.geometry.coordinates;
    const existing = clusters.find(
      (cluster) =>
        Math.abs(cluster.latitude - lat) <= threshold &&
        Math.abs(cluster.longitude - lng) <= threshold
    );

    if (existing) {
      const count = existing.features.length;
      existing.latitude = (existing.latitude * count + lat) / (count + 1);
      existing.longitude = (existing.longitude * count + lng) / (count + 1);
      existing.features.push(feature);
    } else {
      clusters.push({
        id: feature.properties.id,
        latitude: lat,
        longitude: lng,
        features: [feature],
      });
    }
  }

  return clusters;
}
