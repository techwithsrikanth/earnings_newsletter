import { z } from "zod";

const serverEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional().transform((url) => url?.replace(/\/rest\/v1\/?$/, "")),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),
  SUPABASE_AUTH_REDIRECT_URL: z.string().url().default("http://localhost:3000/auth/callback"),
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().default("EarningsLetter <reports@example.com>"),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default("gpt-4o-mini"),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().default("gemini-2.5-flash"),
  CRON_SECRET: z.string().optional(),
  ADMIN_TOKEN: z.string().optional(),
  APP_BASE_URL: z.string().url().default("http://localhost:3000")
});

export const env = serverEnvSchema.parse(process.env);

export function hasSupabaseConfig() {
  return Boolean(
    env.NEXT_PUBLIC_SUPABASE_URL &&
      env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      env.SUPABASE_SERVICE_ROLE_KEY
  );
}
