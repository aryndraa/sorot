import { Skeleton } from "@/components/ui/skeleton";

export default function UserProfileLoading() {
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <Skeleton className="h-8 w-44 rounded-xl" />
        <Skeleton className="h-28 w-full rounded-2xl bg-card" />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Skeleton className="h-72 w-full rounded-2xl bg-card lg:col-span-6" />
        <Skeleton className="h-72 w-full rounded-2xl bg-card lg:col-span-6" />
      </div>
    </div>
  );
}
