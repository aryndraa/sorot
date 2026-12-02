import { Skeleton } from "@/components/ui/skeleton";

export default function PublicMapLoading() {
  return (
    <div className="relative h-[calc(100vh-4rem)] w-full overflow-hidden bg-muted">
      <div className="absolute top-4 left-4 z-10 w-[calc(100%-2rem)] max-w-[390px]">
        <Skeleton className="h-12 w-full rounded-2xl bg-card" />
      </div>
      <div className="flex h-full w-full items-center justify-center">
        <Skeleton className="h-6 w-52 rounded-full bg-card" />
      </div>
      <div className="absolute bottom-4 left-4 z-10">
        <Skeleton className="h-14 w-64 rounded-2xl bg-card" />
      </div>
    </div>
  );
}
