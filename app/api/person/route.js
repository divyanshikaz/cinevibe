import { NextResponse } from 'next/server';
import { tmdb } from '@/lib/tmdb';

// Actor / director search used by the preferences form.
export async function GET(req) {
  const q = new URL(req.url).searchParams.get('q') || '';
  if (q.trim().length < 2) return NextResponse.json({ results: [] });
  try {
    const d = await tmdb('/search/person', { query: q, include_adult: false }, 600);
    const results = d.results.slice(0, 8).map((p) => ({
      id: p.id,
      name: p.name,
      role: p.known_for_department,
    }));
    return NextResponse.json({ results });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
