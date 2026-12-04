import "dotenv/config";

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function requireEnvMinLength(key: string, minLength: number): string {
  const value = requireEnv(key);
  if (value.length < minLength) {
    throw new Error(`${key} must be at least ${minLength} characters`);
  }
  return value;
}

export const SECRET = requireEnvMinLength("JWT_SECRET", 32);

export const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000";

export const PORT = Number(process.env.PORT) || 3001;

export const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";