-- CINEVIBE database schema. Run this in the Supabase SQL editor.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  favourite_genres int[] not null default '{}',
  languages text[] not null default '{}',
  favourite_people jsonb not null default '[]',
  created_at timestamptz not null default now()
);

create table if not exists public.user_movies (
  user_id uuid not null references auth.users (id) on delete cascade,
  movie_id int not null,
  title text not null,
  poster_path text,
  release_year int,
  vote_average numeric,
  genre_ids int[] not null default '{}',
  watchlist boolean not null default false,
  watched boolean not null default false,
  liked boolean not null default false,
  rating int check (rating between 1 and 10),
  watched_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, movie_id)
);

create index if not exists user_movies_user_idx on public.user_movies (user_id, updated_at desc);

alter table public.profiles enable row level security;
alter table public.user_movies enable row level security;

drop policy if exists "profiles_own" on public.profiles;
create policy "profiles_own" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "user_movies_own" on public.user_movies;
create policy "user_movies_own" on public.user_movies
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Create a profile row automatically when someone signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
