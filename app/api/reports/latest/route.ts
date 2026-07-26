import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("emails_sent")
    .select("company,quarter,timestamp,summary_json")
    .order("timestamp", { ascending: false })
    .limit(25);

  if (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  return NextResponse.json({ reports: data ?? [] });
}
