import React from 'react';
import { Clock, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import { format } from 'date-fns';
import { Booking } from '../../types';

interface BookingCardProps {
  booking: Booking;
}

export const BookingCard: React.FC<BookingCardProps> = ({ booking }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-white border border-black p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col md:flex-row md:items-center justify-between gap-6"
    >
      <div className="flex items-center gap-6">
        <div className="bg-black text-white p-4 flex flex-col items-center justify-center min-w-[80px]">
          <span className="text-[10px] font-mono uppercase">{format(new Date(booking.booking_date), 'MMM')}</span>
          <span className="text-2xl font-bold">{format(new Date(booking.booking_date), 'dd')}</span>
        </div>
        <div>
          <h3 className="text-xl font-bold uppercase">{booking.pitch_name}</h3>
          <div className="flex items-center gap-4 mt-1 text-sm opacity-70">
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {booking.start_time} - {booking.end_time}
            </div>
            <div className="flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              Confirmed
            </div>
          </div>
        </div>
      </div>
      <div className="flex flex-col items-end">
        <span className="text-[10px] font-mono uppercase opacity-50">Booking ID</span>
        <span className="font-mono font-bold">#BK-{booking.id.toString().padStart(5, '0')}</span>
      </div>
    </motion.div>
  );
};
