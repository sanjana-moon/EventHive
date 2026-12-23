import bcrypt from "bcrypt";
import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";

type SignupPayload = {
  name: string;
  email: string;
  password: string;
  role?: "attendee" | "organizer";
};

const signup = async (payload: SignupPayload) => {
  const { name, email, password } = payload;
  const role = payload.role ?? "attendee";

  // 1) email taken?
  const existing = await pool.query(
    `SELECT id FROM users WHERE email = $1`,
    [email],
  );
  if ((existing.rowCount ?? 0) > 0) {
    throw new AppError(409, "Email already registered");
  }

  // 2) hash (salt rounds 10 — spec says 8..12)
  const hashed = await bcrypt.hash(password, 10);

  // 3) insert and return safe fields (never password)
  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, hashed, role],
  );

  return result.rows[0];
};

export const authService = { signup };