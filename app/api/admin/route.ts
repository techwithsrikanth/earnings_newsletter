import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { createServiceClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const token = request.headers.get("authorization")?.replace("Bearer ", "") ?? new URL(request.url).searchParams.get("token");
  if (env.ADMIN_TOKEN && token !== env.ADMIN_TOKEN) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceClient();
  const [subscribers, sent, runs, errors] = await Promise.all([
    supabase.from("subscribers").select("id,email,companies_followed,created_at").order("created_at", { ascending: false }).limit(25),
    supabase.from("emails_sent").select("id,company,quarter,timestamp").order("timestamp", { ascending: false }).limit(25),
    supabase.from("pipeline_runs").select("*").order("updated_at", { ascending: false }).limit(50),
    supabase.from("pipeline_runs").select("*").eq("status", "failed").order("updated_at", { ascending: false }).limit(25)
  ]);

  return NextResponse.json({
    subscribers: subscribers.data ?? [],
    sentEmails: sent.data ?? [],
    queue: runs.data ?? [],
    errors: errors.data ?? []
  });
}
