export function Spinner({ label = 'Loading' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-sm text-muted" role="status">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-line border-t-soft" />
      {label}
    </div>
  );
}

export function RowSkeleton({ title }) {
  return (
    <section className="mt-10">
      {title ? <h2 className="section-title mb-3">{title}</h2> : null}
      <div className="no-scrollbar flex gap-4 overflow-hidden">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="w-36 shrink-0 sm:w-40 md:w-44">
            <div className="aspect-[2/3] animate-pulse rounded-md bg-panel" />
            <div className="mt-2 h-3 w-3/4 animate-pulse rounded bg-panel" />
          </div>
        ))}
      </div>
    </section>
  );
}

export function GridSkeleton({ count = 12 }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i}>
          <div className="aspect-[2/3] animate-pulse rounded-md bg-panel" />
          <div className="mt-2 h-3 w-3/4 animate-pulse rounded bg-panel" />
        </div>
      ))}
    </div>
  );
}

export function ErrorBox({ message, onRetry }) {
  return (
    <div className="rounded-md border border-line bg-panel p-4 text-sm text-soft" role="alert">
      <p>{message || 'Something went wrong.'}</p>
      {onRetry ? (
        <button onClick={onRetry} className="btn mt-3">
          Try again
        </button>
      ) : null}
    </div>
  );
}

export function Empty({ children }) {
  return <p className="rounded-md border border-dashed border-line p-8 text-center text-sm text-muted">{children}</p>;
}
