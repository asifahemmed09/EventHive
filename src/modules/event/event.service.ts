import { pool } from "../../config/db";
import AppError from "../../utils/AppError";

interface CreateEventInput {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number;
}

interface UpdateEventInput {
  title?: string;
  description?: string;
  category?: string;
  date?: string;
  location?: string;
  total_seats?: number;
  price?: number;
}

const createEvent = async (organizerId: number, input: CreateEventInput) => {
  const result = await pool.query(
    `INSERT INTO events
      (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING *`,
    [
      input.title,
      input.description,
      input.category,
      input.date,
      input.location,
      input.total_seats,
      input.price,
      organizerId,
    ],
  );
  return result.rows[0];
};

const getEvents = async (search?: string) => {
  if (search) {
    const result = await pool.query(
      `SELECT * FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC`,
      [`%${search}%`],
    );
    return result.rows;
  }
  const result = await pool.query(
    "SELECT * FROM events ORDER BY created_at DESC",
  );
  return result.rows;
};

const getEventById = async (id: number) => {
  const eventResult = await pool.query("SELECT * FROM events WHERE id = $1", [
    id,
  ]);
  if (!eventResult.rows[0]) throw new AppError("Event not found", 404);

  const event = eventResult.rows[0];
  const organizerResult = await pool.query(
    "SELECT id, name, email FROM users WHERE id = $1",
    [event.organizer_id],
  );
  return { ...event, organizer: organizerResult.rows[0] ?? null };
};

const updateEvent = async (
  id: number,
  organizerId: number,
  input: UpdateEventInput,
) => {
  const eventResult = await pool.query("SELECT * FROM events WHERE id = $1", [
    id,
  ]);
  if (!eventResult.rows[0]) throw new AppError("Event not found", 404);
  const event = eventResult.rows[0];
  if (event.organizer_id !== organizerId) throw new AppError("Forbidden", 403);

  const fields: string[] = [];
  const values: unknown[] = [];
  let position = 1;

  for (const key of [
    "title",
    "description",
    "category",
    "date",
    "location",
    "price",
  ] as const) {
    if (input[key] !== undefined) {
      fields.push(`${key} = $${position++}`);
      values.push(input[key]);
    }
  }

  if (input.total_seats !== undefined) {
    const soldResult = await pool.query(
      "SELECT COALESCE(SUM(tickets_booked), 0) AS sold FROM bookings WHERE event_id = $1 AND status = 'confirmed'",
      [id],
    );
    const sold = Number(soldResult.rows[0].sold);
    const available = input.total_seats - sold;
    if (available < 0)
      throw new AppError("Total seats cannot be lower than tickets sold", 400);

    fields.push(
      `total_seats = $${position++}`,
      `available_seats = $${position++}`,
    );
    values.push(input.total_seats, available);
  }

  fields.push(`updated_at = NOW()`);
  values.push(id);
  const result = await pool.query(
    `UPDATE events SET ${fields.join(", ")} WHERE id = $${position} RETURNING *`,
    values,
  );
  return result.rows[0];
};

const deleteEvent = async (id: number, organizerId: number) => {
  const eventResult = await pool.query("SELECT * FROM events WHERE id = $1", [
    id,
  ]);
  if (!eventResult.rows[0]) throw new AppError("Event not found", 404);
  if (eventResult.rows[0].organizer_id !== organizerId)
    throw new AppError("Forbidden", 403);

  const bookingResult = await pool.query(
    "SELECT id FROM bookings WHERE event_id = $1 AND status = 'confirmed' LIMIT 1",
    [id],
  );
  if (bookingResult.rows.length > 0) {
    throw new AppError(
      "Event cannot be deleted because it has confirmed bookings",
      400,
    );
  }

  await pool.query("DELETE FROM events WHERE id = $1", [id]);
  return null;
};

export const eventService = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
