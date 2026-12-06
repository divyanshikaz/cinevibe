import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <p className="text-5xl font-semibold tracking-tight">404</p>
      <p className="mt-2 text-muted">We could not find that page or movie.</p>
      <Link href="/discover" className="btn btn-primary mt-6">
        Back to Discover
      </Link>
    </div>
  );
}
