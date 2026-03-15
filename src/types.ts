export interface User {
  id: number;
  name: string;
  email: string;
}

export interface Pitch {
  id: number;
  name: string;
  location: string;
  price_per_hour: number;
}

export interface Slot {
  id: number;
  pitch_id: number;
  start_time: string;
  end_time: string;
  status: 'available' | 'booked' | 'reserved';
  reservedBy?: number | null;
}

export interface Booking {
  id: number;
  user_id: number;
  pitch_id: number;
  slot_id: number;
  booking_date: string;
  status: string;
  created_at: string;
  pitch_name: string;
  start_time: string;
  end_time: string;
}
