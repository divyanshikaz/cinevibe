import { notFound } from 'next/navigation';
import Link from 'next/link';
import { tmdb, normalize } from '@/lib/tmdb';
import { IMG, LANGUAGES } from '@/lib/constants';
import MovieActions from '@/components/MovieActions';
import MovieRow from '@/components/MovieRow';

export const revalidate = 3600;

async function getMovie(id) {
  try {
    return await tmdb(`/movie/${id}`, { append_to_response: 'credits,videos,similar' });
  } catch (e) {
    if (String(e.message).includes('404')) return null;
    throw e;
  }
}

export async function generateMetadata({ params }) {
  const m = await getMovie(params.id).catch(() => null);
  return { title: m ? `${m.title} — CINEVIBE` : 'CINEVIBE' };
}

const runtime = (min) => (min ? `${Math.floor(min / 60)}h ${min % 60}m` : null);

export default async function MoviePage({ params }) {
  const m = await getMovie(params.id);
  if (!m) notFound();

  const movie = normalize(m);
  const director = m.credits?.crew?.find((c) => c.job === 'Director');
  const cast = (m.credits?.cast || []).slice(0, 8);
  const video =
    m.videos?.results?.find((v) => v.site === 'YouTube' && v.type === 'Trailer') ||
    m.videos?.results?.find((v) => v.site === 'YouTube' && v.type === 'Teaser');
  const similar = (m.similar?.results || []).filter((x) => x.poster_path).slice(0, 14).map(normalize);
  const language =
    m.spoken_languages?.[0]?.english_name ||
    LANGUAGES.find((l) => l.code === m.original_language)?.name ||
    m.original_language?.toUpperCase();
  const backdrop = IMG(m.backdrop_path, 'w1280');

  const facts = [
    movie.year,
    runtime(m.runtime),
    language,
    movie.rating ? `★ ${movie.rating}` : null,
  ].filter(Boolean);

  return (
    <article className="-mt-6">
      <div className="relative -mx-4 h-56 overflow-hidden sm:-mx-6 sm:h-80">
        {backdrop ? (
          <img src={backdrop} alt="" className="h-full w-full object-cover opacity-40" />
        ) : (
          <div className="h-full w-full bg-panel" />
        )}
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ink to-transparent" />
      </div>

      <div className="-mt-24 flex flex-col gap-6 sm:-mt-32 sm:flex-row">
        <div className="w-40 shrink-0 sm:w-56">
          {movie.poster ? (
            <img src={IMG(movie.poster)} alt={movie.title} className="w-full rounded-md border border-line" />
          ) : (
            <div className="flex aspect-[2/3] items-center justify-center rounded-md border border-line bg-panel p-4 text-center text-sm text-muted">
              {movie.title}
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 sm:pt-28">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{movie.title}</h1>
          {m.tagline ? <p className="mt-1 text-muted">{m.tagline}</p> : null}
          <p className="mt-3 text-sm text-soft">{facts.join('  ·  ')}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(m.genres || []).map((g) => (
              <Link key={g.id} href={`/discover?genre=${g.id}`} className="chip">
                {g.name}
              </Link>
            ))}
          </div>
          <p className="mt-5 max-w-2xl leading-relaxed text-soft">
            {movie.overview || 'No description available.'}
          </p>
          {director ? (
            <p className="mt-4 text-sm">
              <span className="text-muted">Director </span>
              {director.name}
            </p>
          ) : null}
          <div className="mt-6">
            <MovieActions movie={movie} />
          </div>
        </div>
      </div>

      {cast.length ? (
        <section className="mt-12">
          <h2 className="section-title mb-3">Cast</h2>
          <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            {cast.map((c) => (
              <div key={c.id} className="w-24 shrink-0">
                {c.profile_path ? (
                  <img
                    src={IMG(c.profile_path, 'w185')}
                    alt={c.name}
                    loading="lazy"
                    className="aspect-[2/3] w-full rounded-md border border-line object-cover"
                  />
                ) : (
                  <div className="aspect-[2/3] w-full rounded-md border border-line bg-panel" />
                )}
                <p className="mt-1.5 truncate text-sm">{c.name}</p>
                <p className="truncate text-xs text-muted">{c.character}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {video ? (
        <section className="mt-12">
          <h2 className="section-title mb-3">Trailer</h2>
          <div className="aspect-video max-w-3xl overflow-hidden rounded-md border border-line bg-panel">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${video.key}`}
              title={`${movie.title} trailer`}
              loading="lazy"
              allow="accelerometer; encrypted-media; picture-in-picture"
              allowFullScreen
              className="h-full w-full"
            />
          </div>
        </section>
      ) : null}

      <MovieRow title="Similar movies" movies={similar} />
    </article>
  );
}
