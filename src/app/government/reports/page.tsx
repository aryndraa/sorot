import type { Metadata } from "next";
import { ReportsQueueView } from "@/components/government/reports/reports-queue-view";

export const metadata: Metadata = {
  title: "Antrean Laporan Masyarakat",
};

export default function GovernmentReportsPage() {
  return <ReportsQueueView />;
}
