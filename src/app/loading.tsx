import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-2xl flex-col items-center space-y-4">
        <Skeleton className="h-12 w-full rounded-2xl" />
        <Skeleton className="h-10 w-80 rounded-full" />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Skeleton className="h-80 w-full rounded-3xl lg:col-span-5" />
        <Skeleton className="h-80 w-full rounded-3xl lg:col-span-7" />
      </div>
    </div>
  );
}
