import { useState, useEffect, useTransition } from 'react';
import { Movie, TMDBResponse } from '../types';
import { tmdbService } from '../services/tmdb';

export function useFetchMovies(
  fetchType: 'popular' | 'trending' | 'genre' | 'search',
  params?: { genreId?: number; query?: string }
) {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [isPending, startTransition] = useTransition();

  const fetchMovies = async (reset = false) => {
    setLoading(true);
    setError(null);
    const currentPage = reset ? 1 : page;

    try {
      let response: TMDBResponse;

      switch (fetchType) {
        case 'popular':
          response = await tmdbService.getPopularMovies(currentPage);
          break;
        case 'trending':
          response = await tmdbService.getTrendingMovies(currentPage);
          break;
        case 'genre':
          response = await tmdbService.getMoviesByGenre(params?.genreId || 0, currentPage);
          break;
        case 'search':
          if (!params?.query) {
            setMovies([]);
            setLoading(false);
            return;
          }
          response = await tmdbService.searchMovies(params.query, currentPage);
          break;
        default:
          throw new Error('Noto\'g\'ri fetch turi');
      }

      startTransition(() => {
        if (reset) {
          setMovies(response.results);
        } else {
          setMovies(prev => [...prev, ...response.results]);
        }
        setHasMore(response.page < response.total_pages);
        setPage(currentPage + 1);
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kinolarni yuklashda xatolik yuz berdi');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovies(true);
  }, [fetchType, params?.genreId, params?.query]);

  return { movies, loading, error, hasMore, fetchNextPage: () => fetchMovies(false), isPending };
}
