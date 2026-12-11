import { Skeleton } from "@/components/ui/skeleton";

export default function CreateUserReportLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-4 w-40 rounded-lg" />
        <Skeleton className="h-8 w-52 rounded-xl" />
      </div>
      <Skeleton className="h-24 w-full rounded-2xl bg-card" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Skeleton className="h-[460px] w-full rounded-2xl bg-card lg:col-span-7" />
        <Skeleton className="h-80 w-full rounded-2xl bg-card lg:col-span-5" />
      </div>
    </div>
  );
}
