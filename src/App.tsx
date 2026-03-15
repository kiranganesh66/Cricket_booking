import React, { useState } from 'react';
import { startOfToday } from 'date-fns';
import { Calendar } from 'lucide-react';
import { AuthForm } from './components/Auth/AuthForm';
import { Layout } from './components/Layout/Layout';
import { PitchCard } from './components/Pitch/PitchCard';
import { PitchDetails } from './components/Pitch/PitchDetails';
import { BookingCard } from './components/Booking/BookingCard';
import { useAuth } from './hooks/useAuth';
import { usePitches } from './hooks/usePitches';
import { useSlots } from './hooks/useSlots';
import { useBookings } from './hooks/useBookings';
import { Pitch } from './types';

export default function App() {
  const { user, token, login, logout, isAuthenticated } = useAuth();
  const [view, setView] = useState<'pitches' | 'bookings'>('pitches');
  const [selectedPitch, setSelectedPitch] = useState<Pitch | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(startOfToday());
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { pitches } = usePitches(isAuthenticated);
  const { bookings, refetch: refetchBookings } = useBookings(isAuthenticated);
  const { 
    slots, 
    reservation, 
    reserveSlot, 
    confirmBooking, 
    setReservation 
  } = useSlots(selectedPitch?.id || null, selectedDate, user?.id);

  const handleReserve = async (slotId: number) => {
    setError(null);
    try {
      await reserveSlot(slotId);
    } catch (err: any) {
      setError(err.error || 'Failed to reserve slot');
    }
  };

  const handleConfirm = async () => {
    setLoading(true);
    setError(null);
    try {
      await confirmBooking();
      await refetchBookings();
      setView('bookings');
      alert('Booking confirmed successfully! You can view it in My Bookings.');
    } catch (err: any) {
      setError(err.error || 'Failed to confirm booking');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return <AuthForm onSuccess={login} />;
  }

  return (
    <Layout 
      user={user} 
      view={view} 
      setView={setView} 
      onLogout={logout}
      onLogoClick={() => { setView('pitches'); setSelectedPitch(null); }}
    >
      {view === 'pitches' && !selectedPitch && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-3 mb-4">
            <h2 className="text-3xl font-serif italic mb-2">Select a Pitch</h2>
            <p className="text-sm font-mono opacity-50 uppercase">Available grounds for your next match</p>
          </div>
          {pitches.map(pitch => (
            <PitchCard 
              key={pitch.id} 
              pitch={pitch} 
              onClick={() => setSelectedPitch(pitch)} 
            />
          ))}
        </div>
      )}

      {view === 'pitches' && selectedPitch && (
        <PitchDetails 
          pitch={selectedPitch}
          user={user}
          selectedDate={selectedDate}
          setSelectedDate={(date) => { setSelectedDate(date); setReservation(null); }}
          slots={slots}
          reservation={reservation}
          onBack={() => { setSelectedPitch(null); setReservation(null); }}
          onReserve={handleReserve}
          onConfirm={handleConfirm}
          loading={loading}
        />
      )}

      {view === 'bookings' && (
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-serif italic mb-8">My Bookings</h2>
          <div className="space-y-4">
            {bookings.length === 0 ? (
              <div className="bg-white border border-black p-12 text-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <Calendar className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p className="font-mono uppercase opacity-50">No bookings found</p>
                <button 
                  onClick={() => setView('pitches')}
                  className="mt-4 text-xs font-bold uppercase underline"
                >
                  Go book a pitch
                </button>
              </div>
            ) : (
              bookings.map(booking => (
                <BookingCard key={booking.id} booking={booking} />
              ))
            )}
          </div>
        </div>
      )}
    </Layout>
  );
}
