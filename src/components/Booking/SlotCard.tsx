import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import { Slot } from '../../types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SlotCardProps {
  slot: Slot;
  userId?: number;
  isSelected: boolean;
  disabled: boolean;
  onReserve: (slotId: number) => void;
}

export const SlotCard: React.FC<SlotCardProps> = ({ slot, userId, isSelected, disabled, onReserve }) => {
  const isReservedByMe = slot.reservedBy === userId;
  const isReservedByOthers = slot.status === 'reserved' && !isReservedByMe;
  const isBooked = slot.status === 'booked';

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onReserve(slot.id)}
      className={cn(
        "relative p-4 border transition-all text-left group",
        isBooked ? "bg-black text-white/50 cursor-not-allowed" : 
        isReservedByOthers ? "bg-gray-100 text-black/30 border-dashed cursor-not-allowed" :
        isSelected ? "bg-black text-white border-black" :
        "bg-white border-black/20 hover:border-black hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
      )}
    >
      <span className="block text-xs font-mono uppercase opacity-50 mb-1">
        {isBooked ? 'Booked' : isReservedByOthers ? 'Reserved' : isSelected ? 'Selected' : 'Available'}
      </span>
      <span className="block font-bold text-lg">{slot.start_time}</span>
      <span className="block text-[10px] font-mono">{slot.end_time}</span>
      
      {isSelected && (
        <motion.div 
          layoutId="check"
          className="absolute top-2 right-2"
        >
          <CheckCircle2 className="w-4 h-4 text-white" />
        </motion.div>
      )}
    </button>
  );
};
