import { HeaderSkeleton } from "@/components/ui/HeaderSkeleton";
import { Skeleton } from "@/components/ui/Skeleton";

/** /hoy is force-dynamic and resolves the current stop server-side before
 *  redirecting, so tapping the "Hoy" tab has a visible wait. Mirror the stop
 *  detail layout it redirects to, so the skeleton doesn't jump on arrival. */
export default function Loading() {
  return (
    <div className="min-h-full bg-canvas">
      <HeaderSkeleton />
      <main className="px-4 py-5 max-w-lg mx-auto space-y-4 pb-tabbar">
        {/* City header card */}
        <Skeleton className="h-40 rounded-xl" />
        {/* Prev / next stop */}
        <div className="flex gap-2">
          <Skeleton className="h-11 flex-1 rounded-full" />
          <Skeleton className="h-11 flex-1 rounded-full" />
        </div>
        {/* Guide links */}
        <Skeleton className="h-32 rounded-xl" />
        {/* Notes */}
        <Skeleton className="h-40 rounded-xl" />
      </main>
    </div>
  );
}
