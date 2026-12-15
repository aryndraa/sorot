import { Skeleton } from "@/components/ui/skeleton";

export default function AdminNewsLoading() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-12 w-72 rounded-xl" />
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-36 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
