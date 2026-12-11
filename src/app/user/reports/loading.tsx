import { Skeleton } from "@/components/ui/skeleton";

export default function UserReportsLoading() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-28 w-full rounded-2xl bg-card" />
      <Skeleton className="h-20 w-full rounded-2xl bg-card" />
      <div className="space-y-3 rounded-2xl border border-border bg-card p-5">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-16 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}
