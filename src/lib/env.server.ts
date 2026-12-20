import "server-only";
import { z } from "zod";

const serverEnvSchema = z.object({
  TURNSTILE_SECRET_KEY: z.string().min(1),
  SUPABASE_SECRET_KEY: z.string().min(1),
  META_CONVERSIONS_API_TOKEN: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().min(1).optional()
  ),
  META_GRAPH_API_VERSION: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().regex(/^v\d+\.\d+$/).default("v25.0")
  ),
  META_TEST_EVENT_CODE: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().min(1).optional()
  ),
  CRON_SECRET: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().min(16).optional()
  ),
  TRUSTED_CLIENT_IP_HEADER: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().min(1).optional()
  ),
  RESEND_API_KEY: z.string().min(1),
  RATE_LIMIT_HMAC_SECRET: z
    .string()
    .regex(/^[0-9a-f]{64}$/, "must be exactly 64 lowercase hexadecimal characters (32 random bytes)"),
  NEWSLETTER_TOKEN_SECRET: z
    .string()
    .regex(/^[0-9a-f]{64}$/, "must be exactly 64 lowercase hexadecimal characters (32 random bytes)"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

function isNextBuildPhase(): boolean {
  return process.env.NEXT_PHASE === "phase-production-build";
}

let cachedEnv: ServerEnv | null = null;

function parseServerEnv(): ServerEnv {
  const parsed = serverEnvSchema.safeParse({
    TURNSTILE_SECRET_KEY: process.env.TURNSTILE_SECRET_KEY,
    SUPABASE_SECRET_KEY: process.env.SUPABASE_SECRET_KEY,
    META_CONVERSIONS_API_TOKEN: process.env.META_CONVERSIONS_API_TOKEN,
    META_GRAPH_API_VERSION: process.env.META_GRAPH_API_VERSION,
    META_TEST_EVENT_CODE: process.env.META_TEST_EVENT_CODE,
    CRON_SECRET: process.env.CRON_SECRET,
    TRUSTED_CLIENT_IP_HEADER: process.env.TRUSTED_CLIENT_IP_HEADER,
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    RATE_LIMIT_HMAC_SECRET: process.env.RATE_LIMIT_HMAC_SECRET,
    NEWSLETTER_TOKEN_SECRET: process.env.NEWSLETTER_TOKEN_SECRET,
  });

  if (!parsed.success) {
    console.error(
      "❌ Invalid server environment variables:",
      z.treeifyError(parsed.error)
    );
    throw new Error(
      "Invalid server env vars — check .env.local against .env.local.example (TURNSTILE_SECRET_KEY and SUPABASE_SECRET_KEY are required as of Module 4)"
    );
  }

  return parsed.data;
}

export function getServerEnv(): ServerEnv {
  if (cachedEnv) {
    return cachedEnv;
  }
  cachedEnv = parseServerEnv();
  return cachedEnv;
}

export const serverEnv: ServerEnv = new Proxy({} as ServerEnv, {
  get(_target, prop: keyof ServerEnv) {
    if (isNextBuildPhase()) {
      return undefined;
    }
    return getServerEnv()[prop];
  },
});
