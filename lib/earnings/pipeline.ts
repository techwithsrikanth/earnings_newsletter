import { generateEarningsSummary } from "@/lib/ai/extract-summary";
import { topCompanies } from "@/lib/company/top-companies";
import { renderReportEmail } from "@/lib/email/render-report";
import { sendEarningsEmail } from "@/lib/email/send";
import { logger } from "@/lib/logger";
import { discoverEarningsDocuments } from "@/lib/scraping/ir-scraper";
import { createServiceClient } from "@/lib/supabase/server";
import type { CompanyConfig, PipelineResult } from "@/types/earnings";
import { inferQuarter } from "./quarter";

export async function processAllCompanies() {
  const results: PipelineResult[] = [];
  for (const company of topCompanies) {
    results.push(await processCompany(company));
  }
  return results;
}

export async function processCompany(company: CompanyConfig): Promise<PipelineResult> {
  const supabase = createServiceClient();
  const run = await supabase
    .from("pipeline_runs")
    .insert({ company_id: company.id, status: "processing", message: "Discovering IR materials" })
    .select("id")
    .single();

  const runId = run.data?.id;

  try {
    const documents = await discoverEarningsDocuments(company);
    const quarter = inferQuarter(documents);

    const alreadySent = await supabase
      .from("emails_sent")
      .select("id")
      .eq("company", company.id)
      .eq("quarter", quarter)
      .maybeSingle();

    if (alreadySent.data) {
      await updateRun(runId, "skipped", quarter, "Quarter already processed");
      return { companyId: company.id, quarter, processed: false, reason: "Quarter already processed" };
    }

    await supabase.from("raw_documents").insert(
      documents.map((document) => ({
        company_id: company.id,
        quarter,
        kind: document.kind,
        url: document.url,
        title: document.title,
        text: document.text,
        fetched_at: document.fetchedAt,
        content_type: document.contentType
      }))
    );

    const summary = await generateEarningsSummary(company, documents);
    const emailHtml = renderReportEmail(company, summary);

    const subscribers = await supabase
      .from("subscribers")
      .select("email")
      .contains("companies_followed", [company.id]);

    const recipients = (subscribers.data ?? []).map((subscriber) => subscriber.email);
    if (recipients.length > 0) {
      await sendEarningsEmail({
        to: recipients,
        subject: `${company.name} ${summary.quarter}: ${summary.tldr || "AI earnings summary"}`,
        html: emailHtml
      });
    }

    await supabase.from("emails_sent").insert({
      company: company.id,
      quarter,
      email_html: emailHtml,
      summary_json: summary
    });

    await updateRun(runId, "sent", quarter, `Sent to ${recipients.length} subscriber(s)`);
    return { companyId: company.id, quarter, processed: true, emailHtml, summary };
  } catch (error) {
    logger.error("Pipeline company processing failed", {
      company: company.id,
      error: error instanceof Error ? error.message : String(error)
    });
    await updateRun(runId, "failed", null, error instanceof Error ? error.message : String(error));
    return { companyId: company.id, quarter: "unknown", processed: false, reason: "Processing failed" };
  }
}

async function updateRun(
  runId: string | undefined,
  status: "sent" | "skipped" | "failed",
  quarter: string | null,
  message: string
) {
  if (!runId) return;
  const supabase = createServiceClient();
  await supabase
    .from("pipeline_runs")
    .update({ status, quarter, message, updated_at: new Date().toISOString() })
    .eq("id", runId);
}
