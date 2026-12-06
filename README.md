# CINEVIBE

A dark, minimal movie recommendation site. Next.js 14 (App Router) · Tailwind CSS · Supabase (database + auth) · TMDB.

## What it does

- **Home**: welcome section, mood selector, personalised rows, Movie of the Day, Trending, Popular, Recently released, Hidden gems.
- **Personalised picks**: built from your favourite genres, languages, favourite actors/directors, ratings, likes and watchlist. Watched movies are never recommended again.
- **Mood selector**: Happy, Sad, Romantic, Bored, Motivated, Relaxed, Adventurous, Curious, Scared. Works signed out too, and is tuned to your taste when signed in.
- **Because you watched**: similar movies for your recent high-rated or liked watches.
- **Surprise me**: a random pick from your personalised pool plus hidden gems.
- **Discover**: title search, genre chips, year / language / rating filters, sort by popularity, user rating or newest, load more.
- **Movie page**: poster, backdrop, runtime, genres, language, overview, director, cast, trailer, similar movies, plus Watchlist / Watched / Rate (1–10) / Favourite.
- **Profile**: watch history, watchlist, favourites, ratings (editable), preferences, account (name, password, sign out).

## Setup

1. **Install**

   ```bash
   npm install
   ```

2. **Supabase**
   - Create a project at supabase.com.
   - Open the SQL editor and run `supabase/schema.sql`. It creates `profiles` and `user_movies` with row-level security so each user only sees their own data, and a trigger that creates a profile on signup.
   - Under Authentication → Providers, keep Email enabled. For quick local testing you can turn off "Confirm email".
   - Copy the project URL and anon key from Project Settings → API.

3. **TMDB**
   - Create a free account at themoviedb.org and request an API key.
   - Use either the "API Read Access Token" (v4) or the v3 API key.

4. **Environment**

   ```bash
   cp .env.example .env.local
   ```

   Fill in `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `TMDB_READ_TOKEN` (or `TMDB_API_KEY`). TMDB credentials are only used on the server.

5. **Run**

   ```bash
   npm run dev
   ```

   Open http://localhost:3000.

## Deploy

Push to GitHub and import the repo in Vercel. Add the same four environment variables in the project settings.

## Project layout

```
app/                 pages and API routes
  api/recommendations   for-you, because-you-watched, hidden gems
  api/surprise          Surprise me
  api/discover          search + filters (proxies TMDB)
  api/person            actor/director search for preferences
components/          Navbar, MovieCard, MovieRow, Personalized, MovieActions...
lib/                 tmdb.js (server), recommend.js (engine), supabase.js, constants.js
supabase/schema.sql  database tables, policies, signup trigger
```

## How recommendations are scored

Each candidate movie from TMDB gets a score: half its TMDB rating, plus your genre weights, plus a bonus if it comes from your favourite people. Genre weights come from favourite genres (+2), ratings (above 5.5 raises, below lowers), likes (+1) and watchlist adds (+0.5). With a mood selected, candidates come from that mood's genres instead and are still ranked by your weights.
