import React from 'react';
import { ChevronLeft, Calendar, Clock } from 'lucide-react';
import { motion } from 'motion/react';
import { format, addDays, startOfToday } from 'date-fns';
import { Pitch, Slot, User } from '../../types';
import { SlotCard } from '../Booking/SlotCard';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface PitchDetailsProps {
  pitch: Pitch;
  user: User | null;
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;
  slots: Slot[];
  reservation: { slotId: number; expiresAt: string } | null;
  onBack: () => void;
  onReserve: (slotId: number) => void;
  onConfirm: () => void;
  loading: boolean;
}

export const PitchDetails: React.FC<PitchDetailsProps> = ({
  pitch,
  user,
  selectedDate,
  setSelectedDate,
  slots,
  reservation,
  onBack,
  onReserve,
  onConfirm,
  loading
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Sidebar: Pitch Info & Date Picker */}
      <div className="lg:col-span-4 space-y-6">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-mono uppercase opacity-50 hover:opacity-100"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Pitches
        </button>

        <div className="bg-white border border-black p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <h2 className="text-2xl font-bold uppercase mb-2">{pitch.name}</h2>
          <p className="text-sm opacity-70 mb-6">{pitch.location}</p>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between py-2 border-b border-black/10">
              <span className="text-xs font-mono uppercase opacity-50">Price</span>
              <span className="font-bold">₹{pitch.price_per_hour}/hr</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-black/10">
              <span className="text-xs font-mono uppercase opacity-50">Surface</span>
              <span className="font-bold">Professional Turf</span>
            </div>
          </div>
        </div>

        <div className="bg-white border border-black p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-mono uppercase font-bold">Select Date</span>
            <Calendar className="w-4 h-4" />
          </div>
          <div className="grid grid-cols-4 gap-2">
            {[...Array(8)].map((_, i) => {
              const date = addDays(startOfToday(), i);
              const isSelected = format(date, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedDate(date)}
                  className={cn(
                    "flex flex-col items-center p-2 border transition-all",
                    isSelected ? "bg-black text-white border-black" : "bg-white border-black/20 hover:border-black"
                  )}
                >
                  <span className="text-[10px] font-mono uppercase">{format(date, 'EEE')}</span>
                  <span className="text-sm font-bold">{format(date, 'd')}</span>
                </button>
              );
            })}
          </div>
        </div>

        {reservation && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-black text-white p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)]"
          >
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-yellow-400" />
              <span className="text-sm font-bold uppercase">Temporary Reservation</span>
            </div>
            <p className="text-xs font-mono opacity-70 mb-6">
              Slot reserved for 2 minutes. Please confirm your booking before it expires.
            </p>
            <button 
              onClick={onConfirm}
              disabled={loading}
              className="w-full bg-white text-black p-3 font-bold uppercase tracking-widest hover:bg-yellow-400 transition-colors disabled:opacity-50"
            >
              {loading ? 'Confirming...' : 'Confirm Booking'}
            </button>
          </motion.div>
        )}
      </div>

      {/* Main: Slots Grid */}
      <div className="lg:col-span-8">
        <div className="bg-white border border-black p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-serif italic">Available Slots</h3>
              <p className="text-[10px] font-mono uppercase opacity-50">
                For {format(selectedDate, 'MMMM do, yyyy')}
              </p>
            </div>
            <div className="flex gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 border border-black bg-white"></div>
                <span className="text-[10px] font-mono uppercase">Available</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-black"></div>
                <span className="text-[10px] font-mono uppercase">Booked</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {slots.map(slot => (
              <SlotCard 
                key={slot.id}
                slot={slot}
                userId={user?.id}
                isSelected={reservation?.slotId === slot.id}
                disabled={slot.status === 'booked' || (slot.status === 'reserved' && slot.reservedBy !== user?.id)}
                onReserve={onReserve}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
