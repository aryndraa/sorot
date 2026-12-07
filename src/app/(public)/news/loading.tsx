import { Skeleton } from "@/components/ui/skeleton";

export default function PublicNewsLoading() {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 md:py-12 lg:px-8">
      {/* Page Header Skeleton */}
      <div className="space-y-4">
        <div className="max-w-2xl space-y-2">
          <Skeleton className="h-9 w-72 rounded-xl" />
          <Skeleton className="h-5 w-full max-w-xl rounded-lg" />
        </div>
        <Skeleton className="h-12 w-full rounded-2xl" />
      </div>

      {/* Featured News Skeleton */}
      <div className="rounded-3xl bg-muted p-4">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Skeleton className="aspect-[16/10] w-full rounded-2xl bg-card lg:col-span-7 lg:min-h-[320px]" />
          <div className="space-y-4 rounded-2xl bg-card p-6 lg:col-span-5">
            <Skeleton className="h-6 w-36 rounded-full" />
            <Skeleton className="h-8 w-full rounded-lg" />
            <Skeleton className="h-8 w-4/5 rounded-lg" />
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-9 w-44 rounded-full" />
          </div>
        </div>
      </div>

      {/* Filter Bar Skeleton */}
      <Skeleton className="h-28 w-full rounded-2xl" />

      {/* Grid Skeleton */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="rounded-3xl bg-muted p-2.5">
            <Skeleton className="aspect-[16/10] w-full rounded-2xl bg-card" />
            <div className="mt-2.5 space-y-3 rounded-2xl bg-card p-4">
              <Skeleton className="h-4 w-1/2 rounded-lg" />
              <Skeleton className="h-5 w-full rounded-lg" />
              <Skeleton className="h-12 w-full rounded-lg" />
              <Skeleton className="h-8 w-full rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
