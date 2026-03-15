import React from 'react';
import { Trophy, LogOut } from 'lucide-react';
import { User } from '../../types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface HeaderProps {
  user: User | null;
  view: 'pitches' | 'bookings';
  setView: (view: 'pitches' | 'bookings') => void;
  onLogout: () => void;
  onLogoClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ user, view, setView, onLogout, onLogoClick }) => {
  return (
    <header className="border-b border-black bg-white sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={onLogoClick}>
          <Trophy className="w-6 h-6" />
          <span className="font-bold tracking-tighter uppercase italic">PitchPerfect</span>
        </div>

        <nav className="flex items-center gap-8">
          <button 
            onClick={() => setView('pitches')}
            className={cn("text-xs font-mono uppercase tracking-widest", view === 'pitches' ? "font-bold border-b-2 border-black" : "opacity-50")}
          >
            Pitches
          </button>
          <button 
            onClick={() => setView('bookings')}
            className={cn("text-xs font-mono uppercase tracking-widest", view === 'bookings' ? "font-bold border-b-2 border-black" : "opacity-50")}
          >
            My Bookings
          </button>
        </nav>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex flex-col items-end">
            <span className="text-xs font-bold uppercase">{user?.name}</span>
            <span className="text-[10px] font-mono opacity-50">{user?.email}</span>
          </div>
          <button onClick={onLogout} className="p-2 hover:bg-black hover:text-white border border-transparent hover:border-black transition-all">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};
