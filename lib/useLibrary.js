'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/components/AuthProvider';

// Loads the signed-in user's saved movies and exposes a save() that upserts one entry.
export function useLibrary() {
  const { user, loading: authLoading } = useAuth();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!user) {
      setEntries([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    const { data, error } = await supabase
      .from('user_movies')
      .select('*')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false });
    if (error) setError(error.message);
    else setEntries(data);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (!authLoading) load();
  }, [authLoading, load]);

  const save = useCallback(
    async (movie, patch) => {
      if (!user) throw new Error('Please sign in first.');
      const row = {
        user_id: user.id,
        movie_id: movie.id,
        title: movie.title,
        poster_path: movie.poster ?? null,
        release_year: movie.year ? Number(movie.year) : null,
        vote_average: movie.rating ?? null,
        genre_ids: movie.genre_ids || [],
        updated_at: new Date().toISOString(),
        ...patch,
      };
      const { data, error } = await supabase
        .from('user_movies')
        .upsert(row, { onConflict: 'user_id,movie_id' })
        .select()
        .single();
      if (error) throw error;
      setEntries((prev) => [data, ...prev.filter((e) => e.movie_id !== movie.id)]);
      return data;
    },
    [user]
  );

  return { entries, loading: loading || authLoading, error, save, reload: load };
}
