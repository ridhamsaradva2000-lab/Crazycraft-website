let cachedClientEnv: z.infer<typeof clientEnvSchema> | null = null;

function isNextBuildPhase(): boolean {
  return process.env.NEXT_PHASE === "phase-production-build";
}

function getClientEnv() {
  if (cachedClientEnv) {
    return cachedClientEnv;
  }

  const parsed = clientEnvSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
    NEXT_PUBLIC_TURNSTILE_ACTION: process.env.NEXT_PUBLIC_TURNSTILE_ACTION,
    NEXT_PUBLIC_META_PIXEL_ID: process.env.NEXT_PUBLIC_META_PIXEL_ID,
  });

  if (!parsed.success) {
    console.error("❌ Invalid public environment variables:", z.treeifyError(parsed.error));
    throw new Error("Invalid public env vars — check .env.local against .env.local.example");
  }

  cachedClientEnv = parsed.data;
  return cachedClientEnv;
}

export const clientEnv = new Proxy({} as z.infer<typeof clientEnvSchema>, {
  get(_target, prop: keyof z.infer<typeof clientEnvSchema>) {
    if (isNextBuildPhase()) {
      return undefined;
    }
    return getClientEnv()[prop];
  },
});
