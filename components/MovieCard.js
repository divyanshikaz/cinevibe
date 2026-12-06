import Link from 'next/link';
import { IMG } from '@/lib/constants';

export default function MovieCard({ movie, children }) {
  const src = IMG(movie.poster);
  return (
    <div className="group">
      <Link href={`/movie/${movie.id}`} className="block">
        <div className="relative aspect-[2/3] overflow-hidden rounded-md border border-line bg-panel transition duration-200 group-hover:-translate-y-0.5 group-hover:border-muted">
          {src ? (
            <img
              src={src}
              alt={movie.title}
              loading="lazy"
              className="h-full w-full object-cover transition-opacity duration-200 group-hover:opacity-80"
            />
          ) : (
            <div className="flex h-full items-center justify-center p-3 text-center text-sm text-muted">
              {movie.title}
            </div>
          )}
        </div>
        <div className="mt-2">
          <p className="truncate text-sm text-white">{movie.title}</p>
          <p className="flex justify-between text-xs text-muted">
            <span>{movie.year || '—'}</span>
            {movie.rating ? <span>★ {movie.rating}</span> : null}
          </p>
        </div>
      </Link>
      {children}
    </div>
  );
}
