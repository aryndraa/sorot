import { Skeleton } from "@/components/ui/skeleton";

export default function AdminActivityLogsLoading() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-12 w-72 rounded-xl" />
      <Skeleton className="h-96 rounded-2xl" />
    </div>
  );
}
