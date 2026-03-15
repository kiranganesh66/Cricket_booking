import React from 'react';
import { Header } from './Header';
import { User } from '../../types';

interface LayoutProps {
  user: User | null;
  view: 'pitches' | 'bookings';
  setView: (view: 'pitches' | 'bookings') => void;
  onLogout: () => void;
  onLogoClick: () => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ 
  user, 
  view, 
  setView, 
  onLogout, 
  onLogoClick, 
  children 
}) => {
  return (
    <div className="min-h-screen bg-[#E4E3E0] text-black font-sans">
      <Header 
        user={user} 
        view={view} 
        setView={setView} 
        onLogout={onLogout} 
        onLogoClick={onLogoClick} 
      />
      <main className="max-w-7xl mx-auto p-4 md:p-8">
        {children}
      </main>
    </div>
  );
};
