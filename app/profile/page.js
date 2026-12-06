'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/components/AuthProvider';
import { useLibrary } from '@/lib/useLibrary';
import { MovieGrid } from '@/components/MovieRow';
import { GridSkeleton, ErrorBox, Empty, Spinner } from '@/components/Feedback';
import { GENRES, LANGUAGES, fromEntry } from '@/lib/constants';

const TABS = [
  ['watched', 'Watch history'],
  ['watchlist', 'Watchlist'],
  ['favourites', 'Favourites'],
  ['ratings', 'Ratings'],
  ['preferences', 'Preferences'],
  ['account', 'Account'],
];

export default function ProfilePage() {
  const { user, loading: authLoading } = useAuth();
  const { entries, loading, error, save, reload } = useLibrary();
  const [tab, setTab] = useState('watched');

  if (authLoading) return <Spinner />;
  if (!user) {
    return (
      <Empty>
        <Link href="/login?next=/profile" className="text-white underline underline-offset-4">
          Sign in
        </Link>{' '}
        to see your profile.
      </Empty>
    );
  }

  const watched = entries.filter((e) => e.watched);
  const rated = entries.filter((e) => e.rating).sort((a, b) => b.rating - a.rating);

  const grid = (rows, emptyText) =>
    loading ? (
      <GridSkeleton count={6} />
    ) : error ? (
      <ErrorBox message={error} onRetry={reload} />
    ) : rows.length ? (
      <MovieGrid movies={rows.map(fromEntry)} />
    ) : (
      <Empty>{emptyText}</Empty>
    );

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>
      <p className="mt-1 text-sm text-muted">{user.email}</p>

      <div className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {TABS.map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)} className={`chip ${tab === id ? 'chip-on' : ''}`}>
            {label}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {tab === 'watched' && grid(watched, 'Nothing watched yet. Mark movies as watched and they will show up here.')}
        {tab === 'watchlist' && grid(entries.filter((e) => e.watchlist), 'Your watchlist is empty.')}
        {tab === 'favourites' && grid(entries.filter((e) => e.liked), 'No favourites yet. Tap the heart on a movie page.')}
        {tab === 'ratings' &&
          (loading ? (
            <GridSkeleton count={4} />
          ) : rated.length ? (
            <ul className="divide-y divide-line rounded-md border border-line">
              {rated.map((e) => (
                <li key={e.movie_id} className="flex items-center justify-between gap-3 p-3">
                  <Link href={`/movie/${e.movie_id}`} className="min-w-0 truncate hover:underline">
                    {e.title}
                    {e.release_year ? <span className="text-muted"> ({e.release_year})</span> : null}
                  </Link>
                  <select
                    className="input w-20 shrink-0"
                    value={e.rating}
                    aria-label={`Rating for ${e.title}`}
                    onChange={(ev) => save(fromEntry(e), { rating: Number(ev.target.value) })}
                  >
                    {Array.from({ length: 10 }, (_, i) => 10 - i).map((n) => (
                      <option key={n} value={n}>
                        {n}/10
                      </option>
                    ))}
                  </select>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>You have not rated anything yet.</Empty>
          ))}
        {tab === 'preferences' && <Preferences user={user} />}
        {tab === 'account' && <Account user={user} />}
      </div>
    </div>
  );
}

function Preferences({ user }) {
  const [loading, setLoading] = useState(true);
  const [genres, setGenres] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [people, setPeople] = useState([]);
  const [q, setQ] = useState('');
  const [found, setFound] = useState([]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    supabase
      .from('profiles')
      .select('favourite_genres, languages, favourite_people')
      .eq('id', user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) setMsg(error.message);
        if (data) {
          setGenres(data.favourite_genres || []);
          setLanguages(data.languages || []);
          setPeople(data.favourite_people || []);
        }
        setLoading(false);
      });
  }, [user.id]);

  useEffect(() => {
    if (q.trim().length < 2) {
      setFound([]);
      return;
    }
    const t = setTimeout(() => {
      fetch(`/api/person?q=${encodeURIComponent(q)}`)
        .then((r) => r.json())
        .then((j) => setFound(j.results || []))
        .catch(() => setFound([]));
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const toggle = (list, setList, v) => setList(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const submit = async () => {
    setSaving(true);
    setMsg('');
    const { error } = await supabase.from('profiles').upsert({
      id: user.id,
      favourite_genres: genres,
      languages,
      favourite_people: people,
    });
    setMsg(error ? error.message : 'Preferences saved. Your recommendations will use them.');
    setSaving(false);
  };

  if (loading) return <Spinner />;

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h2 className="section-title">Favourite genres</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {GENRES.map((g) => (
            <button
              key={g.id}
              onClick={() => toggle(genres, setGenres, g.id)}
              className={`chip ${genres.includes(g.id) ? 'chip-on' : ''}`}
            >
              {g.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h2 className="section-title">Preferred languages</h2>
        <p className="text-sm text-muted">The first two you pick shape your recommendations most.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              onClick={() => toggle(languages, setLanguages, l.code)}
              className={`chip ${languages.includes(l.code) ? 'chip-on' : ''}`}
            >
              {l.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h2 className="section-title">Favourite actors and directors</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {people.map((p) => (
            <button key={p.id} onClick={() => setPeople(people.filter((x) => x.id !== p.id))} className="chip chip-on">
              {p.name} ✕
            </button>
          ))}
        </div>
        <input
          className="input mt-3"
          placeholder="Search for a person"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        {found.length ? (
          <ul className="mt-2 divide-y divide-line rounded-md border border-line bg-panel">
            {found.map((p) => (
              <li key={p.id}>
                <button
                  className="flex w-full justify-between px-3 py-2 text-left text-sm hover:bg-raised"
                  onClick={() => {
                    if (!people.some((x) => x.id === p.id)) setPeople([...people, { id: p.id, name: p.name }]);
                    setQ('');
                    setFound([]);
                  }}
                >
                  <span>{p.name}</span>
                  <span className="text-muted">{p.role}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="flex items-center gap-3">
        <button onClick={submit} disabled={saving} className="btn btn-primary">
          {saving ? 'Saving…' : 'Save preferences'}
        </button>
        {msg ? <p className="text-sm text-soft">{msg}</p> : null}
      </div>
    </div>
  );
}

function Account({ user }) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    supabase
      .from('profiles')
      .select('display_name')
      .eq('id', user.id)
      .maybeSingle()
      .then(({ data }) => setName(data?.display_name || ''));
  }, [user.id]);

  const saveName = async () => {
    const { error } = await supabase.from('profiles').upsert({ id: user.id, display_name: name });
    setMsg(error ? error.message : 'Name updated.');
  };

  const changePassword = async () => {
    const { error } = await supabase.auth.updateUser({ password });
    setMsg(error ? error.message : 'Password updated.');
    if (!error) setPassword('');
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    router.replace('/');
  };

  return (
    <div className="max-w-sm space-y-6">
      <div>
        <label className="text-sm text-muted">Display name</label>
        <div className="mt-1 flex gap-2">
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          <button className="btn" onClick={saveName}>
            Save
          </button>
        </div>
      </div>
      <div>
        <label className="text-sm text-muted">New password</label>
        <div className="mt-1 flex gap-2">
          <input
            className="input"
            type="password"
            minLength={6}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button className="btn" disabled={password.length < 6} onClick={changePassword}>
            Update
          </button>
        </div>
      </div>
      {msg ? <p className="text-sm text-soft">{msg}</p> : null}
      <button className="btn" onClick={signOut}>
        Sign out
      </button>
    </div>
  );
}
