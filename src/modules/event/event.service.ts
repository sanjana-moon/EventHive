import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";

type CreateEventPayload = {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number;
};

const createEvent = async (payload: CreateEventPayload, organizerId: number) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
  } = payload;

  const result = await pool.query(
    `INSERT INTO events
       (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING id, title, description, category, date, location,
               total_seats, available_seats, price, organizer_id,
               created_at, updated_at`,
    [title, description, category, date, location, total_seats, price, organizerId],
  );

  return result.rows[0];
};

const getAllEvents = async (search?: string) => {
  if (search && search.trim().length > 0) {
    const result = await pool.query(
      `SELECT id, title, description, category, date, location,
              total_seats, available_seats, price, organizer_id,
              created_at, updated_at
       FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC`,
      [`%${search.trim()}%`],
    );
    return result.rows;
  }

  const result = await pool.query(
    `SELECT id, title, description, category, date, location,
            total_seats, available_seats, price, organizer_id,
            created_at, updated_at
     FROM events
     ORDER BY created_at DESC`,
  );
  return result.rows;
};

const getEventById = async (id: number) => {
  const eventRes = await pool.query(
    `SELECT id, title, description, category, date, location,
            total_seats, available_seats, price, organizer_id,
            created_at, updated_at
     FROM events WHERE id = $1`,
    [id],
  );

  if ((eventRes.rowCount ?? 0) === 0) {
    throw new AppError(404, "Event not found");
  }

  const event = eventRes.rows[0];

  const orgRes = await pool.query(
    `SELECT id, name, email FROM users WHERE id = $1`,
    [event.organizer_id],
  );

  return {
    ...event,
    organizer: orgRes.rows[0],
  };
};

type UpdateEventPayload = {
  title?: string;
  description?: string;
  category?: string;
  date?: string;
  location?: string;
  total_seats?: number;
  price?: number;
};

const updateEvent = async (
  id: number,
  payload: UpdateEventPayload,
  userId: number,
) => {
  // 1) Event exists?
  const existingRes = await pool.query(
    `SELECT id, organizer_id, total_seats, available_seats
     FROM events WHERE id = $1`,
    [id],
  );
  if ((existingRes.rowCount ?? 0) === 0) {
    throw new AppError(404, "Event not found");
  }

  const existing = existingRes.rows[0];

  // 2) Ownership?
  if (existing.organizer_id !== userId) {
    throw new AppError(403, "Forbidden");
  }

  // 3) Seat math if total_seats is provided
  let newAvailableSeats: number | undefined;
  if (payload.total_seats !== undefined) {
    const soldRes = await pool.query(
      `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
       FROM bookings
       WHERE event_id = $1 AND status = 'confirmed'`,
      [id],
    );
    const sold = soldRes.rows[0].sold as number;

    if (payload.total_seats < sold) {
      throw new AppError(
        400,
        `Cannot set total_seats below confirmed tickets sold (${sold})`,
      );
    }

    newAvailableSeats = payload.total_seats - sold;
  }

  // 4) Build SET clause dynamically — only provided fields
  const fields: string[] = [];
  const values: unknown[] = [];
  let idx = 1;

  if (payload.title !== undefined) {
    fields.push(`title = $${idx++}`);
    values.push(payload.title);
  }
  if (payload.description !== undefined) {
    fields.push(`description = $${idx++}`);
    values.push(payload.description);
  }
  if (payload.category !== undefined) {
    fields.push(`category = $${idx++}`);
    values.push(payload.category);
  }
  if (payload.date !== undefined) {
    fields.push(`date = $${idx++}`);
    values.push(payload.date);
  }
  if (payload.location !== undefined) {
    fields.push(`location = $${idx++}`);
    values.push(payload.location);
  }
  if (payload.total_seats !== undefined) {
    fields.push(`total_seats = $${idx++}`);
    values.push(payload.total_seats);
  }
  if (payload.price !== undefined) {
    fields.push(`price = $${idx++}`);
    values.push(payload.price);
  }

  if (newAvailableSeats !== undefined) {
    fields.push(`available_seats = $${idx++}`);
    values.push(newAvailableSeats);
  }

  // always refresh updated_at
  fields.push(`updated_at = NOW()`);

  const idParam = `$${idx++}`;
  values.push(id);

  const updateSql = `
    UPDATE events
    SET ${fields.join(", ")}
    WHERE id = ${idParam}
    RETURNING id, title, description, category, date, location,
              total_seats, available_seats, price, organizer_id,
              created_at, updated_at
  `;

  const result = await pool.query(updateSql, values);
  return result.rows[0];
};

const deleteEvent = async (id: number, userId: number) => {
  // 1) Exists?
  const existingRes = await pool.query(
    `SELECT id, organizer_id FROM events WHERE id = $1`,
    [id],
  );
  if ((existingRes.rowCount ?? 0) === 0) {
    throw new AppError(404, "Event not found");
  }

  const existing = existingRes.rows[0];

  // 2) Ownership?
  if (existing.organizer_id !== userId) {
    throw new AppError(403, "Forbidden");
  }

  // 3) Any confirmed bookings?
  const confirmedRes = await pool.query(
    `SELECT EXISTS(
       SELECT 1 FROM bookings
       WHERE event_id = $1 AND status = 'confirmed'
     ) AS has_confirmed`,
    [id],
  );

  if (confirmedRes.rows[0].has_confirmed) {
    throw new AppError(400, "Event has confirmed bookings");
  }

  // 4) Delete — cancelled bookings cascade automatically
  await pool.query(`DELETE FROM events WHERE id = $1`, [id]);

  return null;
};

export const eventService = { createEvent, getAllEvents, getEventById, updateEvent, deleteEvent };