import { NextResponse } from "next/server";
import { processAllCompanies } from "@/lib/earnings/pipeline";
import { env } from "@/lib/env";

export const maxDuration = 300;

export async function GET(request: Request) {
  const token = request.headers.get("authorization")?.replace("Bearer ", "");
  if (env.CRON_SECRET && token !== env.CRON_SECRET) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const results = await processAllCompanies();
  return NextResponse.json({ processed: results.filter((result) => result.processed).length, results });
}
