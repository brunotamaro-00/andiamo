import { Skeleton } from "@/components/ui/Skeleton";
import { HeaderSkeleton } from "@/components/ui/HeaderSkeleton";

export default function Loading() {
  return (
    <div className="min-h-full bg-canvas">
      <HeaderSkeleton />
      <main className="px-4 py-5 max-w-lg lg:max-w-4xl mx-auto space-y-5 pb-tabbar">
        {/* Guide header card */}
        <Skeleton className="h-20 rounded-xl" />
        {/* Doc grid */}
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          <Skeleton className="h-20 rounded-xl" />
          <Skeleton className="h-20 rounded-xl" />
          <Skeleton className="h-20 rounded-xl" />
          <Skeleton className="h-20 rounded-xl" />
        </div>
        {/* Related list */}
        <Skeleton className="h-28 rounded-xl" />
      </main>
    </div>
  );
}
