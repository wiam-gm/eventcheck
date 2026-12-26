export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-xl bg-cream-dark/70 ${className}`} />;
}

export function EventCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-[var(--radius-card)] border border-border-warm bg-surface shadow-[var(--shadow-card)]">
      <Skeleton className="h-48 w-full rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-6 w-4/5" />
        <Skeleton className="h-4 w-2/3" />
        <div className="flex items-center justify-between pt-3">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-9 w-28 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="rounded-[var(--radius-card)] border border-border-warm bg-surface p-5 shadow-[var(--shadow-card)]">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="mt-3 h-8 w-20" />
      <Skeleton className="mt-2 h-3 w-36" />
    </div>
  );
}
