import MovieCard from '@/components/MovieCard';

export function MovieGrid({ movies, renderFooter }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {movies.map((m) => (
        <MovieCard key={m.id} movie={m}>
          {renderFooter ? renderFooter(m) : null}
        </MovieCard>
      ))}
    </div>
  );
}

export default function MovieRow({ title, subtitle, movies }) {
  if (!movies || !movies.length) return null;
  return (
    <section className="mt-10">
      <div className="mb-3">
        <h2 className="section-title">{title}</h2>
        {subtitle ? <p className="text-sm text-muted">{subtitle}</p> : null}
      </div>
      <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6">
        {movies.map((m) => (
          <div key={m.id} className="w-36 shrink-0 snap-start sm:w-40 md:w-44">
            <MovieCard movie={m} />
          </div>
        ))}
      </div>
    </section>
  );
}
