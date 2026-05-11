import { useState, useEffect } from 'react';
import { Movie } from '../types';
import { MovieGrid } from '../components/MovieGrid';
import { MovieDetailModal } from '../components/ui/MovieDetailModal';
import { Heart, Play } from 'lucide-react';
import { motion } from 'motion/react';
import { fadeIn } from '../animations/variants';

export function Favorites() {
  const [favoriteMovies, setFavoriteMovies] = useState<Movie[]>([]);
  const [favoritesIds, setFavoritesIds] = useState<number[]>([]);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('favorite_movies');
    const ids = localStorage.getItem('favorites');
    if (saved) setFavoriteMovies(JSON.parse(saved));
    if (ids) setFavoritesIds(JSON.parse(ids));
  }, []);

  const handleToggleFavorite = (movie: Movie) => {
    const updatedMovies = favoriteMovies.filter(m => m.id !== movie.id);
    const updatedIds = favoritesIds.filter(id => id !== movie.id);
    
    setFavoriteMovies(updatedMovies);
    setFavoritesIds(updatedIds);
    
    localStorage.setItem('favorite_movies', JSON.stringify(updatedMovies));
    localStorage.setItem('favorites', JSON.stringify(updatedIds));
  };

  const handleMovieClick = (movie: Movie) => {
    setSelectedMovie(movie);
    setIsModalOpen(true);
  };

  return (
    <div className="container mx-auto px-4 md:px-12">
      <motion.div
        variants={fadeIn}
        initial="initial"
        animate="animate"
        className="flex flex-col gap-8"
      >
        <div className="flex items-center gap-4 border-b border-white/5 pb-8">
          <div className="w-16 h-16 bg-[#E50914] rounded-2xl flex items-center justify-center shadow-lg shadow-brand/20">
            <Heart className="w-8 h-8 text-white fill-white" />
          </div>
          <div>
            <h1 className="text-4xl font-black tracking-tight uppercase italic">Yoqtirganlar</h1>
            <p className="text-zinc-500 uppercase tracking-widest text-[10px] font-bold">Siz tanlagan eng sara kinolar ro'yxati</p>
          </div>
        </div>

        {favoriteMovies.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <div className="w-24 h-24 bg-zinc-900 rounded-full flex items-center justify-center mb-6">
              <Heart className="w-10 h-10 text-zinc-700" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Hali hech narsa yo'q</h2>
            <p className="text-zinc-500 max-w-sm mb-8">
              Kinolarni yoqtirganlar ro'yxatiga qo'shish uchun yurakcha belgisini bosing.
            </p>
            <a href="/" className="bg-white text-black px-8 py-3 rounded-full font-bold hover:bg-zinc-200 transition-colors uppercase text-xs tracking-widest">
              Kinolar ko'rish
            </a>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            <div className="flex justify-between items-center">
              <span className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest">{favoriteMovies.length} ta filmiz bor</span>
            </div>
            <MovieGrid
              movies={favoriteMovies}
              favorites={favoritesIds}
              onToggleFavorite={handleToggleFavorite}
              onPlay={handleMovieClick}
            />
          </div>
        )}
      </motion.div>

      <MovieDetailModal
        movie={selectedMovie}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        isFavorite={selectedMovie ? favoritesIds.includes(selectedMovie.id) : false}
        onToggleFavorite={handleToggleFavorite}
      />
    </div>
  );
}
