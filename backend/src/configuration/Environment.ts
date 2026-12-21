import "dotenv/config";
import { z } from "zod";

const s3PublicHostSchema = z.string().trim().min(1).refine(
  (host) => {
    try {
      const urlHost =
        host.includes(":") && !host.startsWith("[") ? `[${host}]` : host;
      const url = new URL(`http://${urlHost}`);
      return (
        url.port === "" &&
        url.pathname === "/" &&
        url.search === "" &&
        url.hash === "" &&
        url.username === "" &&
        url.password === ""
      );
    } catch {
      return false;
    }
  },
  { message: "must be a hostname or IP address without scheme or port" },
);

const environmentSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z
    .url({ protocol: /postgres|postgresql/ }),
  ACCESS_TOKEN_SECRET: z.string().min(32),
  ACCESS_TOKEN_TTL_SECONDS: z.coerce.number().int().positive().default(900),
  REFRESH_TOKEN_SECRET: z.string().min(32),
  REFRESH_TOKEN_TTL_SECONDS: z.coerce.number().int().positive().default(604800),
  PASSWORD_RESET_OTP_TTL_SECONDS: z.coerce.number().int().positive().default(600),
  CORS_ORIGIN: z
    .url()
    .default("http://localhost:8081")
    .transform((value) => new URL(value).origin),
  SMTP_HOST: z.string().min(1).default("127.0.0.1"),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(1025),
  SMTP_SECURE: z.enum(["true", "false"]).default("false").transform((value) => value === "true"),
  SMTP_USER: z.string().default(""),
  SMTP_PASSWORD: z.string().default(""),
  SMTP_FROM: z.email().default("ricedit@example.com"),
  S3_ENDPOINT: z
    .url({ protocol: /^https?$/ })
    .default("http://localhost:8333"),
  S3_PUBLIC_ENDPOINT: z
    .url({ protocol: /^https?$/ })
    .default("http://localhost:8333"),
  S3_PUBLIC_HOST: s3PublicHostSchema.default("localhost"),
  S3_REGION: z.string().min(1).default("us-east-1"),
  S3_ACCESS_KEY_ID: z.string().min(1).default("someAccessKey"),
  S3_SECRET_ACCESS_KEY: z.string().min(1).default("someSecretKey"),
  S3_BUCKET: z
    .string()
    .min(3)
    .max(63)
    .regex(/^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])$/)
    .default("ricedit-images"),
  WEBP_QUALITY: z.coerce.number().int().min(1).max(100).default(80),
}).refine(
  (value) =>
    (!value.SMTP_USER && !value.SMTP_PASSWORD) ||
    Boolean(value.SMTP_USER && value.SMTP_PASSWORD),
  { message: "SMTP_USER and SMTP_PASSWORD must both be set or both be empty" },
);

const result = environmentSchema.safeParse(process.env);

if (!result.success) {
  const issues = result.error.issues
    .map((issue) => `${issue.path.join(".") || "environment"}: ${issue.message}`)
    .join("\n");
  throw new Error(`Invalid environment configuration:\n${issues}`);
}

export const Environment = {
  nodeEnv: result.data.NODE_ENV,
  port: result.data.PORT,
  databaseUrl: result.data.DATABASE_URL,
  accessTokenSecret: result.data.ACCESS_TOKEN_SECRET,
  accessTokenTtlSeconds: result.data.ACCESS_TOKEN_TTL_SECONDS,
  refreshTokenSecret: result.data.REFRESH_TOKEN_SECRET,
  refreshTokenTtlSeconds: result.data.REFRESH_TOKEN_TTL_SECONDS,
  passwordResetOtpTtlSeconds: result.data.PASSWORD_RESET_OTP_TTL_SECONDS,
  corsOrigin: result.data.CORS_ORIGIN,
  smtpHost: result.data.SMTP_HOST,
  smtpPort: result.data.SMTP_PORT,
  smtpSecure: result.data.SMTP_SECURE,
  smtpUser: result.data.SMTP_USER,
  smtpPassword: result.data.SMTP_PASSWORD,
  smtpFrom: result.data.SMTP_FROM,
  s3Endpoint: result.data.S3_ENDPOINT,
  s3PublicEndpoint: result.data.S3_PUBLIC_ENDPOINT,
  s3PublicHost: result.data.S3_PUBLIC_HOST,
  s3Region: result.data.S3_REGION,
  s3AccessKeyId: result.data.S3_ACCESS_KEY_ID,
  s3SecretAccessKey: result.data.S3_SECRET_ACCESS_KEY,
  s3Bucket: result.data.S3_BUCKET,
  webpQuality: result.data.WEBP_QUALITY,
} as const;
