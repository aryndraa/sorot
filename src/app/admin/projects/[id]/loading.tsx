import { Skeleton } from "@/components/ui/skeleton";

export default function AdminProjectDetailLoading() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-14 w-96 max-w-full rounded-xl" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Skeleton className="h-72 rounded-2xl lg:col-span-7" />
        <Skeleton className="h-72 rounded-2xl lg:col-span-5" />
      </div>
    </div>
  );
}
