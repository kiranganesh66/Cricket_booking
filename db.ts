import Database from 'better-sqlite3';
import path from 'path';

const db = new Database('cricket_booking.db');

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Initialize schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS pitches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    location TEXT NOT NULL,
    price_per_hour INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS slots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pitch_id INTEGER NOT NULL,
    start_time TEXT NOT NULL, -- Format: HH:mm
    end_time TEXT NOT NULL,   -- Format: HH:mm
    FOREIGN KEY (pitch_id) REFERENCES pitches (id)
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    pitch_id INTEGER NOT NULL,
    slot_id INTEGER NOT NULL,
    booking_date TEXT NOT NULL, -- Format: YYYY-MM-DD
    status TEXT DEFAULT 'confirmed', -- 'confirmed', 'cancelled'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id),
    FOREIGN KEY (pitch_id) REFERENCES pitches (id),
    FOREIGN KEY (slot_id) REFERENCES slots (id),
    UNIQUE(pitch_id, slot_id, booking_date) -- Prevent double booking at DB level
  );

  CREATE TABLE IF NOT EXISTS reservations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    pitch_id INTEGER NOT NULL,
    slot_id INTEGER NOT NULL,
    booking_date TEXT NOT NULL,
    expires_at DATETIME NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users (id),
    FOREIGN KEY (pitch_id) REFERENCES pitches (id),
    FOREIGN KEY (slot_id) REFERENCES slots (id),
    UNIQUE(pitch_id, slot_id, booking_date) -- Prevent multiple reservations for same slot
  );
`);

// Seed initial pitches if empty
const pitchCount = db.prepare('SELECT COUNT(*) as count FROM pitches').get() as { count: number };
if (pitchCount.count === 0) {
  const insertPitch = db.prepare('INSERT INTO pitches (name, location, price_per_hour) VALUES (?, ?, ?)');
  insertPitch.run('Turf Ground', 'Main Stadium Area', 1500);
  insertPitch.run('Box Cricket', 'Indoor Sports Complex', 800);
  insertPitch.run('Indoor Nets', 'Training Wing', 500);

  // Seed slots (6:00 AM to 10:00 PM)
  const pitches = db.prepare('SELECT id FROM pitches').all() as { id: number }[];
  const insertSlot = db.prepare('INSERT INTO slots (pitch_id, start_time, end_time) VALUES (?, ?, ?)');
  
  pitches.forEach(pitch => {
    for (let hour = 6; hour < 22; hour++) {
      const start = `${hour.toString().padStart(2, '0')}:00`;
      const end = `${(hour + 1).toString().padStart(2, '0')}:00`;
      insertSlot.run(pitch.id, start, end);
    }
  });
}

export default db;
