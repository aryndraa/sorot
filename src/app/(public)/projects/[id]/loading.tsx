import { Skeleton } from "@/components/ui/skeleton";

export default function PublicProjectDetailLoading() {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 md:py-12 lg:px-8">
      <Skeleton className="h-4 w-64 rounded-lg" />
      <Skeleton className="h-56 w-full rounded-3xl" />
      <div className="flex gap-2 border-b border-border pb-3">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-9 w-24 rounded-full" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Skeleton className="h-72 w-full rounded-2xl lg:col-span-7" />
        <Skeleton className="h-48 w-full rounded-2xl lg:col-span-5" />
      </div>
    </div>
  );
}
