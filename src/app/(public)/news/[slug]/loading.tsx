import { Skeleton } from "@/components/ui/skeleton";

export default function PublicNewsDetailLoading() {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 md:py-12 lg:px-8">
      <Skeleton className="h-5 w-64 rounded-lg" />
      <Skeleton className="h-12 w-full rounded-2xl" />

      <div className="mx-auto max-w-4xl space-y-6">
        <div className="space-y-3">
          <Skeleton className="h-6 w-48 rounded-full" />
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-10 w-3/4 rounded-xl" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>

        <Skeleton className="aspect-[16/9] w-full rounded-3xl" />
        <Skeleton className="h-72 w-full rounded-3xl" />
      </div>
    </div>
  );
}
