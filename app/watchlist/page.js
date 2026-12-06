'use client';

import Link from 'next/link';
import { useAuth } from '@/components/AuthProvider';
import { useLibrary } from '@/lib/useLibrary';
import { MovieGrid } from '@/components/MovieRow';
import { GridSkeleton, ErrorBox, Empty } from '@/components/Feedback';
import { fromEntry } from '@/lib/constants';

export default function WatchlistPage() {
  const { user, loading: authLoading } = useAuth();
  const { entries, loading, error, save, reload } = useLibrary();

  const items = entries.filter((e) => e.watchlist);

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Watchlist</h1>
      <p className="mt-1 text-sm text-muted">Movies you want to watch next.</p>

      <div className="mt-6">
        {authLoading || loading ? (
          <GridSkeleton count={6} />
        ) : !user ? (
          <Empty>
            <Link href="/login?next=/watchlist" className="text-white underline underline-offset-4">
              Sign in
            </Link>{' '}
            to keep a watchlist.
          </Empty>
        ) : error ? (
          <ErrorBox message={error} onRetry={reload} />
        ) : items.length ? (
          <MovieGrid
            movies={items.map(fromEntry)}
            renderFooter={(m) => (
              <div className="mt-2 flex gap-2">
                <button
                  className="btn flex-1 px-2 py-1 text-xs"
                  onClick={() => save(m, { watched: true, watchlist: false, watched_at: new Date().toISOString() })}
                >
                  Watched
                </button>
                <button className="btn px-2 py-1 text-xs" onClick={() => save(m, { watchlist: false })}>
                  Remove
                </button>
              </div>
            )}
          />
        ) : (
          <Empty>
            Your watchlist is empty.{' '}
            <Link href="/discover" className="text-white underline underline-offset-4">
              Find something to add
            </Link>
            .
          </Empty>
        )}
      </div>
    </div>
  );
}
