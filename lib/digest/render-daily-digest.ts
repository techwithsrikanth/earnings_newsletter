type DigestItem = {
  company: string;
  quarter: string;
  timestamp: string;
  summary: Record<string, unknown>;
};

export function renderDailyDigestEmail(
  items: DigestItem[],
  options: { title?: string; intro?: string } = {}
) {
  const title = options.title ?? "Today's major earnings";
  const intro = options.intro ?? "A compact digest of earnings reports detected and processed by EarningsLetter today.";

  return `<!doctype html>
<html>
  <body style="margin:0;background:#edf7f4;font-family:Inter,Arial,sans-serif;color:#071013">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:30px 12px;background:#edf7f4">
      <tr><td align="center">
        <table role="presentation" width="760" cellspacing="0" cellpadding="0" style="width:100%;max-width:760px">
          <tr>
            <td style="padding:30px;border-radius:22px;background:#071013;color:#ffffff">
              <div style="display:inline-block;padding:10px 13px;border:1px solid #7ee4c4;border-radius:999px;color:#7ee4c4;font-weight:700">EL</div>
              <h1 style="margin:22px 0 8px;font-size:34px;line-height:1.08">${escapeHtml(title)}</h1>
              <p style="margin:0;color:#cce4dd;line-height:1.6">${escapeHtml(intro)}</p>
            </td>
          </tr>
          <tr><td>${items.map(renderItem).join("")}</td></tr>
          <tr>
            <td style="padding:18px;color:#55706b;font-size:13px;line-height:1.6">
              This digest is informational and may include AI-generated summaries. It is not financial advice. Verify figures using company Investor Relations and SEC filings.
            </td>
          </tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
}

function renderItem(item: DigestItem) {
  const summary = item.summary;
  const title = getString(summary, "company") || item.company;
  const takeaway = getString(summary, "tldr") || getString(summary, "investmentTakeaway") || "Earnings report processed.";
  const revenue = getString(summary, "revenue") || "See full report";
  const eps = getString(summary, "eps") || "See full report";
  const guidance = getString(summary, "guidance") || "See full report";

  return `
    <section style="margin:22px 0;padding:22px;border:1px solid #d8e6e2;border-radius:16px;background:#ffffff">
      <div style="font-size:13px;color:#55706b;text-transform:uppercase;letter-spacing:.08em">${escapeHtml(item.quarter)}</div>
      <h2 style="margin:8px 0 8px;font-size:26px;line-height:1.15;color:#071013">${escapeHtml(title)}</h2>
      <p style="margin:0 0 14px;color:#55706b;line-height:1.6">${escapeHtml(takeaway)}</p>
      <table role="presentation" cellspacing="0" cellpadding="0" style="width:100%;border-collapse:collapse;font-size:14px">
        <tr><td style="padding:10px;border-bottom:1px solid #d8e6e2;font-weight:700">Revenue</td><td style="padding:10px;border-bottom:1px solid #d8e6e2">${escapeHtml(revenue)}</td></tr>
        <tr><td style="padding:10px;border-bottom:1px solid #d8e6e2;font-weight:700">EPS</td><td style="padding:10px;border-bottom:1px solid #d8e6e2">${escapeHtml(eps)}</td></tr>
        <tr><td style="padding:10px;border-bottom:1px solid #d8e6e2;font-weight:700">Guidance</td><td style="padding:10px;border-bottom:1px solid #d8e6e2">${escapeHtml(guidance)}</td></tr>
      </table>
    </section>`;
}

function getString(summary: Record<string, unknown>, key: string) {
  const value = summary[key];
  return typeof value === "string" ? value : "";
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
