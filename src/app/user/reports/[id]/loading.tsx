import { Skeleton } from "@/components/ui/skeleton";

export default function UserReportDetailLoading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-48 rounded-lg" />
        <Skeleton className="h-9 w-40 rounded-full" />
      </div>
      <Skeleton className="h-36 w-full rounded-2xl bg-card" />
      <Skeleton className="h-44 w-full rounded-2xl bg-card" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <Skeleton className="h-72 w-full rounded-2xl bg-card" />
          <Skeleton className="h-48 w-full rounded-2xl bg-card" />
        </div>
        <div className="space-y-6 lg:col-span-5">
          <Skeleton className="h-48 w-full rounded-2xl bg-card" />
          <Skeleton className="h-64 w-full rounded-2xl bg-card" />
        </div>
      </div>
    </div>
  );
}
