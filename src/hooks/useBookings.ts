import { useState, useEffect } from 'react';
import { api } from '../api';
import { Booking } from '../types';

export const useBookings = (isAuthenticated: boolean) => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const data = await api.get('/my-bookings');
      setBookings(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchBookings();
    }
  }, [isAuthenticated]);

  return { bookings, loading, refetch: fetchBookings };
};
