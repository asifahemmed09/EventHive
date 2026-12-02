import { Pool } from "pg";
import config from "./env";

export const pool = new Pool({
  connectionString: config.database_url,
});

export const initDB = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users(
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL CHECK (length(btrim(name)) > 0),
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'attendee' CHECK (role IN ('attendee', 'organizer')),
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS events (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL CHECK (length(btrim(title)) > 0),
      description TEXT NOT NULL CHECK (length(btrim(description)) > 0),
      category VARCHAR(100) NOT NULL CHECK (length(btrim(category)) > 0),
      date TIMESTAMP NOT NULL,
      location VARCHAR(500) NOT NULL CHECK (length(btrim(location)) > 0),
      total_seats INTEGER NOT NULL CHECK (total_seats > 0),
      available_seats INTEGER NOT NULL CHECK (available_seats >= 0 AND available_seats <= total_seats),
      price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
      organizer_id INT NOT NULL REFERENCES users(id),
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS bookings(
      id SERIAL PRIMARY KEY,
      event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      attendee_id INT NOT NULL REFERENCES users(id),
      tickets_booked INTEGER NOT NULL CHECK (tickets_booked > 0),
      total_price NUMERIC(10,2) NOT NULL CHECK (total_price >= 0),
      status VARCHAR(20) NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE OR REPLACE FUNCTION set_booking_total_price()
    RETURNS TRIGGER AS $$
    BEGIN
      SELECT price * NEW.tickets_booked
      INTO NEW.total_price
      FROM events
      WHERE id = NEW.event_id;

      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql
  `);

  await pool.query(`
    DROP TRIGGER IF EXISTS set_booking_total_price ON bookings
  `);
  await pool.query(`
    CREATE TRIGGER set_booking_total_price
    BEFORE INSERT ON bookings
    FOR EACH ROW
    EXECUTE FUNCTION set_booking_total_price()
  `);

  await pool.query(`
    ALTER TABLE events DROP CONSTRAINT IF EXISTS events_organizer_id_key
  `);

  await pool.query(`
    CREATE OR REPLACE FUNCTION set_updated_at()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = NOW();
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql
  `);

  await pool.query(`
    DROP TRIGGER IF EXISTS set_users_updated_at ON users
  `);
  await pool.query(`
    CREATE TRIGGER set_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at()
  `);

  await pool.query(`
    DROP TRIGGER IF EXISTS set_events_updated_at ON events
  `);
  await pool.query(`
    CREATE TRIGGER set_events_updated_at
    BEFORE UPDATE ON events
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at()
  `);

  await pool.query(`
    DROP TRIGGER IF EXISTS set_bookings_updated_at ON bookings
  `);
  await pool.query(`
    CREATE TRIGGER set_bookings_updated_at
    BEFORE UPDATE ON bookings
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at()
  `);

  await pool.query(`
    CREATE OR REPLACE FUNCTION prevent_confirmed_event_deletion()
    RETURNS TRIGGER AS $$
    BEGIN
      IF EXISTS (
        SELECT 1
        FROM bookings
        WHERE event_id = OLD.id
          AND status = 'confirmed'
      ) THEN
        RAISE EXCEPTION 'Cannot delete an event with confirmed bookings';
      END IF;

      RETURN OLD;
    END;
    $$ LANGUAGE plpgsql
  `);

  await pool.query(`
    DROP TRIGGER IF EXISTS prevent_confirmed_event_deletion ON events
  `);

  await pool.query(`
    CREATE TRIGGER prevent_confirmed_event_deletion
    BEFORE DELETE ON events
    FOR EACH ROW
    EXECUTE FUNCTION prevent_confirmed_event_deletion()
  `);

  console.log("Database connected successfully");
};
