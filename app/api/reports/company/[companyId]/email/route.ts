import { NextResponse } from "next/server";
import { z } from "zod";
import { isEmailDeliveryConfigured, sendEarningsEmail } from "@/lib/email/send";
import { isRateLimited } from "@/lib/rate-limit";
import { getLatestReportForStock, getLatestReportsForCompaniesWithResearch } from "@/lib/reports/latest-report-library";
import { renderPortfolioReportEmail } from "@/lib/reports/render-portfolio-report";
import type { LatestCompanyReport } from "@/lib/reports/types";

const emailReportSchema = z.object({
  email: z.string().email(),
  symbol: z.string().optional(),
  name: z.string().optional(),
  exchange: z.string().optional(),
  irUrl: z.string().url().optional(),
  report: z.unknown().optional()
});

export const maxDuration = 300;

export async function POST(request: Request, context: { params: Promise<{ companyId: string }> }) {
  const { companyId } = await context.params;
  const ip = request.headers.get("x-forwarded-for") ?? "unknown";

  if (isRateLimited(`report-email:${ip}`, 10, 60_000)) {
    return NextResponse.json({ message: "Too many email attempts. Please try again shortly." }, { status: 429 });
  }

  if (!isEmailDeliveryConfigured()) {
    return NextResponse.json({ message: "Email delivery is not configured yet." }, { status: 503 });
  }

  const body = emailReportSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return NextResponse.json({ message: "Enter a valid email address." }, { status: 400 });
  }

  try {
    const report = parseDisplayedReport(body.data.report) ?? (body.data.symbol && body.data.name
      ? await getLatestReportForStock({
          companyId,
          symbol: body.data.symbol,
          name: body.data.name,
          exchange: body.data.exchange,
          irUrl: body.data.irUrl
        })
      : (await getLatestReportsForCompaniesWithResearch([companyId]))[0]);

    await sendEarningsEmail({
      to: [body.data.email.toLowerCase()],
      subject: `EarningsLetter: ${report.ticker} latest earnings report`,
      html: renderPortfolioReportEmail([report])
    });

    return NextResponse.json({ message: `Sent the ${report.ticker} report to ${body.data.email}.` });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to email this report.";
    return NextResponse.json({ message }, { status: 500 });
  }
}

function parseDisplayedReport(value: unknown): LatestCompanyReport | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }

  const report = value as LatestCompanyReport;
  if (!report.ticker || !report.company || !Array.isArray(report.beatMiss)) {
    return null;
  }

  return report;
}
