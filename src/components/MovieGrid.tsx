import { Movie, Genre } from '../types';
import { MovieCard } from './ui/MovieCard';
import { motion } from 'motion/react';
import { staggerContainer, fadeIn } from '../animations/variants';

interface MovieGridProps {
  movies: Movie[];
  favorites: number[];
  onToggleFavorite: (movie: Movie) => void;
  onPlay?: (movie: Movie) => void;
}

export function MovieGrid({ movies, favorites, onToggleFavorite, onPlay }: MovieGridProps) {
  if (movies.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
        <p className="text-xl">Kino topilmadi</p>
      </div>
    );
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="initial"
      animate="animate"
      className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6"
    >
      {movies.map((movie) => (
        <motion.div key={movie.id} variants={fadeIn}>
          <MovieCard
            movie={movie}
            isFavorite={favorites.includes(movie.id)}
            onToggleFavorite={onToggleFavorite}
            onPlay={onPlay}
          />
        </motion.div>
      ))}
    </motion.div>
  );
}
