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

export const eventService = { createEvent, getAllEvents, getEventById };