import { sendEarningsEmail } from "@/lib/email/send";
import { latestReportLibrary } from "@/lib/reports/latest-report-library";
import type { LatestCompanyReport } from "@/lib/reports/types";
import { createServiceClient } from "@/lib/supabase/server";
import { renderDailyDigestEmail } from "./render-daily-digest";

type DigestEmailRow = {
  company: string;
  quarter: string;
  timestamp: string;
  summary_json: Record<string, unknown>;
};

type DigestSubscriber = {
  email: string;
  digest_limit: number | null;
};

const weekendFallbackCompanyIds = [
  "alphabet",
  "tesla",
  "intel",
  "ibm",
  "netflix",
  "amazon"
];

const monthNames = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december"
];

export async function processDailyDigest(date = new Date()) {
  const digestDate = toDateKey(date);
  const service = createServiceClient();
  const mode = getDigestMode(date);

  const { data: existingRun, error: runLookupError } = await service
    .from("daily_digest_runs")
    .select("status,item_count,recipient_count")
    .eq("digest_date", digestDate)
    .maybeSingle();

  if (runLookupError) {
    throw new Error(`Daily digest run lookup failed: ${runLookupError.message}`);
  }

  if (existingRun?.status === "sent") {
    return {
      status: "already_processed",
      digestDate,
      itemCount: existingRun.item_count,
      recipientCount: existingRun.recipient_count
    };
  }

  const storedItems = await getDigestItems(service, date, mode);
  const items = storedItems.length > 0 ? storedItems : await getFallbackDigestItems(date, mode);
  if (items.length === 0) {
    await upsertRun(service, digestDate, "skipped", 0, 0);
    return {
      status: "skipped",
      digestDate,
      mode: mode.kind,
      itemCount: 0,
      recipientCount: 0,
      message: mode.emptyMessage
    };
  }

  const { data: subscribers, error: subscribersError } = await service
    .from("subscribers")
    .select("email,digest_limit")
    .eq("wants_daily_digest", true);

  if (subscribersError) {
    await upsertRun(service, digestDate, "failed", items.length, 0, subscribersError.message);
    throw new Error(`Daily digest subscriber lookup failed: ${subscribersError.message}`);
  }

  const recipients = (subscribers ?? []) as DigestSubscriber[];
  if (recipients.length === 0) {
    await upsertRun(service, digestDate, "skipped", items.length, 0);
    return {
      status: "skipped",
      digestDate,
      itemCount: items.length,
      recipientCount: 0,
      message: "Earnings were detected, but no subscribers opted into the daily digest."
    };
  }

  let sent = 0;
  for (const subscriber of recipients) {
    const limit = clampDigestLimit(subscriber.digest_limit);
    const selectedItems = items.slice(0, limit).map((item) => ({
      company: item.company,
      quarter: item.quarter,
      timestamp: item.timestamp,
      summary: item.summary_json
    }));

    await sendEarningsEmail({
      to: [subscriber.email],
      subject: `EarningsLetter daily digest: ${selectedItems.length} report${selectedItems.length === 1 ? "" : "s"}`,
      html: renderDailyDigestEmail(selectedItems, {
        title: mode.emailTitle,
        intro: mode.emailIntro
      })
    });
    sent += 1;
  }

  await upsertRun(service, digestDate, "sent", items.length, sent);
  return {
    status: "sent",
    digestDate,
    mode: mode.kind,
    itemCount: items.length,
    recipientCount: sent
  };
}

async function getDigestItems(
  service: ReturnType<typeof createServiceClient>,
  date: Date,
  mode: DigestMode
) {
  const { start, end } = digestWindow(date, mode.lookbackDays);
  const { data, error } = await service
    .from("emails_sent")
    .select("company,quarter,timestamp,summary_json")
    .gte("timestamp", start)
    .lt("timestamp", end)
    .neq("company", "portfolio")
    .order("timestamp", { ascending: false });

  if (error) {
    throw new Error(`Daily digest item lookup failed: ${error.message}`);
  }

  return (data ?? []) as DigestEmailRow[];
}

