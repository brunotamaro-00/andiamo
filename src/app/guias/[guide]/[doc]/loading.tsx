import { Skeleton } from "@/components/ui/Skeleton";
import { HeaderSkeleton } from "@/components/ui/HeaderSkeleton";

export default function Loading() {
  return (
    <div className="min-h-full bg-canvas">
      <HeaderSkeleton />
      <main className="px-4 py-5 max-w-lg lg:max-w-2xl mx-auto pb-tabbar space-y-3">
        {/* Doc title */}
        <Skeleton className="h-10 w-2/3" />
        {/* Markdown article */}
        <Skeleton className="h-64 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </main>
    </div>
  );
}
