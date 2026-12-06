'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { useLibrary } from '@/lib/useLibrary';

export default function MovieActions({ movie }) {
  const { user, loading: authLoading } = useAuth();
  const { entries, save } = useLibrary();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [rating, setRating] = useState(false);

  const entry = entries.find((e) => e.movie_id === movie.id);

  const run = async (patch) => {
    setBusy(true);
    setErr('');
    try {
      await save(movie, patch);
    } catch (e) {
      setErr(e.message || 'Could not save.');
    } finally {
      setBusy(false);
    }
  };

  if (authLoading) return <div className="h-10" />;

  if (!user) {
    return (
      <Link href={`/login?next=/movie/${movie.id}`} className="btn btn-primary w-fit">
        Sign in to save, watch and rate
      </Link>
    );
  }

  const now = () => new Date().toISOString();

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button
          disabled={busy}
          onClick={() => run({ watchlist: !entry?.watchlist })}
          className={`btn ${entry?.watchlist ? 'btn-on' : ''}`}
        >
          {entry?.watchlist ? 'In watchlist' : 'Add to watchlist'}
        </button>
        <button
          disabled={busy}
          onClick={() =>
            run(
              entry?.watched
                ? { watched: false, watched_at: null }
                : { watched: true, watchlist: false, watched_at: now() }
            )
          }
          className={`btn ${entry?.watched ? 'btn-on' : ''}`}
        >
          {entry?.watched ? 'Watched ✓' : 'Mark as watched'}
        </button>
        <button disabled={busy} onClick={() => setRating((v) => !v)} className={`btn ${entry?.rating ? 'btn-on' : ''}`}>
          {entry?.rating ? `Your rating: ${entry.rating}/10` : 'Rate movie'}
        </button>
        <button
          disabled={busy}
          onClick={() => run({ liked: !entry?.liked })}
          className={`btn ${entry?.liked ? 'btn-on' : ''}`}
          aria-pressed={Boolean(entry?.liked)}
        >
          {entry?.liked ? '♥ Favourite' : '♡ Favourite'}
        </button>
      </div>

      {rating ? (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              disabled={busy}
              onClick={async () => {
                await run(
                  entry?.watched
                    ? { rating: n }
                    : { rating: n, watched: true, watchlist: false, watched_at: now() }
                );
                setRating(false);
              }}
              className={`h-9 w-9 rounded-md border text-sm transition-colors ${
                entry?.rating === n
                  ? 'border-[#e8e6e1] bg-[#e8e6e1] text-black'
                  : 'border-line text-soft hover:border-muted hover:text-white'
              }`}
            >
              {n}
            </button>
          ))}
          <span className="ml-1 text-xs text-muted">Rating a movie also marks it as watched.</span>
        </div>
      ) : null}

      {err ? <p className="mt-2 text-sm text-soft">{err}</p> : null}
    </div>
  );
}
