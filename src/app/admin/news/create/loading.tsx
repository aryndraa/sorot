import { Skeleton } from "@/components/ui/skeleton";

export default function AdminNewsCreateLoading() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-12 w-72 rounded-xl" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Skeleton className="h-[520px] rounded-2xl lg:col-span-8" />
        <Skeleton className="h-[520px] rounded-2xl lg:col-span-4" />
      </div>
    </div>
  );
}
