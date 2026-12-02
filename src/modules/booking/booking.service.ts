import { pool } from "../../config/db";
import AppError from "../../utils/AppError";

interface BookInput {
  event_id: number;
  tickets_booked: number;
}

const bookEvent = async (attendeeId: number, input: BookInput) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const eventResult = await client.query(
      "SELECT * FROM events WHERE id = $1 FOR UPDATE",
      [input.event_id],
    );
    const event = eventResult.rows[0];
    if (!event) throw new AppError("Event not found", 404);
    if (event.organizer_id === attendeeId) {
      throw new AppError("Organizers cannot book their own events", 403);
    }
    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError("Event has already passed", 400);
    }
    if (event.available_seats < input.tickets_booked) {
      throw new AppError("Insufficient available seats for this event", 400);
    }

    const totalPrice = (Number(event.price) * input.tickets_booked).toFixed(2);
    const insertResult = await client.query(
      `INSERT INTO bookings
        (event_id, attendee_id, tickets_booked, total_price, status)
       VALUES ($1, $2, $3, $4, 'confirmed')
       RETURNING *`,
      [input.event_id, attendeeId, input.tickets_booked, totalPrice],
    );
    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1, updated_at = NOW()
       WHERE id = $2`,
      [input.tickets_booked, input.event_id],
    );
    await client.query("COMMIT");
    return insertResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const getBookings = async (attendeeId: number) => {
  const result = await pool.query(
    `SELECT b.id, b.tickets_booked, b.total_price, b.status, b.created_at,
            e.id AS event_id, e.title AS event_title,
            e.date AS event_date, e.location AS event_location
     FROM bookings b
     JOIN events e ON e.id = b.event_id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC`,
    [attendeeId],
  );

  return result.rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

const cancelBooking = async (bookingId: number, attendeeId: number) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const bookingResult = await client.query(
      `SELECT b.*, e.date AS event_date
       FROM bookings b
       JOIN events e ON e.id = b.event_id
       WHERE b.id = $1
       FOR UPDATE OF b`,
      [bookingId],
    );
    const booking = bookingResult.rows[0];
    if (!booking) throw new AppError("Booking not found", 404);
    if (booking.attendee_id !== attendeeId)
      throw new AppError("Forbidden", 403);
    if (booking.status === "cancelled")
      throw new AppError("Booking is already cancelled", 409);
    if (new Date(booking.event_date).getTime() <= Date.now()) {
      throw new AppError("Event has already passed", 400);
    }

    const result = await client.query(
      `UPDATE bookings
       SET status = 'cancelled', updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [bookingId],
    );
    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1, updated_at = NOW()
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id],
    );
    await client.query("COMMIT");
    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingService = { bookEvent, getBookings, cancelBooking };
