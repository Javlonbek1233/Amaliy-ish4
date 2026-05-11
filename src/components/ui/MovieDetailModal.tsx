import { motion, AnimatePresence } from 'motion/react';
import { X, Star, Clock, Play, Heart, Calendar, Info } from 'lucide-react';
import { Movie, Genre } from '../../types';
import { getFullImageUrl, formatDate, cn } from '../../lib/utils';
import { useEffect, useState } from 'react';
import { tmdbService } from '../../services/tmdb';

interface MovieDetailModalProps {
  movie: Movie | null;
  isOpen: boolean;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: (movie: Movie) => void;
}

export function MovieDetailModal({ movie, isOpen, onClose, isFavorite, onToggleFavorite }: MovieDetailModalProps) {
  const [details, setDetails] = useState<(Movie & { genres: Genre[]; runtime: number; tagline: string }) | null>(null);
  const [loading, setLoading] = useState(false);
  const [trailerKey, setTrailerKey] = useState<string | null>(null);
  const [images, setImages] = useState<{ file_path: string }[]>([]);

  useEffect(() => {
    if (movie && isOpen) {
      setLoading(true);
      Promise.all([
        tmdbService.getMovieDetails(movie.id),
        tmdbService.getMovieTrailers(movie.id),
        tmdbService.getMovieImages(movie.id)
      ]).then(([detailsRes, trailersRes, imagesRes]) => {
        setDetails(detailsRes);
        const trailer = trailersRes.results.find(v => (v.type === 'Trailer' || v.type === 'Teaser') && v.site === 'YouTube');
        setTrailerKey(trailer?.key || null);
        setImages(imagesRes.backdrops.slice(0, 6)); // Show first 6 backdrops
      }).catch(err => {
        console.error("Details fetch error:", err);
      }).finally(() => {
        setLoading(false);
      });
    } else {
      setDetails(null);
      setTrailerKey(null);
      setImages([]);
    }
  }, [movie, isOpen]);

  if (!movie) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 md:p-8">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/95 backdrop-blur-xl"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-6xl bg-[#0a0a0a] rounded-[2rem] overflow-hidden shadow-2xl border border-white/10 flex flex-col md:flex-row max-h-[95vh]"
          >
            <button
              onClick={onClose}
              className="absolute top-6 right-6 z-50 p-2.5 bg-black/50 hover:bg-[#E50914] rounded-full text-white transition-all duration-300 border border-white/10"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Poster / Backdrop Section */}
            <div className="relative w-full md:w-2/5 shrink-0 bg-zinc-900 aspect-[3/4] md:aspect-auto">
              <img
                src={getFullImageUrl(movie.poster_path, 'w780')}
                alt={movie.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-[#0a0a0a] md:via-[#0a0a0a]/20" />
            </div>

            {/* Info Section */}
            <div className="flex-1 p-6 md:p-12 overflow-y-auto scrollbar-hide">
              <div className="flex flex-wrap items-center gap-3 mb-6 mt-8 md:mt-0">
                <span className="px-3 py-1 bg-white/5 rounded-full text-[10px] font-black tracking-widest uppercase border border-white/10 text-zinc-400">
                  {details?.runtime ? `${details.runtime} DAQIQA` : 'DAVOMIYLIGI NOMA\'LUM'}
                </span>
                <span className="text-[#4ade80] font-black text-xs flex items-center gap-1.5 uppercase tracking-widest border border-[#4ade80]/20 px-3 py-1 rounded-full bg-[#4ade80]/5">
                  <Star className="w-3 h-3 fill-current" />
                  {movie.vote_average.toFixed(1)} REYTING
                </span>
              </div>

              <h2 className="text-4xl md:text-6xl font-black mb-4 tracking-tighter leading-none italic uppercase">
                {movie.title}
              </h2>
              
              {details?.tagline && (
                <p className="text-zinc-500 font-bold italic mb-8 text-sm md:text-base border-l-2 border-[#E50914] pl-4 uppercase tracking-tight opacity-70">
                  {details.tagline}
                </p>
              )}

              <div className="flex flex-wrap gap-2 mb-10">
                {details?.genres.map(genre => (
                  <span key={genre.id} className="text-[10px] font-black uppercase tracking-widest text-white/50 bg-white/5 border border-white/10 px-4 py-1.5 rounded-full">
                    {genre.name}
                  </span>
                ))}
              </div>

              <div className="space-y-10">
                <div>
                  <h4 className="text-zinc-500 text-[10px] uppercase font-black mb-4 flex items-center gap-2 opacity-50 tracking-[0.3em]">
                    <div className="w-1 h-1 bg-[#E50914] rounded-full" /> TAVSIF
                  </h4>
                  <p className="text-zinc-300 leading-relaxed text-sm md:text-lg font-medium">
                    {movie.overview || "Ushbu film uchun tavsif mavjud emas."}
                  </p>
                </div>

                {/* Images Gallery */}
                {images.length > 0 && (
                  <div>
                    <h4 className="text-zinc-500 text-[10px] uppercase font-black mb-4 flex items-center gap-2 opacity-50 tracking-[0.3em]">
                      <div className="w-1 h-1 bg-[#E50914] rounded-full" /> KADRLAR
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                       {images.map((img, idx) => (
                         <div key={idx} className="aspect-video rounded-xl overflow-hidden border border-white/5 group">
                            <img 
                              src={getFullImageUrl(img.file_path, 'w500')} 
                              alt="Kadr" 
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                            />
                         </div>
                       ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  {trailerKey ? (
                    <a
                      href={`https://www.youtube.com/watch?v=${trailerKey}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 bg-white text-black py-5 rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-zinc-200 transition-all uppercase text-[10px] tracking-[0.2em] shadow-xl shadow-white/5"
                    >
                      <Play className="w-5 h-5 fill-current" />
                      TIZERNI KO'RISH
                    </a>
                  ) : (
                    <button disabled className="flex-1 bg-zinc-900 text-zinc-600 py-5 rounded-2xl font-black flex items-center justify-center gap-3 cursor-not-allowed uppercase text-[10px] tracking-[0.2em] border border-white/5">
                       TIZER MAVJUD EMAS
                    </button>
                  )}
                  
                  <button
                    onClick={() => onToggleFavorite(movie)}
                    className={cn(
                      "flex-1 py-5 rounded-2xl font-black border flex items-center justify-center gap-3 transition-all uppercase text-[10px] tracking-[0.2em]",
                      isFavorite 
                        ? "bg-[#E50914] border-[#E50914] text-white shadow-xl shadow-[#E50914]/20" 
                        : "bg-white/5 border-white/10 text-white hover:bg-white/10"
                    )}
                  >
                    <Heart className={cn("w-5 h-5", isFavorite && "fill-current")} />
                    {isFavorite ? "RO'YXATDA BOR" : "RO'YXATGA QO'SHISH"}
                  </button>
                </div>
              </div>
              
              <div className="mt-16 grid grid-cols-2 gap-8 border-t border-white/5 pt-10">
                <div>
                  <h4 className="text-zinc-600 text-[10px] uppercase font-black mb-2 tracking-[0.2em]">CHIQISH VAQTI</h4>
                  <p className="text-sm font-bold flex items-center gap-3 text-white">
                    <Calendar className="w-4 h-4 text-[#E50914]" />
                    {new Date(movie.release_date).toLocaleDateString('uz-UZ', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>
                <div>
                  <h4 className="text-zinc-600 text-[10px] uppercase font-black mb-2 tracking-[0.2em]">DAVOMIYLIGI</h4>
                  <p className="text-sm font-bold flex items-center gap-3 text-white">
                    <Clock className="w-4 h-4 text-[#E50914]" />
                    {details?.runtime ? `${details.runtime} daqiqa` : 'Noma\'lum'}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
