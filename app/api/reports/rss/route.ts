import { createServiceClient } from "@/lib/supabase/server";
import { env } from "@/lib/env";

export async function GET() {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("emails_sent")
    .select("company,quarter,timestamp,summary_json")
    .order("timestamp", { ascending: false })
    .limit(25);

  const items = (data ?? [])
    .map((report) => {
      const summary = report.summary_json as { tldr?: string; markdown_summary?: string };
      return `<item>
  <title>${escapeXml(`${report.company} ${report.quarter}`)}</title>
  <link>${escapeXml(`${env.APP_BASE_URL}/api/reports/latest`)}</link>
  <pubDate>${new Date(report.timestamp).toUTCString()}</pubDate>
  <description>${escapeXml(summary.tldr ?? summary.markdown_summary ?? "")}</description>
</item>`;
    })
    .join("\n");

  const rss = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
<channel>
  <title>EarningsLetter</title>
  <link>${escapeXml(env.APP_BASE_URL)}</link>
  <description>AI-generated public-company earnings summaries.</description>
  ${items}
</channel>
</rss>`;

  return new Response(rss, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8"
    }
  });
}

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
