import type { D1Database } from "@cloudflare/workers-types";

export type EnquiryEnv = {
  DB: D1Database;
  TURNSTILE_SECRET_KEY: string;
  RATE_LIMIT_SALT: string;
};

export type EmailEnv = {
  DB: D1Database;
  RESEND_API_KEY: string;
  NOTIFICATION_FROM: string;
  NOTIFICATION_TO: string;
};
