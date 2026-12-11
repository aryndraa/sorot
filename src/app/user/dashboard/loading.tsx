import { Skeleton } from "@/components/ui/skeleton";

export default function UserDashboardLoading() {
  return (
    <div className="space-y-8">
      <Skeleton className="h-28 w-full rounded-2xl bg-card" />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-32 w-full rounded-2xl bg-card" />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Skeleton className="h-80 w-full rounded-2xl bg-card lg:col-span-7" />
        <Skeleton className="h-80 w-full rounded-2xl bg-card lg:col-span-5" />
      </div>
    </div>
  );
}
