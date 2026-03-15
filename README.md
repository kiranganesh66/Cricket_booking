# PitchPerfect - Cricket Pitch Booking System

A full-stack real-time cricket pitch booking platform.

## Features
- **Real-time Availability**: Instant updates via Socket.io when slots are reserved or booked.
- **Temporary Reservations**: Slots are held for 2 minutes during the booking process.
- **Concurrency Control**: Database-level unique constraints and transactions prevent double bookings.
- **Secure Auth**: JWT-based authentication with password hashing.
- **Responsive UI**: Built with React, Tailwind CSS, and Framer Motion.

## Tech Stack
- **Frontend**: React, Tailwind CSS, Socket.io-client, Lucide React, Framer Motion.
- **Backend**: Node.js, Express, Socket.io, JWT, Bcrypt.
- **Database**: SQLite (ACID compliant).

## Setup Instructions
1. Install dependencies: `npm install`
2. Start the development server: `npm run dev`
3. The application will be available at `http://localhost:3000`.

## Database Schema
- `users`: User profiles and credentials.
- `pitches`: Available cricket grounds.
- `slots`: Hourly time slots for each pitch.
- `bookings`: Confirmed reservations.
- `reservations`: Temporary 2-minute locks on slots.

## Concurrency Strategy
We use **Database Transactions** and **Unique Constraints**. 
- The `bookings` table has a unique index on `(pitch_id, slot_id, booking_date)`.
- The confirmation process is wrapped in a transaction that verifies the reservation still exists before creating the booking.
