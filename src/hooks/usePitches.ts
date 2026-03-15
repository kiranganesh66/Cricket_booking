import { useState, useEffect } from 'react';
import { api } from '../api';
import { Pitch } from '../types';

export const usePitches = (isAuthenticated: boolean) => {
  const [pitches, setPitches] = useState<Pitch[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchPitches = async () => {
    setLoading(true);
    try {
      const data = await api.get('/pitches');
      setPitches(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchPitches();
    }
  }, [isAuthenticated]);

  return { pitches, loading, refetch: fetchPitches };
};
