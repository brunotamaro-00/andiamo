import { Skeleton } from "@/components/ui/Skeleton";
import { HeaderSkeleton } from "@/components/ui/HeaderSkeleton";

export default function Loading() {
  return (
    <div className="min-h-full bg-canvas">
      <HeaderSkeleton />
      <main className="px-4 py-5 max-w-lg lg:max-w-4xl mx-auto lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-5 pb-tabbar">
        {/* Stats line — mirrors page.tsx */}
        <Skeleton className="mb-4 h-6 w-60 lg:col-start-2" />
        {/* Stop rows */}
        <div className="space-y-3 lg:col-start-1 lg:row-start-1 lg:row-span-2">
          {/* Visited stops are one line, the rest are taller */}
          {Array.from({ length: 10 }).map((_, i) => (
            <Skeleton key={i} className={`${i < 5 ? "h-[46px]" : "h-[72px]"} rounded-xl`} />
          ))}
        </div>
      </main>
    </div>
  );
}
