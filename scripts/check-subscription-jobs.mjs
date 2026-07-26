import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
  if (!match || process.env[match[1]]) continue;
  process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, "");
}

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false }
});

console.log(`project=${new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).host}`);

const { data, error } = await supabase
  .from("subscription_report_jobs")
  .select("id,email,company_ids,status,attempts,run_after,last_error,created_at,updated_at")
  .order("created_at", { ascending: false })
  .limit(5);

if (error) {
  throw new Error(error.message);
}

console.log(JSON.stringify(data, null, 2));

const { data: subscribers, error: subscribersError } = await supabase
  .from("subscribers")
  .select("email,companies_followed,wants_company_alerts,wants_daily_digest,digest_limit,created_at")
  .order("created_at", { ascending: false })
  .limit(5);

if (subscribersError) {
  throw new Error(subscribersError.message);
}

console.log("subscribers");
console.log(JSON.stringify(subscribers, null, 2));
