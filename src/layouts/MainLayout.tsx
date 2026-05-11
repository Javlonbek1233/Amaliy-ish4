import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar';

export function MainLayout() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#e5e5e5] selection:bg-[#E50914] selection:text-white">
      <Navbar />
      <main className="pt-28 pb-12">
        <Outlet />
      </main>
      
      <footer className="border-t border-white/5 py-12 px-6 md:px-12 mt-20 bg-black/30">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex flex-col gap-2">
            <h2 className="text-[#E50914] font-black text-2xl tracking-tighter">MOVIEMIND</h2>
            <p className="text-zinc-500 text-[10px] uppercase tracking-widest font-bold">
              © 2024 MOVIEMIND AI PLATFORM
            </p>
          </div>
          
          <div className="flex gap-8 text-zinc-500 text-[10px] uppercase tracking-widest font-bold">
            <a href="#" className="hover:text-white transition-colors">Biz haqimizda</a>
            <a href="#" className="hover:text-white transition-colors">Yordam</a>
            <a href="#" className="hover:text-white transition-colors">Maxfiylik</a>
            <a href="#" className="hover:text-white transition-colors">Shartlar</a>
          </div>

          <div className="flex items-center gap-4 text-[10px] uppercase tracking-widest text-zinc-500">
            <span className="flex items-center text-[#4ade80]">
              <span className="w-1.5 h-1.5 bg-[#4ade80] rounded-full mr-2"></span> 
              TMDB API ULANISHI FAOL
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
