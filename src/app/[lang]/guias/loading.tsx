import { Skeleton } from "@/components/ui/Skeleton";
import { HeaderSkeleton } from "@/components/ui/HeaderSkeleton";

export default function Loading() {
  return (
    <div className="min-h-full bg-canvas">
      <HeaderSkeleton />
      <main className="px-4 py-5 max-w-lg lg:max-w-4xl mx-auto pb-tabbar">
        {/* Country: title, grouped guide rows, doc chips */}
        <div className="grid gap-x-5 gap-y-6 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-28 rounded-xl" />
              <Skeleton className="h-11 rounded-full" />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
