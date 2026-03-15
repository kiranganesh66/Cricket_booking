import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import db from './db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'cricket-booking-secret-key';
const PORT = 3000;

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST']
    }
  });

  app.use(cors());
  app.use(express.json());

  // --- Middleware ---
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ error: 'Unauthorized' });

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) return res.status(403).json({ error: 'Forbidden' });
      req.user = user;
      next();
    });
  };

  // --- Auth Routes ---
  app.post('/api/auth/register', async (req, res) => {
    const { name, email, password } = req.body;
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const result = db.prepare('INSERT INTO users (name, email, password) VALUES (?, ?, ?)').run(name, email, hashedPassword);
      const token = jwt.sign({ id: result.lastInsertRowid, email, name }, JWT_SECRET);
      res.json({ token, user: { id: result.lastInsertRowid, name, email } });
    } catch (error: any) {
      res.status(400).json({ error: error.message.includes('UNIQUE') ? 'Email already exists' : 'Registration failed' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as any;
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET);
    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  });

  // --- Pitch & Slot Routes ---
  app.get('/api/pitches', (req, res) => {
    const pitches = db.prepare('SELECT * FROM pitches').all();
    res.json(pitches);
  });

  app.get('/api/slots', authenticateToken, (req: any, res) => {
    const { pitchId, date } = req.query;
    if (!pitchId || !date) return res.status(400).json({ error: 'Missing pitchId or date' });

    const userId = req.user.id;
    const pId = parseInt(pitchId as string);

    // Get all slots for the pitch
    const allSlots = db.prepare('SELECT * FROM slots WHERE pitch_id = ?').all(pId) as any[];

    // Get booked slots for the date
    const bookedSlots = db.prepare(`SELECT slot_id FROM bookings WHERE pitch_id = ? AND booking_date = ? AND status = 'confirmed'`).all(pId, date) as any[];
    const bookedIds = new Set(bookedSlots.map(s => s.slot_id));

    // Get active reservations
    const now = new Date().toISOString();
    const reservations = db.prepare('SELECT slot_id, user_id FROM reservations WHERE pitch_id = ? AND booking_date = ? AND expires_at > ?').all(pId, date, now) as any[];
    const reservationMap = new Map(reservations.map(r => [r.slot_id, r.user_id]));

    const slotsWithStatus = allSlots.map(slot => {
      let status = 'available';
      const reservedBy = reservationMap.get(slot.id);
      
      if (bookedIds.has(slot.id)) status = 'booked';
      else if (reservedBy) status = 'reserved';
      
      return {
        ...slot,
        status,
        reservedBy: reservedBy || null,
        isMine: reservedBy === userId
      };
    });

    res.json(slotsWithStatus);
  });

  // --- Booking Routes ---
  app.post('/api/reserve-slot', authenticateToken, (req: any, res) => {
    const { pitchId, slot_id, date } = req.body;
    const userId = req.user.id;
    const expiresAt = new Date(Date.now() + 2 * 60 * 1000).toISOString(); // 2 minutes

    const reserveTransaction = db.transaction(() => {
      // 1. Remove any EXISTING reservation this user has for this pitch and date
      db.prepare('DELETE FROM reservations WHERE user_id = ? AND pitch_id = ? AND booking_date = ?')
        .run(userId, pitchId, date);

      // 2. Cleanup expired reservations 
      db.prepare('DELETE FROM reservations WHERE pitch_id = ? AND slot_id = ? AND booking_date = ? AND expires_at < ?')
        .run(pitchId, slot_id, date, new Date().toISOString());

      // 3. Check if already booked (confirmed)
      const existingBooking = db.prepare(`
        SELECT id FROM bookings 
        WHERE pitch_id = ? AND slot_id = ? AND booking_date = ? AND status = 'confirmed'
      `).get(pitchId, slot_id, date);
      
      if (existingBooking) {
        throw new Error('Slot already booked');
      }

      // 4. Check for active reservation by someone else
      const existingReservation = db.prepare(`
        SELECT user_id FROM reservations 
        WHERE pitch_id = ? AND slot_id = ? AND booking_date = ? AND expires_at > ?
      `).get(pitchId, slot_id, date, new Date().toISOString());

      if (existingReservation) {
        throw new Error('Slot already reserved by someone else');
      }

      // 5. Create new reservation
      db.prepare(`
        INSERT INTO reservations (user_id, pitch_id, slot_id, booking_date, expires_at) 
        VALUES (?, ?, ?, ?, ?)
      `).run(userId, pitchId, slot_id, date, expiresAt);
    });

    try {
      reserveTransaction();
      // Notify others about the update
      io.emit('slot_update', { pitchId, date });
      res.json({ success: true, expiresAt });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.post('/api/confirm-booking', authenticateToken, (req: any, res) => {
    const { pitchId, slot_id, date } = req.body;
    const userId = req.user.id;

    const transaction = db.transaction(() => {
      // Verify reservation exists for this user
      const reservation = db.prepare('SELECT id FROM reservations WHERE user_id = ? AND pitch_id = ? AND slot_id = ? AND booking_date = ? AND expires_at > ?')
        .get(userId, pitchId, slot_id, date, new Date().toISOString());

      if (!reservation) throw new Error('Reservation expired or invalid');

      // Create booking
      db.prepare('INSERT INTO bookings (user_id, pitch_id, slot_id, booking_date) VALUES (?, ?, ?, ?)').run(userId, pitchId, slot_id, date);

      // Remove reservation
      db.prepare('DELETE FROM reservations WHERE id = ?').run((reservation as any).id);
    });

    try {
      transaction();
      io.emit('slot_update', { pitchId, date });
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.get('/api/my-bookings', authenticateToken, (req: any, res) => {
    const bookings = db.prepare(`
      SELECT b.*, p.name as pitch_name, s.start_time, s.end_time 
      FROM bookings b
      JOIN pitches p ON b.pitch_id = p.id
      JOIN slots s ON b.slot_id = s.id
      WHERE b.user_id = ?
      ORDER BY b.booking_date DESC, s.start_time DESC
    `).all(req.user.id);
    res.json(bookings);
  });

  // --- Vite Integration ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(process.cwd(), 'dist', 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  // Background task to cleanup expired reservations
  setInterval(() => {
    const now = new Date().toISOString();
    const result = db.prepare('DELETE FROM reservations WHERE expires_at < ?').run(now);
    if (result.changes > 0) {
      io.emit('slot_update_all');
    }
  }, 30000);
}

startServer();
