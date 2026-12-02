import path from "node:path";
import dotenv from "dotenv";

dotenv.config({
  path: path.resolve(process.cwd(), ".env"),
});

const requiredEnv = (name: string): string => {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

const port = Number(requiredEnv("PORT"));
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535");
}

const config = {
  port,
  database_url: requiredEnv("DATABASE_URL"),
  jwt_secret: requiredEnv("JWT_SECRET"),
  jwt_expires_in: requiredEnv("JWT_EXPIRES_IN"),
};

export default config;
