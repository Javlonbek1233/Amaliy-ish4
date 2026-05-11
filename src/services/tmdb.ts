import { Movie, Genre, TMDBResponse } from '../types';

function getApiKey() {
  const key = import.meta.env.VITE_TMDB_API_KEY || process.env.VITE_TMDB_API_KEY || (window as any).VITE_TMDB_API_KEY;
  return key;
}

const BASE_URL = 'https://api.themoviedb.org/3';

async function fetchFromTMDB<T>(endpoint: string, params: Record<string, string | number> = {}): Promise<T> {
  const API_KEY = getApiKey();
  
  if (!API_KEY || API_KEY === 'YOUR_TMDB_API_KEY') {
    throw new Error('TMDB_API_KEY topilmadi. Iltimos, Secrets (⚙️) bo\'limida VITE_TMDB_API_KEY ni sozlang.');
  }

  const queryParams = new URLSearchParams({
    api_key: API_KEY,
    language: 'uz-UZ',
    include_adult: 'false',
    ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, v.toString()]))
  });

  try {
    const response = await fetch(`${BASE_URL}${endpoint}?${queryParams}`);
    
      if (response.status === 401) {
        throw new Error("API kalit noto'g'ri (401). Iltimos, TMDB kalitini qayta tekshiring.");
      }
    
    if (!response.ok) {
      throw new Error(`TMDB API xatosi: ${response.status}`);
    }
    return response.json();
  } catch (error) {
    console.error("TMDB Fetch Error:", error);
    throw error;
  }
}

export const tmdbService = {
  getPopularMovies: (page = 1) => 
    fetchFromTMDB<TMDBResponse>('/movie/popular', { page }),
    
  getTrendingMovies: (page = 1) => 
    fetchFromTMDB<TMDBResponse>('/trending/movie/day', { page }),

  getMoviesByGenre: (genreId: number, page = 1) => 
    fetchFromTMDB<TMDBResponse>('/discover/movie', { with_genres: genreId, page, sort_by: 'popularity.desc' }),

  searchMovies: (query: string, page = 1) => 
    fetchFromTMDB<TMDBResponse>('/search/movie', { query, page }),

  getGenres: () => 
    fetchFromTMDB<{ genres: Genre[] }>('/genre/movie/list'),

  getMovieDetails: (movieId: number) => 
    fetchFromTMDB<Movie & { genres: Genre[]; runtime: number; tagline: string }>(`/movie/${movieId}`),

  getMovieTrailers: (movieId: number) => 
    fetchFromTMDB<{ results: { key: string; type: string; site: string }[] }>(`/movie/${movieId}/videos`),
    
  getMovieImages: (movieId: number) =>
    fetchFromTMDB<{ backdrops: { file_path: string }[]; posters: { file_path: string }[] }>(`/movie/${movieId}/images`, { include_image_language: 'en,null' }),
    
  getRecommendedMovies: (movieId: number) =>
    fetchFromTMDB<TMDBResponse>(`/movie/${movieId}/recommendations`),
};
