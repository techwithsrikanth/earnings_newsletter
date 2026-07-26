import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
  if (!match || process.env[match[1]]) continue;
  process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, "");
}

const email = "srikanthprakash072003@gmail.com";
const response = await fetch("http://localhost:3011/api/subscribe", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({
    email,
    companies: ["apple"],
    wantsCompanyAlerts: true,
    wantsDailyDigest: true,
    digestLimit: 5
  })
});

console.log("subscribe", response.status, await response.text());

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false }
});

const { data: subscribers, error: subscribersError } = await supabase
  .from("subscribers")
  .select("email,companies_followed,wants_company_alerts,wants_daily_digest,digest_limit,created_at")
  .eq("email", email);

if (subscribersError) throw new Error(subscribersError.message);

const { data: jobs, error: jobsError } = await supabase
  .from("subscription_report_jobs")
  .select("id,email,company_ids,status,attempts,run_after,last_error,created_at")
  .eq("email", email)
  .order("created_at", { ascending: false })
  .limit(5);

if (jobsError) throw new Error(jobsError.message);

console.log("subscribers", JSON.stringify(subscribers, null, 2));
console.log("jobs", JSON.stringify(jobs, null, 2));
