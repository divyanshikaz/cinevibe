// Client-safe constants and helpers (no secrets here).

export const IMG = (path, size = 'w500') =>
  path ? `https://image.tmdb.org/t/p/${size}${path}` : null;

export const GENRES = [
  { id: 28, name: 'Action' },
  { id: 12, name: 'Adventure' },
  { id: 16, name: 'Animation' },
  { id: 35, name: 'Comedy' },
  { id: 80, name: 'Crime' },
  { id: 99, name: 'Documentary' },
  { id: 18, name: 'Drama' },
  { id: 10751, name: 'Family' },
  { id: 14, name: 'Fantasy' },
  { id: 36, name: 'History' },
  { id: 27, name: 'Horror' },
  { id: 10402, name: 'Music' },
  { id: 9648, name: 'Mystery' },
  { id: 10749, name: 'Romance' },
  { id: 878, name: 'Science Fiction' },
  { id: 53, name: 'Thriller' },
  { id: 10752, name: 'War' },
  { id: 37, name: 'Western' },
];

export const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'Hindi' },
  { code: 'ta', name: 'Tamil' },
  { code: 'te', name: 'Telugu' },
  { code: 'ml', name: 'Malayalam' },
  { code: 'kn', name: 'Kannada' },
  { code: 'bn', name: 'Bengali' },
  { code: 'ko', name: 'Korean' },
  { code: 'ja', name: 'Japanese' },
  { code: 'fr', name: 'French' },
  { code: 'es', name: 'Spanish' },
  { code: 'de', name: 'German' },
  { code: 'it', name: 'Italian' },
];

// Each mood maps to TMDB genre ids (matched with OR).
export const MOODS = {
  happy: { label: 'Happy', genres: [35, 10751, 16, 10402] },
  sad: { label: 'Sad', genres: [18, 10749] },
  romantic: { label: 'Romantic', genres: [10749] },
  bored: { label: 'Bored', genres: [28, 53, 12, 35] },
  motivated: { label: 'Motivated', genres: [18, 36, 10752, 10402] },
  relaxed: { label: 'Relaxed', genres: [16, 10751, 99, 10402] },
  adventurous: { label: 'Adventurous', genres: [12, 14, 878] },
  curious: { label: 'Curious', genres: [99, 9648, 878] },
  scared: { label: 'Scared', genres: [27, 53, 9648] },
};

export const genreName = (id) => GENRES.find((g) => g.id === id)?.name;

// Convert a saved user_movies row into the card shape.
export const fromEntry = (e) => ({
  id: e.movie_id,
  title: e.title,
  poster: e.poster_path,
  year: e.release_year,
  rating: e.vote_average ? Math.round(Number(e.vote_average) * 10) / 10 : null,
  genre_ids: e.genre_ids || [],
});
