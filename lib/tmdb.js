// Server-only TMDB helper. The API key never reaches the browser.

const BASE = 'https://api.themoviedb.org/3';

export async function tmdb(path, params = {}, revalidate = 3600) {
  const url = new URL(BASE + path);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
  }
  const headers = { accept: 'application/json' };
  if (process.env.TMDB_READ_TOKEN) {
    headers.Authorization = `Bearer ${process.env.TMDB_READ_TOKEN}`;
  } else if (process.env.TMDB_API_KEY) {
    url.searchParams.set('api_key', process.env.TMDB_API_KEY);
  } else {
    throw new Error('TMDB credentials are missing. Set TMDB_READ_TOKEN or TMDB_API_KEY.');
  }
  const res = await fetch(url, { headers, next: { revalidate } });
  if (!res.ok) throw new Error(`TMDB ${res.status}`);
  return res.json();
}

export function normalize(m) {
  return {
    id: m.id,
    title: m.title || m.name,
    year: (m.release_date || '').slice(0, 4) || null,
    rating: m.vote_average ? Math.round(m.vote_average * 10) / 10 : null,
    poster: m.poster_path || null,
    backdrop: m.backdrop_path || null,
    overview: m.overview || '',
    genre_ids: m.genre_ids || (m.genres || []).map((g) => g.id),
    votes: m.vote_count || 0,
  };
}

export async function list(path, params, revalidate) {
  try {
    const d = await tmdb(path, params, revalidate);
    return d.results.map(normalize);
  } catch {
    return [];
  }
}
