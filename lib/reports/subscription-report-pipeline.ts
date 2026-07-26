import { sendEarningsEmail } from "@/lib/email/send";
import { getLatestReportsForCompaniesWithResearch } from "@/lib/reports/latest-report-library";
import { renderPortfolioReportEmail } from "@/lib/reports/render-portfolio-report";
import { createServiceClient } from "@/lib/supabase/server";

type SubscriptionReportJob = {
  id: string;
  email: string;
  company_ids: string[];
  attempts: number;
};

export async function enqueueSubscriptionReport(email: string, companyIds: string[]) {
  const supabase = createServiceClient();
  const { error } = await supabase.from("subscription_report_jobs").insert({
    email,
    company_ids: companyIds,
    status: "queued",
    run_after: new Date(Date.now() + 2 * 60_000).toISOString()
  });

  if (error) {
    throw new Error(error.message);
  }
}

export async function processPendingSubscriptionReports(limit = 5) {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("subscription_report_jobs")
    .select("id,email,company_ids,attempts")
    .eq("status", "queued")
    .lte("run_after", new Date().toISOString())
    .order("created_at", { ascending: true })
    .limit(limit);

  if (error) {
    throw new Error(error.message);
  }

  const results = [];
  for (const job of (data ?? []) as SubscriptionReportJob[]) {
    results.push(await processSubscriptionReportJob(job));
  }

  return results;
}

async function processSubscriptionReportJob(job: SubscriptionReportJob) {
  const supabase = createServiceClient();

  await supabase
    .from("subscription_report_jobs")
    .update({
      status: "processing",
      attempts: job.attempts + 1,
      updated_at: new Date().toISOString()
    })
    .eq("id", job.id);

  try {
    const reports = await getLatestReportsForCompaniesWithResearch(job.company_ids);
    if (reports.length !== job.company_ids.length) {
      throw new Error(
        `Report count mismatch. Subscribed=${job.company_ids.length}, generated=${reports.length}, company_ids=${job.company_ids.join(", ")}`
      );
    }

    const html = renderPortfolioReportEmail(reports);
    const subject = `EarningsLetter: ${reports.map((report) => report.ticker).join(", ")} latest earnings report`;
    await sendEarningsEmail({ to: [job.email], subject, html });

    await supabase.from("emails_sent").insert({
      company: "portfolio",
      quarter: `subscription-${job.id}`,
      email_html: html,
      summary_json: {
        email: job.email,
        company_ids: job.company_ids,
        report_count: reports.length,
        subscribed_count: job.company_ids.length,
        companies: reports.map((report) => report.company),
        generated_at: new Date().toISOString(),
        kind: "subscription_research_report"
      }
    });

    await supabase
      .from("subscription_report_jobs")
      .update({
        status: "sent",
        sent_at: new Date().toISOString(),
        last_error: null,
        updated_at: new Date().toISOString()
      })
      .eq("id", job.id);

    return { id: job.id, email: job.email, status: "sent", companies: reports.map((report) => report.company) };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown report job error";
    const failedPermanently = job.attempts + 1 >= 24;
    await supabase
      .from("subscription_report_jobs")
      .update({
        status: failedPermanently ? "failed" : "queued",
        last_error: message,
        run_after: new Date(Date.now() + nextRetryDelayMs(job.attempts + 1)).toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq("id", job.id);

    return { id: job.id, email: job.email, status: failedPermanently ? "failed" : "retrying", error: message };
  }
}

function nextRetryDelayMs(attempts: number) {
  const minutes = Math.min(60, 5 * Math.max(1, attempts));
  return minutes * 60_000;
}
