import { Skeleton } from "@/components/ui/skeleton";

export default function PublicProjectsLoading() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 md:py-12 lg:px-8">
      {/* Header & Summary Strip Skeleton */}
      <div className="space-y-5">
        <div className="max-w-2xl space-y-2">
          <Skeleton className="h-9 w-56 rounded-xl" />
          <Skeleton className="h-5 w-full max-w-lg rounded-lg" />
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="space-y-2 border-t border-dashed border-border pt-3">
              <Skeleton className="h-8 w-20 rounded-lg" />
              <Skeleton className="h-3.5 w-28 rounded-lg" />
            </div>
          ))}
        </div>
      </div>

      {/* Compact Sticky Filter Bar Skeleton */}
      <Skeleton className="h-28 w-full rounded-2xl" />

      {/* 12 Project Card Skeletons (Initial Batch) */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 12 }).map((_, index) => (
          <div key={index} className="rounded-3xl bg-muted p-2.5">
            <Skeleton className="aspect-[16/10] w-full rounded-2xl bg-card" />
            <div className="mt-2.5 space-y-3 rounded-2xl bg-card p-4">
              <Skeleton className="h-3 w-2/3 rounded-lg" />
              <Skeleton className="h-5 w-full rounded-lg" />
              <Skeleton className="h-4 w-4/5 rounded-lg" />
              <Skeleton className="h-8 w-full rounded-xl" />
              <div className="flex items-center justify-between border-t border-border/70 pt-3">
                <Skeleton className="h-6 w-24 rounded-lg" />
                <Skeleton className="h-8 w-8 rounded-full" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
