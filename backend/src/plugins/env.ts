// Validates environment variables and fails fast on boot

const required = ["DATABASE_URL", "JWT_SECRET"];

export function validateEnv(): void {
  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    console.error("❌ Missing required environment variables:", missing.join(", "));
    console.error("Please check your .env file");
    process.exit(1);
  }

  const jwtSecret = process.env.JWT_SECRET!;
  if (jwtSecret.length < 32) {
    console.error("❌ JWT_SECRET must be at least 32 characters");
    process.exit(1);
  }

  console.log("✅ Environment variables validated");
}