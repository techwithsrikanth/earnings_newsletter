import { NextResponse } from "next/server";
import { getLatestReportForStock, getLatestReportsForCompaniesWithResearch } from "@/lib/reports/latest-report-library";

export const maxDuration = 300;

export async function GET(request: Request, context: { params: Promise<{ companyId: string }> }) {
  const { companyId } = await context.params;
  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get("symbol");
  const name = searchParams.get("name");
  const exchange = searchParams.get("exchange") ?? undefined;
  const irUrl = searchParams.get("irUrl") ?? undefined;

  try {
    const report = symbol && name
      ? await getLatestReportForStock({ companyId, symbol, name, exchange, irUrl })
      : (await getLatestReportsForCompaniesWithResearch([companyId]))[0];
    return NextResponse.json({ report });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load company report.";
    return NextResponse.json({ message }, { status: 500 });
  }
}
