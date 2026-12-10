export const Skeleton = ({ className = '' }) => <div className={`skeleton ${className}`} aria-hidden="true" />;

export function PageSkeleton() {
  return (
    <div className="container-x py-28" role="status" aria-label="Loading">
      <Skeleton className="h-6 w-40" />
      <Skeleton className="mt-6 h-16 w-3/4 max-w-xl" />
      <Skeleton className="mt-4 h-5 w-2/3 max-w-lg" />
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => <Skeleton key={i} className="h-56" />)}
      </div>
    </div>
  );
}

export const CardsSkeleton = ({ count = 3, className = 'h-64' }) => (
  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading">
    {Array.from({ length: count }, (_, i) => <Skeleton key={i} className={className} />)}
  </div>
);
