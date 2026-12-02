import type { Metadata } from "next";
import { MOCK_PROJECTS } from "@/lib/constants/mock-projects";
import { toProjectFeatureCollection } from "@/services/public/map.service";
import { PublicMapExplorer } from "@/components/public/map/public-map-explorer";

export const metadata: Metadata = {
  title: "Peta Pembangunan Bali — SOROT",
  description:
    "Peta interaktif persebaran proyek pembangunan infrastruktur publik di seluruh 9 kabupaten dan kota di Provinsi Bali.",
};

export default function PublicMapPage() {
  const collection = toProjectFeatureCollection(MOCK_PROJECTS);

  return <PublicMapExplorer collection={collection} />;
}
