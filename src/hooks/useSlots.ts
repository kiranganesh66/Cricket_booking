import { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import { io, Socket } from 'socket.io-client';
import { api } from '../api';
import { Slot } from '../types';

export const useSlots = (pitchId: number | null, date: Date, userId?: number) => {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [reservation, setReservation] = useState<{ slotId: number; expiresAt: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchSlots = useCallback(async () => {
    if (!pitchId) return;
    setLoading(true);
    try {
      const dateStr = format(date, 'yyyy-MM-dd');
      const data = await api.get(`/slots?pitchId=${pitchId}&date=${dateStr}`);
      setSlots(data);
      
      const myReservation = data.find((s: any) => s.isMine);
      if (myReservation) {
        setReservation({ slotId: myReservation.id, expiresAt: '' });
      } else {
        setReservation(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [pitchId, date]);

  useEffect(() => {
    fetchSlots();
  }, [fetchSlots]);

  useEffect(() => {
    const socket = io();
    
    const handleUpdate = (data?: { pitchId: number; date: string }) => {
      // Only refetch if the update is for the current pitch and date
      // or if it's a global update (no data)
      if (!data || (data.pitchId === pitchId && data.date === format(date, 'yyyy-MM-dd'))) {
        fetchSlots();
      }
    };

    socket.on('slot_update', handleUpdate);
    socket.on('slot_update_all', () => fetchSlots());

    return () => {
      socket.off('slot_update', handleUpdate);
      socket.off('slot_update_all');
      socket.close();
    };
  }, [fetchSlots, pitchId, date]);

  const reserveSlot = async (slotId: number) => {
    if (!pitchId) return;
    try {
      const dateStr = format(date, 'yyyy-MM-dd');
      const data = await api.post('/reserve-slot', { pitchId, slot_id: slotId, date: dateStr });
      setReservation({ slotId, expiresAt: data.expiresAt });
      fetchSlots();
      return data;
    } catch (err: any) {
      throw err;
    }
  };

  const confirmBooking = async () => {
    if (!reservation || !pitchId) return;
    try {
      const dateStr = format(date, 'yyyy-MM-dd');
      await api.post('/confirm-booking', { 
        pitchId, 
        slot_id: reservation.slotId, 
        date: dateStr 
      });
      setReservation(null);
      fetchSlots();
    } catch (err: any) {
      throw err;
    }
  };

  return { 
    slots, 
    reservation, 
    loading, 
    reserveSlot, 
    confirmBooking, 
    setReservation,
    refetch: fetchSlots 
  };
};
