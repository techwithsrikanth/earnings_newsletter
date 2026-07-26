import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { processPendingSubscriptionReports } from "@/lib/reports/subscription-report-pipeline";

export const maxDuration = 300;

export async function GET(request: Request) {
  const token = request.headers.get("authorization")?.replace("Bearer ", "");
  if (env.CRON_SECRET && token !== env.CRON_SECRET) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const results = await processPendingSubscriptionReports();
  return NextResponse.json({ processed: results.length, results });
}
