import { NextResponse } from 'next/server';
import { getContext, forYou, hiddenGems } from '@/lib/recommend';

export const dynamic = 'force-dynamic';

// Surprise Me: a random pick from the user's personalised pool plus hidden gems.
export async function GET(req) {
  try {
    const ctx = await getContext(req);
    const [a, b] = await Promise.all([forYou(ctx), hiddenGems(ctx).catch(() => [])]);
    const pool = [...a, ...b];
    if (!pool.length) return NextResponse.json({ error: 'No movies found' }, { status: 404 });
    const movie = pool[Math.floor(Math.random() * pool.length)];
    return NextResponse.json({ movie });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
