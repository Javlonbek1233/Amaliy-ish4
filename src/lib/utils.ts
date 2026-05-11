import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString: string) {
  if (!dateString) return 'Noma\'lum';
  return new Date(dateString).getFullYear().toString();
}

export function getFullImageUrl(path: string | null, size: string = 'w500') {
  if (!path) return 'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&q=80&w=500';
  return `https://image.tmdb.org/t/p/${size}${path}`;
}
