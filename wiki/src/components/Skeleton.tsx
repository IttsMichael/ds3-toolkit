export function ArticleSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading article">
      <div class="skeleton skeleton-title" />
      <div class="skeleton skeleton-line" />
      <div class="skeleton skeleton-line short" />
      <div style={{ height: '24px' }} />
      <div class="skeleton skeleton-row" />
      <div class="skeleton skeleton-row" />
      <div class="skeleton skeleton-row" />
      <div class="skeleton skeleton-row" />
    </div>
  );
}

export function TableSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading category data">
      <div class="skeleton skeleton-title" style={{ width: '32%' }} />
      <div class="skeleton skeleton-line short" />
      <div style={{ height: '16px' }} />
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} class="skeleton skeleton-row" />
      ))}
    </div>
  );
}
