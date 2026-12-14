import { Skeleton } from "@/components/ui/skeleton";

export default function AdminAgencyDetailLoading() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-12 w-80 rounded-xl" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Skeleton className="h-56 rounded-2xl lg:col-span-7" />
        <Skeleton className="h-56 rounded-2xl lg:col-span-5" />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Skeleton className="h-64 rounded-2xl lg:col-span-5" />
        <Skeleton className="h-64 rounded-2xl lg:col-span-7" />
      </div>
    </div>
  );
}
