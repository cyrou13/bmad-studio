import { cn } from "@/lib/utils";

interface SkeletonLoaderProps {
  className?: string;
  count?: number;
}

export function SkeletonLoader({ className, count = 1 }: SkeletonLoaderProps) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={cn(
            "skeleton rounded-md animate-fadeIn",
            className
          )}
          style={{ animationDelay: `${i * 50}ms` }}
        />
      ))}
    </>
  );
}

// Preset skeletons
export function MessageSkeleton() {
  return (
    <div className="space-y-2 p-4 animate-fadeIn">
      <SkeletonLoader className="h-4 w-24" />
      <SkeletonLoader className="h-3 w-full" />
      <SkeletonLoader className="h-3 w-3/4" />
    </div>
  );
}

export function AgentCardSkeleton() {
  return (
    <div className="p-4 border border-[var(--border-default)] rounded-lg space-y-3 animate-fadeIn">
      <div className="flex items-start gap-3">
        <SkeletonLoader className="w-12 h-12 rounded-lg" />
        <div className="flex-1 space-y-2">
          <SkeletonLoader className="h-5 w-32" />
          <SkeletonLoader className="h-3 w-full" />
        </div>
      </div>
      <SkeletonLoader className="h-9 w-full rounded-md" />
    </div>
  );
}
