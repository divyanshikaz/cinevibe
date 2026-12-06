'use client';

import Link from 'next/link';
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase, supabaseConfigured } from '@/lib/supabase';
import { Spinner } from '@/components/Feedback';

function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get('next') || '/';
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setInfo('');
    try {
      if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.replace(next);
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { display_name: name || email.split('@')[0] } },
        });
        if (error) throw error;
        if (data.session) router.replace(next);
        else setInfo('Check your email to confirm your account, then sign in.');
      }
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-sm py-10">
      <h1 className="text-2xl font-semibold tracking-tight">
        {mode === 'signin' ? 'Welcome back' : 'Create your account'}
      </h1>
      <p className="mt-1 text-sm text-muted">
        {mode === 'signin' ? 'Sign in to see your recommendations.' : 'Save movies, rate them and get picks that fit.'}
      </p>

      {!supabaseConfigured ? (
        <p className="mt-4 rounded-md border border-line bg-panel p-3 text-sm text-soft">
          Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.
        </p>
      ) : null}

      <form onSubmit={submit} className="mt-6 space-y-3">
        {mode === 'signup' ? (
          <input className="input" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        ) : null}
        <input
          className="input"
          type="email"
          required
          placeholder="Email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className="input"
          type="password"
          required
          minLength={6}
          placeholder="Password"
          autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error ? <p className="text-sm text-soft" role="alert">{error}</p> : null}
        {info ? <p className="text-sm text-soft">{info}</p> : null}
        <button disabled={busy} className="btn btn-primary w-full">
          {busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
        </button>
      </form>

      <p className="mt-4 text-sm text-muted">
        {mode === 'signin' ? 'New here? ' : 'Already have an account? '}
        <button
          className="text-white underline underline-offset-4"
          onClick={() => {
            setMode(mode === 'signin' ? 'signup' : 'signin');
            setError('');
            setInfo('');
          }}
        >
          {mode === 'signin' ? 'Create an account' : 'Sign in'}
        </button>
      </p>
      <p className="mt-6 text-sm">
        <Link href="/" className="text-muted hover:text-white">
          ← Back to home
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <LoginForm />
    </Suspense>
  );
}
