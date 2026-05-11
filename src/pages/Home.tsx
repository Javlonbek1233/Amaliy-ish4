import { useState, useRef, useEffect, useMemo } from 'react';
import { Search, Loader2, Filter, Star, Play, Info } from 'lucide-react';
import { useFetchMovies } from '../hooks/useFetchMovies';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll';
import { useDebounce } from '../hooks/useDebounce';
import { MovieGrid } from '../components/MovieGrid';
import { MovieGridSkeleton } from '../components/ui/Skeleton';
import { MovieDetailModal } from '../components/ui/MovieDetailModal';
import { tmdbService } from '../services/tmdb';
import { Genre, Movie } from '../types';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export function Home() {
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 500);
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [favorites, setFavorites] = useState<number[]>(() => {
    const saved = localStorage.getItem('favorites');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadMoreRef = useRef<HTMLDivElement>(null);

  const fetchType = debouncedSearch ? 'search' : (selectedGenre ? 'genre' : 'trending');
  const fetchParams = useMemo(() => ({
    query: debouncedSearch,
    genreId: selectedGenre || undefined
  }), [debouncedSearch, selectedGenre]);

  const { movies, loading, hasMore, fetchNextPage, error } = useFetchMovies(
    fetchType,
    fetchParams
  );

  useInfiniteScroll(loadMoreRef, () => {
    if (hasMore && !loading) {
      fetchNextPage();
    }
  });

  useEffect(() => {
    tmdbService.getGenres().then(res => setGenres(res.genres)).catch(err => console.error(err));
  }, []);

  const handleToggleFavorite = (movie: Movie) => {
    setFavorites(prev => {
      const next = prev.includes(movie.id) 
        ? prev.filter(id => id !== movie.id)
        : [...prev, movie.id];
      
      localStorage.setItem('favorites', JSON.stringify(next));
      
      const storedMoviesStr = localStorage.getItem('favorite_movies');
      let storedMovies: Movie[] = storedMoviesStr ? JSON.parse(storedMoviesStr) : [];
      
      if (!prev.includes(movie.id)) {
          storedMovies.push(movie);
      } else {
          storedMovies = storedMovies.filter((m: Movie) => m.id !== movie.id);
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
      {/* Hero Section */}
      {!debouncedSearch && !selectedGenre && (
        <section className="mb-20 relative rounded-[2.5rem] overflow-hidden aspect-[21/9] md:aspect-[21/7] group cursor-pointer shadow-2xl" onClick={() => movies[0] && handleMovieClick(movies[0])}>
           {movies[0] && (
             <div className="absolute inset-0">
               <img 
                 src={`https://image.tmdb.org/t/p/original${movies[0].backdrop_path}`} 
                 alt={movies[0].title}
                 className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
               />
               <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/40 to-transparent z-10" />
               <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-transparent to-transparent opacity-80 z-10" />
               <div className="absolute inset-y-0 left-0 flex flex-col justify-center px-10 md:px-16 w-full md:w-2/3 gap-6 z-20">
                 <div className="flex items-center gap-3">
                   <motion.span 
                     initial={{ opacity: 0, x: -20 }}
                     animate={{ opacity: 1, x: 0 }}
                     className="px-3 py-1 bg-[#E50914] text-white rounded-full text-[10px] font-black tracking-widest uppercase shadow-lg shadow-[#E50914]/20"
                   >
                     TRENDING BUGUN
                   </motion.span>
                   <span className="text-[#4ade80] font-black text-xs flex items-center gap-2 uppercase tracking-widest border border-[#4ade80]/20 px-3 py-1 rounded-full bg-[#4ade80]/5">
                     <Star className="w-3.5 h-3.5 fill-current" />
                     {movies[0].vote_average.toFixed(1)} REYTING
                   </span>
                 </div>
                 <motion.h1 
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                   className="text-5xl md:text-8xl font-black leading-none tracking-tighter italic uppercase"
                 >
                   {movies[0].title}
                 </motion.h1>
                 <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                   className="text-zinc-300 text-sm md:text-lg max-w-xl line-clamp-3 leading-relaxed font-medium opacity-80"
                 >
                   {movies[0].overview}
                 </motion.p>
                 <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                   className="flex gap-4 pt-4"
                 >
                   <button 
                    onClick={(e) => { e.stopPropagation(); handleMovieClick(movies[0]); }}
                    className="flex items-center px-12 py-4 bg-white text-black font-black rounded-2xl hover:bg-zinc-200 transition-all uppercase text-[10px] tracking-[0.2em] shadow-xl shadow-white/5"
                   >
                     <Play className="w-5 h-5 mr-3 fill-current" />
                     KO'RISH
                   </button>
                   <button 
                    onClick={(e) => { e.stopPropagation(); handleToggleFavorite(movies[0]); }}
                    className="flex items-center px-12 py-4 bg-white/10 text-white font-black rounded-2xl backdrop-blur-xl hover:bg-white/20 border border-white/10 transition-all uppercase text-[10px] tracking-[0.2em]"
                   >
                     <Info className="w-5 h-5 mr-3" />
                     {favorites.includes(movies[0].id) ? 'O\'CHIRISH' : 'MA\'LUMOT'}
                   </button>
                 </motion.div>
               </div>
             </div>
           )}
        </section>
      )}

      {/* Filters & Search */}
      <div className="flex flex-col lg:flex-row gap-6 items-center justify-between mb-12 sticky top-24 bg-[#0a0a0a]/80 backdrop-blur-md p-4 rounded-2xl z-20 border border-white/5 shadow-2xl">
        <div className="relative w-full lg:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 w-4 h-4" />
          <input
            type="text"
            placeholder="Kino qidirish..."
            className="w-full bg-black/50 border border-white/10 rounded-full py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-[#E50914] transition-all font-medium"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full lg:w-auto pb-2 lg:pb-0 scrollbar-hide">
          <button
            onClick={() => setSelectedGenre(null)}
            className={cn(
              "px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all whitespace-nowrap border",
              selectedGenre === null ? "bg-[#E50914] border-[#E50914] text-white shadow-lg shadow-brand/20" : "bg-black/50 border-white/10 text-zinc-400 hover:text-white hover:border-white/30"
            )}
          >
            Barchasi
          </button>
          {genres.slice(0, 12).map((genre) => (
            <button
              key={genre.id}
              onClick={() => setSelectedGenre(genre.id)}
              className={cn(
                "px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all whitespace-nowrap border",
                selectedGenre === genre.id ? "bg-[#E50914] border-[#E50914] text-white shadow-lg shadow-brand/20" : "bg-black/50 border-white/10 text-zinc-400 hover:text-white hover:border-white/30"
              )}
            >
              {genre.name}
            </button>
          ))}
        </div>
      </div>

      {/* Movie List */}
      <div className="min-h-screen">
        <div className="flex items-baseline justify-between mb-8">
          <h2 className="text-xl md:text-2xl font-black uppercase tracking-tighter">
            {searchQuery ? `Natijalar: ${searchQuery}` : (selectedGenre ? genres.find(g => g.id === selectedGenre)?.name : "Ommabop kinolar")}
          </h2>
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
            {movies.length} ta film
          </span>
        </div>

        {error && (
          <div className="bg-red-900/20 border border-red-900 text-red-500 p-8 rounded-2xl mb-8 flex flex-col items-center gap-4 text-center">
            <Info className="w-12 h-12" />
            <div>
              <p className="text-xl font-bold mb-2">Xatolik yuz berdi</p>
              <p className="text-zinc-400 font-medium">{error}</p>
              <div className="mt-6 p-4 bg-black/40 rounded-xl text-xs text-left max-w-md mx-auto space-y-2 border border-white/5">
                <p className="font-bold text-white uppercase text-[8px] tracking-[0.2em] mb-2 opacity-50">Tuzatish bo'yicha qo'llanma:</p>
                <p>1. <a href="https://www.themoviedb.org/settings/api" target="_blank" className="text-brand underline">themoviedb.org</a> saytidan API Key oling.</p>
                <p>2. AI Studio'da <b>Settings (⚙️) — Secrets</b> menyusiga kiring.</p>
                <p>3. <b>VITE_TMDB_API_KEY</b> nomli sekret qo'shing va kalitni saqlang.</p>
              </div>
            </div>
          </div>
        )}

        <MovieGrid
          movies={movies}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          onPlay={handleMovieClick}
        />

        {/* Load More & Skeletons */}
        <div ref={loadMoreRef} className="py-12 flex justify-center w-full">
          {loading && (
            <div className="w-full">
              {movies.length === 0 ? <MovieGridSkeleton /> : <Loader2 className="w-8 h-8 animate-spin text-[#E50914]" />}
            </div>
          )}
          {!hasMore && movies.length > 0 && (
            <p className="text-zinc-500 italic font-medium uppercase text-[10px] tracking-widest">Barcha kinolar ko'rsatildi</p>
          )}
        </div>
      </div>

      <MovieDetailModal
        movie={selectedMovie}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        isFavorite={selectedMovie ? favorites.includes(selectedMovie.id) : false}
        onToggleFavorite={handleToggleFavorite}
      />
    </div>
  );
}
