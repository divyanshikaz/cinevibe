'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { MovieGrid } from '@/components/MovieRow';
import { GridSkeleton, ErrorBox, Empty } from '@/components/Feedback';
import { GENRES, LANGUAGES } from '@/lib/constants';

const SORTS = [
  ['popularity.desc', 'Popularity'],
  ['vote_average.desc', 'User rating'],
  ['primary_release_date.desc', 'Newest'],
];
const RATINGS = [6, 7, 8];

export default function DiscoverClient() {
  const router = useRouter();
  const sp = useSearchParams();
  const key = sp.toString();

  const q = sp.get('q') || '';
  const genre = sp.get('genre') || '';
  const year = sp.get('year') || '';
  const language = sp.get('language') || '';
  const rating = sp.get('rating') || '';
  const sort = sp.get('sort') || 'popularity.desc';

  const [text, setText] = useState(q);
  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => setText(q), [q]);

  const setParam = (k, v) => {
    const n = new URLSearchParams(sp.toString());
    if (v) n.set(k, v);
    else n.delete(k);
    router.replace(`/discover?${n.toString()}`, { scroll: false });
  };

  const fetchPage = useCallback(
    async (p, signal) => {
      const r = await fetch(`/api/discover?${key}&page=${p}`, { signal });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Failed to load movies');
      return j;
    },
    [key]
  );

  useEffect(() => {
    const ctl = new AbortController();
    setLoading(true);
    setError('');
    fetchPage(1, ctl.signal)
      .then((j) => {
        setMovies(j.results);
        setPage(1);
        setTotalPages(j.totalPages);
        setLoading(false);
      })
      .catch((e) => {
        if (e.name === 'AbortError') return;
        setError(e.message);
        setLoading(false);
      });
    return () => ctl.abort();
  }, [fetchPage]);

  const loadMore = async () => {
    setMore(true);
    try {
      const j = await fetchPage(page + 1);
      setMovies((prev) => {
        const seen = new Set(prev.map((m) => m.id));
        return [...prev, ...j.results.filter((m) => !seen.has(m.id))];
      });
      setPage(page + 1);
      setTotalPages(j.totalPages);
    } catch (e) {
      setError(e.message);
    } finally {
      setMore(false);
    }
  };

  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: 60 }, (_, i) => thisYear - i);
  const hasFilters = genre || year || language || rating || q;

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Discover</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setParam('q', text.trim());
        }}
        className="mt-4 flex gap-2"
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Search by title"
          className="input max-w-md"
        />
        <button className="btn">Search</button>
        {hasFilters ? (
          <button type="button" className="btn" onClick={() => router.replace('/discover')}>
            Clear
          </button>
        ) : null}
      </form>

      <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {GENRES.map((g) => (
          <button
            key={g.id}
            onClick={() => setParam('genre', String(g.id) === genre ? '' : String(g.id))}
            className={`chip ${String(g.id) === genre ? 'chip-on' : ''}`}
          >
            {g.name}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 md:max-w-3xl">
        <select value={year} onChange={(e) => setParam('year', e.target.value)} className="input" aria-label="Year">
          <option value="">Any year</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
        <select
          value={language}
          onChange={(e) => setParam('language', e.target.value)}
          className="input"
          aria-label="Language"
        >
          <option value="">Any language</option>
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>
              {l.name}
            </option>
          ))}
        </select>
        <select value={rating} onChange={(e) => setParam('rating', e.target.value)} className="input" aria-label="Rating">
          <option value="">Any rating</option>
          {RATINGS.map((r) => (
            <option key={r} value={r}>
              {r}+ rating
            </option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setParam('sort', e.target.value)} className="input" aria-label="Sort">
          {SORTS.map(([v, l]) => (
            <option key={v} value={v}>
              Sort: {l}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-8">
        {error && !movies.length ? (
          <ErrorBox message={error} onRetry={() => router.refresh()} />
        ) : loading ? (
          <GridSkeleton />
        ) : movies.length ? (
          <>
            <MovieGrid movies={movies} />
            {error ? <p className="mt-4 text-sm text-muted">{error}</p> : null}
            {page < totalPages ? (
              <div className="mt-8 text-center">
                <button onClick={loadMore} disabled={more} className="btn">
                  {more ? 'Loading…' : 'Load more'}
                </button>
              </div>
            ) : null}
          </>
        ) : (
          <Empty>No movies match those filters. Try loosening them.</Empty>
        )}
      </div>
    </div>
  );
}
