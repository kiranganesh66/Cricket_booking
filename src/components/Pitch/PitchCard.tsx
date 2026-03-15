import React from 'react';
import { MapPin, Clock, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { Pitch } from '../../types';

interface PitchCardProps {
  pitch: Pitch;
  onClick: () => void;
}

export const PitchCard: React.FC<PitchCardProps> = ({ pitch, onClick }) => {
  return (
    <motion.div 
      whileHover={{ y: -4 }}
      onClick={onClick}
      className="bg-white border border-black p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] cursor-pointer group"
    >
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-xl font-bold uppercase tracking-tight">{pitch.name}</h3>
        <span className="bg-black text-white text-[10px] font-mono px-2 py-1">ID: {pitch.id}</span>
      </div>
      <div className="space-y-2 mb-6">
        <div className="flex items-center gap-2 text-sm opacity-70">
          <MapPin className="w-4 h-4" />
          {pitch.location}
        </div>
        <div className="flex items-center gap-2 text-sm font-bold">
          <Clock className="w-4 h-4" />
          ₹{pitch.price_per_hour}/hour
        </div>
      </div>
      <div className="flex items-center justify-between pt-4 border-t border-black/10 group-hover:border-black transition-colors">
        <span className="text-xs font-mono uppercase font-bold">View Availability</span>
        <ChevronRight className="w-4 h-4" />
      </div>
    </motion.div>
  );
};
