# Cricket Pitch Booking System - Architecture

## 1. Slot Race Condition
**Question:** How does the system ensure two users cannot book the same slot?

**Answer:**
The system employs a multi-layered approach to prevent race conditions:
1.  **Database Unique Constraints:** The `bookings` table has a composite unique constraint on `(pitch_id, slot_id, booking_date)`. This is the final source of truth and prevents any duplicate entries at the storage level.
2.  **Database Transactions:** The booking confirmation logic is wrapped in an ACID-compliant SQLite transaction. This ensures that the check for a valid reservation and the creation of a booking happen atomically.
3.  **Reservation Lock:** Before a booking is confirmed, a user must first "reserve" the slot. The `reservations` table also has a unique constraint on the slot/date, acting as a distributed lock.

## 2. Temporary Reservation
**Question:** How does the system handle 2-minute slot reservation?

**Answer:**
1.  **Reservation Table:** When a user selects a slot, an entry is created in the `reservations` table with an `expires_at` timestamp set to `now + 2 minutes`.
2.  **Validation:** Every time slots are fetched or a booking is attempted, the system checks if the reservation is still valid (`expires_at > now`).
3.  **Cleanup:** 
    *   **Lazy Cleanup:** Expired reservations are deleted whenever a new reservation is attempted.
    *   **Active Cleanup:** A background `setInterval` runs every 30 seconds on the server to purge expired reservations and notify clients via Socket.io.

## 3. Scalability
**Question:** What changes are needed if 10,000 users check availability simultaneously?

**Answer:**
1.  **Read Replicas:** Use a database like PostgreSQL with read replicas to handle high query volume for slot availability.
2.  **Caching:** Implement Redis to cache slot availability for specific dates. Since availability changes frequently, we would use a short TTL or event-driven cache invalidation.
3.  **Load Balancing:** Deploy multiple instances of the application behind a load balancer (e.g., Nginx or AWS ALB).
4.  **Database Optimization:** Ensure proper indexing on `pitch_id`, `slot_id`, and `booking_date`.

## 4. Socket Scaling
**Question:** How would you scale Socket.io across multiple servers?

**Answer:**
1.  **Redis Adapter:** Use the `@socket.io/redis-adapter`. This allows multiple Socket.io server instances to broadcast events to each other via Redis Pub/Sub. When one server emits a `slot_update`, Redis ensures all other servers broadcast it to their connected clients.
2.  **Sticky Sessions:** Configure the load balancer to use sticky sessions (session affinity). This is required because Socket.io starts with HTTP long-polling before upgrading to WebSockets, and the initial handshake must hit the same server.
