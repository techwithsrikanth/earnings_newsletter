import type { EarningsSummary } from "./earnings";

export type SubscriberRow = {
  id: string;
  email: string;
  companies_followed: string[];
  wants_company_alerts: boolean;
  wants_daily_digest: boolean;
  digest_limit: number;
  created_at: string;
};

export type EmailSentRow = {
  id: string;
  company: string;
  quarter: string;
  timestamp: string;
  email_html: string;
  summary_json: EarningsSummary;
};

export type PipelineRunRow = {
  id: string;
  company_id: string;
  quarter: string | null;
  status: "queued" | "processing" | "sent" | "skipped" | "failed";
  message: string | null;
  created_at: string;
  updated_at: string;
};

export type DailyDigestRunRow = {
  id: string;
  digest_date: string;
  status: "skipped" | "sent" | "failed";
  item_count: number;
  recipient_count: number;
  last_error: string | null;
  created_at: string;
};
