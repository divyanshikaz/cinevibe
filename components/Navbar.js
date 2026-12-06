'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/components/AuthProvider';

const LINKS = [
  ['/', 'Home'],
  ['/discover', 'Discover'],
  ['/watchlist', 'Watchlist'],
  ['/profile', 'Profile'],
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();
  const [q, setQ] = useState('');

  const submit = (e) => {
    e.preventDefault();
    const term = q.trim();
    if (term) router.push(`/discover?q=${encodeURIComponent(term)}`);
  };

  const active = (href) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/95 backdrop-blur">
      <div className="container-page flex flex-wrap items-center gap-x-6 gap-y-2 py-3">
        <Link href="/" className="text-lg font-semibold tracking-[0.22em]">
          CINE<span className="text-muted">VIBE</span>
        </Link>

        <nav className="no-scrollbar order-3 -mx-1 flex w-full gap-1 overflow-x-auto md:order-2 md:mx-0 md:w-auto">
          {LINKS.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                active(href) ? 'bg-raised text-white' : 'text-muted hover:text-white'
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>

        <form onSubmit={submit} className="order-2 ml-auto flex-1 md:order-3 md:max-w-xs">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search movies"
            aria-label="Search movies"
            className="input"
          />
        </form>

        <div className="order-2 md:order-4">
          {!loading &&
            (user ? (
              <Link href="/profile" className="btn" title={user.email}>
                Account
              </Link>
            ) : (
              <Link href="/login" className="btn btn-primary">
                Sign in
              </Link>
            ))}
        </div>
      </div>
    </header>
  );
}
