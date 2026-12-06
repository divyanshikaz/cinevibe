import { NextResponse } from 'next/server';
import { getContext, forYou, becauseYouWatched, hiddenGems } from '@/lib/recommend';
import { MOODS } from '@/lib/constants';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  const type = sp.get('type') || 'for-you';
  const mood = sp.get('mood');
  try {
    const ctx = await getContext(req);
    if (type === 'because') {
      return NextResponse.json({ rows: await becauseYouWatched(ctx) });
    }
    if (type === 'hidden') {
      return NextResponse.json({ results: await hiddenGems(ctx) });
    }
    const results = await forYou(ctx, { mood: MOODS[mood] ? mood : null });
    return NextResponse.json({ results, personalized: Boolean(ctx) });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
