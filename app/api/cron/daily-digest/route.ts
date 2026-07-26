import { NextResponse } from "next/server";
import { processDailyDigest } from "@/lib/digest/daily-digest-pipeline";
import { env } from "@/lib/env";

export const maxDuration = 120;

export async function GET(request: Request) {
  const token = request.headers.get("authorization")?.replace("Bearer ", "");
  if (env.CRON_SECRET && token !== env.CRON_SECRET) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const result = await processDailyDigest();
  return NextResponse.json(result);
}
