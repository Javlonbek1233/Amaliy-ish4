import { useState, useEffect } from 'react';
import { Movie } from '../types';
import { aiService } from '../services/ai';
import { tmdbService } from '../services/tmdb';
import { MovieGrid } from '../components/MovieGrid';
import { MovieGridSkeleton } from '../components/ui/Skeleton';
import { MovieDetailModal } from '../components/ui/MovieDetailModal';
import { Sparkles, Loader2, BrainCircuit } from 'lucide-react';
import { motion } from 'motion/react';
import { fadeIn } from '../animations/variants';

export function Recommendations() {
  const [recommendations, setRecommendations] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [likedMovies, setLikedMovies] = useState<Movie[]>([]);
  const [favoritesIds, setFavoritesIds] = useState<number[]>([]);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('favorite_movies');
    const ids = localStorage.getItem('favorites');
    if (saved) setLikedMovies(JSON.parse(saved));
    if (ids) setFavoritesIds(JSON.parse(ids));
  }, []);

  const getAIRecommendations = async () => {
    if (likedMovies.length === 0) return;
    
    setLoading(true);
    try {
      const titles = await aiService.getMovieRecommendations(likedMovies);
      if (titles) {
        const moviePromises = titles.map(title => 
          tmdbService.searchMovies(title, 1).then(res => res.results[0])
        );
        const results = await Promise.all(moviePromises);
        setRecommendations(results.filter(Boolean));
      }
    } catch (error) {
      console.error("Failed to get AI recommendations:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (likedMovies.length > 0 && recommendations.length === 0) {
      getAIRecommendations();
    }
  }, [likedMovies]);

  const handleToggleFavorite = (movie: Movie) => {
    setFavoritesIds(prev => {
        const next = prev.includes(movie.id) ? prev.filter(id => id !== movie.id) : [...prev, movie.id];
        localStorage.setItem('favorites', JSON.stringify(next));
        
        const storedMoviesStr = localStorage.getItem('favorite_movies');
        let storedMovies: Movie[] = storedMoviesStr ? JSON.parse(storedMoviesStr) : [];
        if (!prev.includes(movie.id)) {
            storedMovies.push(movie);
        } else {
            storedMovies = storedMovies.filter(m => m.id !== movie.id);
        }
        localStorage.setItem('favorite_movies', JSON.stringify(storedMovies));
        
        return next;
    });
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
        className="flex flex-col gap-12"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-white/5 pb-12">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-600/20">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-black tracking-tight uppercase italic">AI Tavsiyalar</h1>
              <p className="text-zinc-500 uppercase tracking-widest text-[10px] font-bold">Siz yoqtirgan kinolar asosida aqlli tavsiyalar</p>
            </div>
          </div>
          
          <button 
            disabled={loading || likedMovies.length === 0}
            onClick={getAIRecommendations}
            className="flex items-center gap-2 bg-zinc-950 hover:bg-zinc-900 disabled:opacity-50 disabled:cursor-not-allowed border border-white/10 px-6 py-3 rounded-full font-bold transition-all uppercase text-[10px] tracking-widest"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <BrainCircuit className="w-4 h-4" />}
            Yangilash
          </button>
        </div>

        {likedMovies.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <div className="w-24 h-24 bg-zinc-900 rounded-full flex items-center justify-center mb-6">
              <BrainCircuit className="w-10 h-10 text-zinc-700" />
            </div>
            <h2 className="text-2xl font-bold mb-2">AI sizni hali taniydimi?</h2>
            <p className="text-zinc-500 max-w-sm mb-8">
              Tavsiyalar olish uchun kamida 1 ta kinoni yoqtirganlar ro'yxatiga qo'shing.
            </p>
          </div>
        ) : (
          <div>
             {loading ? (
               <div className="flex flex-col gap-8">
                 <div className="flex items-center gap-3 text-zinc-500 animate-pulse font-bold uppercase text-[10px] tracking-widest">
                   <BrainCircuit className="w-4 h-4 text-brand" />
                   <span>AI siz uchun eng yaxshi kinolarni tanlamoqda...</span>
                 </div>
                 <MovieGridSkeleton />
               </div>
             ) : (
               <div className="flex flex-col gap-8">
                 {recommendations.length > 0 && (
                    <MovieGrid
                        movies={recommendations}
                        favorites={favoritesIds}
                        onToggleFavorite={handleToggleFavorite}
                        onPlay={handleMovieClick}
                    />
                 )}
               </div>
             )}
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
