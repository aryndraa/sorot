import { Skeleton } from "@/components/ui/skeleton";

export default function AdminOversightLoading() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <Skeleton className="h-8 w-72 rounded-xl" />
          <Skeleton className="h-4 w-96 max-w-full rounded-lg" />
        </div>
        <Skeleton className="h-10 w-80 max-w-full rounded-full" />
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
        {Array.from({ length: 7 }).map((_, idx) => (
          <Skeleton key={idx} className="h-[70px] rounded-xl" />
        ))}
      </div>

      <Skeleton className="h-14 w-full rounded-2xl" />

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="border-b border-border bg-secondary/60 px-4 py-3">
          <Skeleton className="h-4 w-full rounded-md" />
        </div>
        <div className="divide-y divide-border">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="flex items-center justify-between gap-4 px-4 py-4">
              <Skeleton className="h-4 w-10 rounded-md" />
              <Skeleton className="h-4 w-24 rounded-md" />
              <Skeleton className="h-4 w-56 flex-1 rounded-md" />
              <Skeleton className="h-4 w-28 rounded-md" />
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="h-8 w-8 rounded-full" />
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-44 rounded-lg" />
        <Skeleton className="h-9 w-56 rounded-full" />
      </div>
    </div>
  );
}
