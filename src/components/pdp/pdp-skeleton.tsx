import { Skeleton } from "@/components/ui/skeleton";

/** PDP loading skeleton (audit F-P03). Mirrors gallery + buy-box columns. */
export function PdpSkeleton() {
  return (
    <div className="mx-auto max-w-page px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Skeleton className="aspect-square rounded-2xl" />
        </div>
        <div className="space-y-4 lg:col-span-5">
          <Skeleton className="h-3 w-40" />
          <Skeleton className="h-8 w-4/5" />
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-11 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}
