import { useState, useEffect } from 'react';
import { Search, Bell, User, Menu, X, Heart, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '../lib/utils';

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Bosh sahifa', path: '/' },
    { name: 'Yoqtirganlar', path: '/favorites', icon: Heart },
    { name: 'Tavsiyalar', path: '/recommendations', icon: Sparkles },
  ];

  return (
    <nav className={cn(
      "fixed top-0 inset-x-0 z-50 transition-colors duration-300 px-6 md:px-12 py-4 flex items-center justify-between",
      isScrolled ? "bg-black/90 backdrop-blur-md border-b border-white/5" : "bg-gradient-to-b from-black/80 to-transparent"
    )}>
      <div className="flex items-center gap-10">
        <Link to="/" className="text-[#E50914] font-black text-3xl tracking-tighter hover:opacity-90 transition-opacity">
          MOVIEMIND
        </Link>
        
        <div className="hidden lg:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={cn(
                "text-xs font-bold uppercase tracking-widest transition-colors hover:text-white",
                location.pathname === link.path ? "text-white" : "text-zinc-400"
              )}
            >
              {link.name}
            </Link>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="hidden md:flex items-center relative group">
          <Search className="absolute left-3 w-4 h-4 text-zinc-500 group-focus-within:text-white" />
          <input 
            type="text" 
            placeholder="Kino qidirish..." 
            className="bg-black/50 border border-white/10 text-xs rounded-full py-1.5 pl-10 pr-4 w-48 lg:w-64 focus:outline-none focus:border-white/30 transition-all text-white"
          />
        </div>
        <button className="text-white hover:opacity-70 transition-opacity">
          <Bell className="w-5 h-5" />
          <span className="absolute -top-1 -right-1 bg-[#E50914] text-[8px] font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center">2</span>
        </button>
        <div className="w-8 h-8 rounded bg-[#E50914] flex items-center justify-center text-white cursor-pointer overflow-hidden shadow-lg shadow-brand/20 font-bold text-xs uppercase">
           A
        </div>
        <button 
          className="lg:hidden text-white"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 right-0 bg-zinc-950 border-t border-zinc-900 p-4 flex flex-col gap-4 lg:hidden shadow-2xl"
          >
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={cn(
                  "p-3 rounded-lg flex items-center gap-3 font-medium",
                  location.pathname === link.path ? "bg-zinc-900 text-white" : "text-zinc-400 hover:bg-zinc-900"
                )}
              >
                {link.icon && <link.icon size={20} />}
                {link.name}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
