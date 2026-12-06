// Server-side recommendation engine. Runs inside API routes.
import { createClient } from '@supabase/supabase-js';
import { tmdb, normalize } from './tmdb';
import { MOODS } from './constants';

export async function getContext(req) {
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { global: { headers: { Authorization: `Bearer ${token}` } }, auth: { persistSession: false } }
  );
  const { data } = await sb.auth.getUser(token);
  const user = data?.user;
  if (!user) return null;
  const [p, e] = await Promise.all([
    sb.from('profiles').select('*').eq('id', user.id).maybeSingle(),
    sb.from('user_movies').select('*').eq('user_id', user.id),
  ]);
  return { user, profile: p.data || {}, entries: e.data || [] };
}

const watchedSet = (ctx) =>
  new Set((ctx?.entries || []).filter((e) => e.watched).map((e) => e.movie_id));

// Learn genre taste from favourites, ratings, likes and the watchlist.
function genreWeights(ctx) {
  const w = {};
  if (!ctx) return w;
  for (const g of ctx.profile.favourite_genres || []) w[g] = (w[g] || 0) + 2;
  for (const e of ctx.entries) {
    let s = 0;
    if (e.rating) s += (e.rating - 5.5) / 2; // 10 -> +2.25, 1 -> -2.25
    if (e.liked) s += 1;
    if (e.watchlist) s += 0.5;
    if (!s) continue;
    for (const g of e.genre_ids || []) w[g] = (w[g] || 0) + s;
  }
  return w;
}

const topGenres = (w, n = 3) =>
  Object.entries(w)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([k]) => Number(k));

export async function forYou(ctx, { mood } = {}) {
  const watched = watchedSet(ctx);
  const w = genreWeights(ctx);
  const moodGenres = mood && MOODS[mood] ? MOODS[mood].genres : null;
  const genres = (moodGenres || topGenres(w)).join('|');
  const langs = (ctx?.profile.languages || []).slice(0, 2);
  const people = (ctx?.profile.favourite_people || []).map((p) => p.id).join('|');
  const base = { sort_by: 'popularity.desc', 'vote_count.gte': 200, include_adult: false };

  const calls = [];
  for (const lang of langs.length ? langs : [null]) {
    for (const page of [1, 2]) {
      calls.push(
        tmdb('/discover/movie', { ...base, with_genres: genres, with_original_language: lang, page }, 1800)
          .then((d) => ({ d, fromPeople: false }))
          .catch(() => null)
      );
    }
  }
  if (people && !moodGenres) {
    calls.push(
      tmdb('/discover/movie', { ...base, with_people: people, sort_by: 'vote_average.desc' }, 1800)
        .then((d) => ({ d, fromPeople: true }))
        .catch(() => null)
    );
  }
  const batches = (await Promise.all(calls)).filter(Boolean);
  if (!batches.length) throw new Error('Could not reach TMDB');

  const seen = new Map();
  for (const { d, fromPeople } of batches) {
    for (const raw of d.results || []) {
      if (watched.has(raw.id) || !raw.poster_path) continue;
      const m = normalize(raw);
      let score = (m.rating || 0) / 2;
      for (const g of m.genre_ids) score += w[g] || 0;
      if (fromPeople) score += 3;
      const prev = seen.get(m.id);
      if (!prev || prev.score < score) seen.set(m.id, { m, score });
    }
  }
  return [...seen.values()].sort((a, b) => b.score - a.score).slice(0, 20).map((x) => x.m);
}

// "Because you watched X": TMDB's similar-movie recommendations for recent favourites.
export async function becauseYouWatched(ctx) {
  if (!ctx) return [];
  const watched = watchedSet(ctx);
  const seeds = ctx.entries
    .filter((e) => e.watched && (e.rating >= 7 || e.liked))
    .sort((a, b) => new Date(b.watched_at || b.updated_at) - new Date(a.watched_at || a.updated_at))
    .slice(0, 2);
  const rows = await Promise.all(
    seeds.map(async (s) => {
      try {
        const d = await tmdb(`/movie/${s.movie_id}/recommendations`, {}, 3600);
        const movies = d.results
          .filter((m) => !watched.has(m.id) && m.poster_path)
          .map(normalize)
          .slice(0, 18);
        return { basedOn: s.title, movies };
      } catch {
        return null;
      }
    })
  );
  return rows.filter((r) => r && r.movies.length);
}

export async function hiddenGems(ctx) {
  const watched = watchedSet(ctx);
  const genres = topGenres(genreWeights(ctx), 3).join('|');
  const d = await tmdb(
    '/discover/movie',
    {
      sort_by: 'vote_average.desc',
      'vote_average.gte': 7.3,
      'vote_count.gte': 150,
      'vote_count.lte': 3000,
      with_genres: genres,
      include_adult: false,
    },
    3600
  );
  return d.results.filter((m) => !watched.has(m.id) && m.poster_path).map(normalize);
}