async function getFallbackDigestItems(date: Date, mode: DigestMode) {
  if (mode.kind !== "weekend") {
    return [];
  }

  const reports = await getWeekendFallbackReports();
  const { start, end } = digestWindow(date, mode.lookbackDays);
  const startMs = Date.parse(start);
  const endMs = Date.parse(end);

  return reports
    .filter((report) => reportHasReportedDateInWindow(report, startMs, endMs))
    .map(reportToDigestItem);
}

async function getWeekendFallbackReports() {
  return weekendFallbackCompanyIds
    .map((companyId) => latestReportLibrary[companyId])
    .filter((report): report is LatestCompanyReport => Boolean(report));
}

function reportToDigestItem(report: LatestCompanyReport): DigestEmailRow {
  return {
    company: report.companyId,
    quarter: report.latestStatus,
    timestamp: new Date().toISOString(),
    summary_json: {
      company: `${report.company} (${report.ticker})`,
      tldr: report.investmentTakeaway,
      revenue: report.beatMiss.find((row) => row.metric.toLowerCase().includes("revenue"))?.actual ?? "See full report",
      eps: report.beatMiss.find((row) => row.metric.toLowerCase().includes("eps"))?.actual ?? "See full report",
      guidance: report.guidance
    }
  };
}

function reportHasReportedDateInWindow(report: LatestCompanyReport, startMs: number, endMs: number) {
  const reportedDate = extractLatestDate(report.latestStatus);
  if (!reportedDate) {
    return false;
  }

  const reportedMs = reportedDate.getTime();
  return reportedMs >= startMs && reportedMs < endMs;
}

function extractLatestDate(text: string) {
  const match = text.match(
    /\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2}),\s+(\d{4})\b/i
  );

  if (!match) {
    return null;
  }

  const month = monthNames.indexOf(match[1].toLowerCase());
  if (month === -1) {
    return null;
  }

  return new Date(Date.UTC(Number(match[3]), month, Number(match[2])));
}

async function upsertRun(
  service: ReturnType<typeof createServiceClient>,
  digestDate: string,
  status: "skipped" | "sent" | "failed",
  itemCount: number,
  recipientCount: number,
  lastError?: string
) {
  const { error } = await service
    .from("daily_digest_runs")
    .upsert(
      {
        digest_date: digestDate,
        status,
        item_count: itemCount,
        recipient_count: recipientCount,
        last_error: lastError ?? null
      },
      { onConflict: "digest_date" }
    );

  if (error) {
    throw new Error(`Daily digest run update failed: ${error.message}`);
  }
}

type DigestMode = {
  kind: "daily" | "weekend";
  lookbackDays: number;
  emailTitle: string;
  emailIntro: string;
  emptyMessage: string;
};

function getDigestMode(date: Date): DigestMode {
  const day = date.getUTCDay();
  const isWeekend = day === 0 || day === 6;
  if (isWeekend) {
    return {
      kind: "weekend",
      lookbackDays: 14,
      emailTitle: "Weekend earnings digest",
      emailIntro:
        "A compact catch-up of recent earnings reports and earnings-related updates processed by EarningsLetter over the last few days.",
      emptyMessage: "No recent earnings reports were detected for the weekend lookback, so no digest email was sent."
    };
  }

  return {
    kind: "daily",
    lookbackDays: 1,
    emailTitle: "Today's major earnings",
    emailIntro: "A compact digest of earnings reports detected and processed by EarningsLetter today.",
    emptyMessage: "No earnings reports were detected today, so no digest email was sent."
  };
}

function digestWindow(date: Date, lookbackDays: number) {
  const startDate = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  startDate.setUTCDate(startDate.getUTCDate() - lookbackDays + 1);
  const endDate = new Date(startDate);
  endDate.setUTCDate(endDate.getUTCDate() + lookbackDays);
  return {
    start: startDate.toISOString(),
    end: endDate.toISOString()
  };
}

function toDateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function clampDigestLimit(value: number | null) {
  if (!value) return 5;
  return Math.min(Math.max(value, 1), 15);
}
