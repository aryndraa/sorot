import { Skeleton } from "@/components/ui/skeleton";

export default function AdminProjectsLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-64 rounded-xl" />
        <Skeleton className="h-4 w-96 max-w-full rounded-lg" />
      </div>

      <Skeleton className="h-14 w-full rounded-2xl" />

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="border-b border-border bg-secondary/60 px-4 py-3">
          <Skeleton className="h-4 w-full rounded-md" />
        </div>
        <div className="divide-y divide-border">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="flex items-center justify-between gap-4 px-4 py-4">
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-64 rounded-md" />
                <Skeleton className="h-3 w-40 rounded-md" />
              </div>
              <Skeleton className="h-4 w-36 rounded-md" />
              <Skeleton className="h-4 w-28 rounded-md" />
              <Skeleton className="h-6 w-24 rounded-full" />
              <Skeleton className="h-8 w-8 rounded-full" />
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-40 rounded-lg" />
        <Skeleton className="h-9 w-52 rounded-full" />
      </div>
    </div>
  );
}
