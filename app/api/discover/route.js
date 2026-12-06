import { NextResponse } from 'next/server';
import { tmdb, normalize } from '@/lib/tmdb';

export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  const q = sp.get('q') || '';
  const genre = sp.get('genre') || '';
  const year = sp.get('year') || '';
  const language = sp.get('language') || '';
  const rating = sp.get('rating') || '';
  const sort = sp.get('sort') || 'popularity.desc';
  const page = sp.get('page') || '1';

  try {
    let results;
    let data;
    if (q) {
      // TMDB search has no filters, so filter and sort the page ourselves.
      data = await tmdb('/search/movie', { query: q, page, include_adult: false, primary_release_year: year }, 600);
      results = data.results;
      if (genre) results = results.filter((m) => (m.genre_ids || []).includes(Number(genre)));
      if (language) results = results.filter((m) => m.original_language === language);
      if (rating) results = results.filter((m) => m.vote_average >= Number(rating));
      if (sort === 'popularity.desc') results = [...results].sort((a, b) => b.popularity - a.popularity);
      if (sort === 'vote_average.desc') results = [...results].sort((a, b) => b.vote_average - a.vote_average);
      if (sort === 'primary_release_date.desc')
        results = [...results].sort((a, b) => (b.release_date || '').localeCompare(a.release_date || ''));
    } else {
      const byRating = sort.startsWith('vote_average');
      data = await tmdb(
        '/discover/movie',
        {
          page,
          sort_by: sort,
          with_genres: genre,
          primary_release_year: year,
          with_original_language: language,
          'vote_average.gte': rating,
          'vote_count.gte': byRating ? 300 : 20,
          'primary_release_date.lte': sort.startsWith('primary_release_date')
            ? new Date().toISOString().slice(0, 10)
            : undefined,
          include_adult: false,
        },
        600
      );
      results = data.results;
    }
    return NextResponse.json({
      results: results.map(normalize),
      page: data.page,
      totalPages: Math.min(data.total_pages || 1, 500),
    });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
