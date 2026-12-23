import bcrypt from "bcrypt";
import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";

import jwt from "jsonwebtoken";
import config from "../../config/index";

type SignupPayload = {
  name: string;
  email: string;
  password: string;
  role?: "attendee" | "organizer";
};

const signup = async (payload: SignupPayload) => {
  const { name, email, password } = payload;
  const role = payload.role ?? "attendee";

  // email Check
  const existing = await pool.query(
    `SELECT id FROM users WHERE email = $1`,
    [email],
  );
  if ((existing.rowCount ?? 0) > 0) {
    throw new AppError(409, "Email already registered");
  }

  // hash (salt rounds 10 — spec says 8..12)
  const hashed = await bcrypt.hash(password, 10);

  // insert and return safe fields (never password)
  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, hashed, role],
  );

  return result.rows[0];
};

const login = async (payload: { email: string; password: string }) => {
  const { email, password } = payload;

  const result = await pool.query(
    `SELECT id, name, email, password, role FROM users WHERE email = $1`,
    [email],
  );

  if ((result.rowCount ?? 0) === 0) {
    throw new AppError(401, "Invalid email or password");
  }

  const user = result.rows[0];

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = jwt.sign(
    { id: user.id, role: user.role },
    config.jwt_secret,
    { expiresIn: config.jwt_expires_in } as jwt.SignOptions,
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authService = { signup, login };

