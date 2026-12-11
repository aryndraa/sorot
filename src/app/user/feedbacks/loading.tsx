import { Skeleton } from "@/components/ui/skeleton";

export default function UserFeedbacksLoading() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-28 w-full rounded-2xl bg-card" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <Skeleton key={idx} className="h-28 w-full rounded-2xl bg-card" />
        ))}
      </div>
      <Skeleton className="h-16 w-full rounded-2xl bg-card" />
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Skeleton key={idx} className="h-44 w-full rounded-2xl bg-card" />
        ))}
      </div>
    </div>
  );
}
