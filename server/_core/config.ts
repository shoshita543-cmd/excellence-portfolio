import { z } from "zod";

const runtimeSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  JWT_SECRET: z.string().min(32, "JWT_SECRET must contain at least 32 characters"),
  CORS_ALLOWED_ORIGINS: z.string().default(""),
  STORAGE_DRIVER: z.enum(["local", "s3"]).default("local"),
});

export type RuntimeConfig = z.infer<typeof runtimeSchema> & {
  allowedOrigins: Set<string>;
};

let cachedConfig: RuntimeConfig | null = null;

export function getRuntimeConfig(): RuntimeConfig {
  if (cachedConfig) return cachedConfig;
  const parsed = runtimeSchema.parse(process.env);
  const sensitiveValues = [parsed.DATABASE_URL, parsed.JWT_SECRET];
  if (
    parsed.NODE_ENV === "production" &&
    sensitiveValues.some((value) => value.includes("CHANGE_ME"))
  ) {
    throw new Error("Replace all CHANGE_ME values before starting production");
  }

  const allowedOrigins = new Set(
    parsed.CORS_ALLOWED_ORIGINS.split(",")
      .map((origin) => origin.trim().replace(/\/$/, ""))
      .filter(Boolean)
  );
  cachedConfig = { ...parsed, allowedOrigins };
  return cachedConfig;
}
