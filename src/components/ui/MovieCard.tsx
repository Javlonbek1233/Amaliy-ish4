import { motion } from 'motion/react';
import { Star, Play, Heart } from 'lucide-react';
import { Movie } from '../../types';
import { cn, formatDate, getFullImageUrl } from '../../lib/utils';
import { movieCardHover } from '../../animations/variants';
import { useState } from 'react';

interface MovieCardProps {
  movie: Movie;
  isFavorite?: boolean;
  onToggleFavorite?: (movie: Movie) => void;
  onPlay?: (movie: Movie) => void;
}

export function MovieCard({ movie, isFavorite, onToggleFavorite, onPlay }: MovieCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      className="relative group cursor-pointer bg-zinc-950 rounded-lg overflow-hidden border border-white/10"
      whileHover={{ scale: 1.05, transition: { duration: 0.3 } }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      id={`movie-${movie.id}`}
    >
      <div className="aspect-[2/3] overflow-hidden">
        <img
          src={getFullImageUrl(movie.poster_path)}
          alt={movie.title}
          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
          loading="lazy"
        />
      </div>
      
      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent pointer-events-none" />
      
      <div className="absolute bottom-0 p-4 w-full">
        <div className="flex justify-between items-center mb-1">
          <span className="text-[#4ade80] text-xs font-bold leading-none flex items-center gap-1">
            <Star className="w-3 h-3 fill-current" />
            {movie.vote_average.toFixed(1)}
          </span>
          <span className="text-[10px] text-zinc-500 font-medium">{formatDate(movie.release_date)}</span>
        </div>
        <h4 className="text-sm font-bold text-white truncate leading-snug">{movie.title}</h4>
      </div>

      <div className={cn(
        "absolute inset-0 bg-black/80 backdrop-blur-sm opacity-0 transition-opacity duration-300 flex flex-col justify-center p-6 gap-4",
        isHovered && "opacity-100"
      )}>
        <h3 className="text-white font-black text-xl leading-tight text-center">{movie.title}</h3>
        
        <div className="flex flex-col gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPlay?.(movie);
            }}
            className="w-full bg-white text-black py-2.5 rounded font-bold flex items-center justify-center gap-2 hover:bg-zinc-200 transition-colors uppercase text-xs tracking-widest"
          >
            <Play className="w-4 h-4 fill-black" />
            Ko'rish
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite?.(movie);
            }}
            className={cn(
              "w-full py-2.5 rounded font-bold border flex items-center justify-center gap-2 transition-all uppercase text-xs tracking-widest",
              isFavorite 
                ? "bg-[#E50914] border-[#E50914] text-white shadow-lg shadow-brand/20" 
                : "bg-white/10 border-white/20 text-white hover:bg-white/20"
            )}
          >
            <Heart className={cn("w-4 h-4", isFavorite && "fill-current")} />
            {isFavorite ? "Ro'yxatda" : "Ro'yxatga"}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
