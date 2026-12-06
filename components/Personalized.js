'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import MovieRow from '@/components/MovieRow';
import { RowSkeleton, ErrorBox } from '@/components/Feedback';
import { MOODS } from '@/lib/constants';
import Link from 'next/link';

export default function Personalized() {
  const { session, user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [mood, setMood] = useState(null);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [surprising, setSurprising] = useState(false);

  const headers = useCallback(
    () => (session ? { Authorization: `Bearer ${session.access_token}` } : {}),
    [session]
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const out = [];
      if (mood) {
        const r = await fetch(`/api/recommendations?type=for-you&mood=${mood}`, { headers: headers() });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || 'Failed to load recommendations');
        out.push({
          key: 'mood',
          title: `For a ${MOODS[mood].label.toLowerCase()} mood`,
          subtitle: user ? 'Matched to your mood and your taste' : 'Sign in to tune these to your taste',
          movies: j.results,
        });
      } else if (user) {
        const [a, b] = await Promise.all([
          fetch('/api/recommendations?type=for-you', { headers: headers() }).then((r) => r.json().then((j) => [r, j])),
          fetch('/api/recommendations?type=because', { headers: headers() }).then((r) => r.json().then((j) => [r, j])),
        ]);
        if (!a[0].ok) throw new Error(a[1].error || 'Failed to load recommendations');
        out.push({
          key: 'foryou',
          title: 'Picked for you',
          subtitle: 'Based on your genres, languages, ratings and favourites',
          movies: a[1].results,
        });
        for (const row of b[1].rows || []) {
          out.push({ key: `b-${row.basedOn}`, title: `Because you watched ${row.basedOn}`, movies: row.movies });
        }
      }
      setRows(out);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [mood, user, headers]);

  useEffect(() => {
    if (!authLoading) load();
  }, [authLoading, load]);

  const surprise = async () => {
    setSurprising(true);
    setError('');
    try {
      const r = await fetch('/api/surprise', { headers: headers() });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Could not pick a movie');
      router.push(`/movie/${j.movie.id}`);
    } catch (e) {
      setError(e.message);
      setSurprising(false);
    }
  };

  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="section-title">How are you feeling?</h2>
          <p className="text-sm text-muted">Pick a mood and we will find something to match.</p>
        </div>
        <button onClick={surprise} disabled={surprising} className="btn">
          {surprising ? 'Picking…' : 'Surprise me'}
        </button>
      </div>

      <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {Object.entries(MOODS).map(([key, m]) => (
          <button
            key={key}
            onClick={() => setMood(mood === key ? null : key)}
            className={`chip ${mood === key ? 'chip-on' : ''}`}
            aria-pressed={mood === key}
          >
            {m.label}
          </button>
        ))}
      </div>

      {!authLoading && !user && !mood ? (
        <p className="mt-6 rounded-md border border-line bg-panel p-4 text-sm text-soft">
          <Link href="/login" className="text-white underline underline-offset-4">
            Sign in
          </Link>{' '}
          to get recommendations built from your favourite genres, ratings and watch history. You can still
          pick a mood above.
        </p>
      ) : null}

      {error ? (
        <div className="mt-6">
          <ErrorBox message={error} onRetry={load} />
        </div>
      ) : loading || authLoading ? (
        user || mood ? <RowSkeleton /> : null
      ) : (
        rows.map((r) => <MovieRow key={r.key} title={r.title} subtitle={r.subtitle} movies={r.movies} />)
      )}
    </section>
  );
}
