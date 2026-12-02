import bcrypt from "bcryptjs";
import type { SignOptions } from "jsonwebtoken";
import { pool } from "../../config/db";
import AppError from "../../utils/AppError";
import config from "../../config/env";
import { generateToken } from "../../utils/tokenHelper";
import type { ISignupRequest } from "./auth.interface";

//* register user into database
const registerUser = async (userData: ISignupRequest) => {
  const { name, email, password, role = "attendee" } = userData;

  const existingUser = await pool.query(
    "SELECT id FROM users WHERE email = $1",
    [email],
  );
  if (existingUser.rows.length > 0) {
    throw new AppError("Email already registered", 409);
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  try {
    const result = await pool.query(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, created_at, updated_at`,
      [name, email, hashedPassword, role],
    );
    return result.rows[0];
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new AppError("Email already registered", 409);
    }
    throw error;
  }
};

//* login user from database
const loginUser = async (payload: { email: string; password: string }) => {
  const result = await pool.query(
    "SELECT id, name, email, password, role FROM users WHERE email = $1",
    [payload.email],
  );
  const user = result.rows[0];

  if (!user || !(await bcrypt.compare(payload.password, user.password))) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = generateToken(
    { id: user.id, role: user.role },
    config.jwt_secret,
    config.jwt_expires_in as SignOptions["expiresIn"],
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

export const authService = {
  registerUser,
  loginUser,
};
