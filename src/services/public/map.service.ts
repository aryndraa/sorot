import type { ProjectStatus } from "@/types/project.types";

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
  isPlanned: boolean;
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
  region?: string;
}

export interface MarkerClusterItem {
  id: string;
  latitude: number;
  longitude: number;
  features: ProjectGeoFeature[];
}

/**
 * Dynamically extracts sorted unique statuses from the available GeoJSON features.
 */
export function getDynamicMapStatuses(collection: ProjectGeoFeatureCollection): ProjectStatus[] {
  const statuses = new Set<ProjectStatus>();
  for (const feature of collection.features) {
    if (feature.properties.status) {
      statuses.add(feature.properties.status);
    }
  }
  return Array.from(statuses);
}

/**
 * Dynamically extracts sorted unique categories from the available GeoJSON features.
 */
export function getDynamicMapCategories(collection: ProjectGeoFeatureCollection): string[] {
  const categories = new Set<string>();
  for (const feature of collection.features) {
    if (feature.properties.category && feature.properties.category !== "Belum tersedia") {
      categories.add(feature.properties.category);
    }
  }
  return Array.from(categories).sort((a, b) => a.localeCompare(b, "id"));
}

/**
 * Dynamically extracts sorted unique regions from the available GeoJSON features.
 */
export function getDynamicMapRegions(collection: ProjectGeoFeatureCollection): string[] {
  const regions = new Set<string>();
  for (const feature of collection.features) {
    if (feature.properties.region && feature.properties.region !== "Belum tersedia") {
      regions.add(feature.properties.region);
    }
  }
  return Array.from(regions).sort((a, b) => a.localeCompare(b, "id"));
}

/**
 * Filters GeoJSON features by search query (name or code), status, category, and region.
 */
export function filterProjectFeatures(
  collection: ProjectGeoFeatureCollection,
  filter: MapProjectFilter
): ProjectGeoFeature[] {
  const normalizedQuery = (filter.q ?? "").trim().toLowerCase();

  return collection.features.filter((feature) => {
    const props = feature.properties;

    if (normalizedQuery) {
      const searchable = [props.name, props.code, props.region];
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

    if (filter.region && filter.region !== "all" && props.region !== filter.region) {
      return false;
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
