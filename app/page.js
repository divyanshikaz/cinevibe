import Link from 'next/link';
import { IMG } from '@/lib/constants';
import { list } from '@/lib/tmdb';
import MovieRow from '@/components/MovieRow';
import Personalized from '@/components/Personalized';
import { ErrorBox } from '@/components/Feedback';

export const revalidate = 1800;

export default async function Home() {
  const [trending, popular, recent, gems, top] = await Promise.all([
    list('/trending/movie/week'),
    list('/movie/popular'),
    list('/movie/now_playing'),
    list('/discover/movie', {
      sort_by: 'vote_average.desc',
      'vote_average.gte': 7.3,
      'vote_count.gte': 150,
      'vote_count.lte': 3000,
      include_adult: false,
    }),
    list('/movie/top_rated'),
  ]);

  const unavailable = !trending.length && !popular.length && !recent.length;

  // Movie of the Day: same pick for everyone, changes every 24 hours.
  const day = Math.floor(Date.now() / 86400000);
  const motd = top.length ? top[day % top.length] : null;
  const backdrop = motd ? IMG(motd.backdrop, 'w1280') : null;

  return (
    <div>
      <section className="py-8 sm:py-12">
        <h1 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-5xl">
          Find Your Next Favourite Movie.
        </h1>
        <p className="mt-3 max-w-xl text-muted">
          Recommendations shaped by your taste, your mood and the films you have already watched.
        </p>
        <div className="mt-5 flex gap-2">
          <Link href="/discover" className="btn btn-primary">
            Discover movies
          </Link>
          <Link href="/profile" className="btn">
            Set your preferences
          </Link>
        </div>
      </section>

      {unavailable ? (
        <ErrorBox message="Movies could not be loaded from TMDB. Check that TMDB_READ_TOKEN or TMDB_API_KEY is set." />
      ) : null}

      <Personalized />

      {motd ? (
        <section className="mt-10">
          <h2 className="section-title mb-3">Movie of the day</h2>
          <Link
            href={`/movie/${motd.id}`}
            className="group relative block overflow-hidden rounded-md border border-line bg-panel"
          >
            {backdrop ? (
              <img
                src={backdrop}
                alt=""
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover opacity-30 transition-opacity duration-200 group-hover:opacity-40"
              />
            ) : null}
            <div className="relative flex gap-5 p-4 sm:p-6">
              {motd.poster ? (
                <img
                  src={IMG(motd.poster)}
                  alt={motd.title}
                  className="hidden w-28 rounded border border-line sm:block"
                />
              ) : null}
              <div className="max-w-2xl">
                <p className="text-xs uppercase tracking-widest text-muted">
                  {motd.year}
                  {motd.rating ? ` · ★ ${motd.rating}` : ''}
                </p>
                <h3 className="mt-1 text-2xl font-semibold">{motd.title}</h3>
                <p className="mt-2 line-clamp-4 text-sm text-soft">{motd.overview}</p>
              </div>
            </div>
          </Link>
        </section>
      ) : null}

      <MovieRow title="Trending this week" movies={trending} />
      <MovieRow title="Popular" movies={popular} />
      <MovieRow title="Recently released" subtitle="Now playing in theatres" movies={recent} />
      <MovieRow title="Hidden gems" subtitle="Highly rated, under the radar" movies={gems} />
    </div>
  );
}
