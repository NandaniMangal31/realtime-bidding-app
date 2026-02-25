import dotenv from "dotenv"

dotenv.config()

export const env = {
  NODE_ENV: process.env.NODE_ENV ?? "development",
  PORT: Number(process.env.PORT ?? 4000),
  DATABASE_URL: process.env.DATABASE_URL ?? "",
  JWT_SECRET: process.env.JWT_SECRET ?? "change-me",
  REDIS_URL: process.env.REDIS_URL ?? "redis://redis:6379",
  CORS_ORIGIN: process.env.CORS_ORIGIN ?? "http://localhost:3000"
}

if (!env.DATABASE_URL) {
  // eslint-disable-next-line no-console
  console.warn("DATABASE_URL is not set")
}
