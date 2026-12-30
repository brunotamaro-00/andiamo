import { HeaderSkeleton } from "@/components/ui/HeaderSkeleton";
import { Skeleton } from "@/components/ui/Skeleton";

/** /hoy is force-dynamic and resolves the current stop server-side before
 *  redirecting, so tapping the "Hoy" tab has a visible wait. Mirror the stop
 *  detail layout it redirects to, so the skeleton doesn't jump on arrival. */
export default function Loading() {
  return (
    <div className="min-h-full bg-canvas">
      <HeaderSkeleton />
      <main className="px-4 py-5 max-w-lg lg:max-w-4xl mx-auto space-y-4 lg:space-y-0 lg:gap-y-4 lg:grid lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-5 pb-tabbar">
        <div className="space-y-4">
          {/* City header card */}
          <Skeleton className="h-40 rounded-xl" />
          {/* Prev / next nav */}
          <div className="flex gap-2">
            <Skeleton className="h-11 flex-1 rounded-full" />
            <Skeleton className="h-11 flex-1 rounded-full" />
          </div>
        </div>
        {/* Documents / notes */}
        <div className="space-y-4 lg:col-start-2 lg:row-start-1 lg:row-span-2">
          <Skeleton className="h-56 rounded-xl" />
          <Skeleton className="h-44 rounded-xl" />
        </div>
        {/* Guide */}
        <Skeleton className="h-56 rounded-xl" />
      </main>
    </div>
  );
}
