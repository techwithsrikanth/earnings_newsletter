import type { CompanyConfig, EarningsSummary } from "@/types/earnings";

function itemList(items: string[]) {
  return items.slice(0, 10).map((item) => `<li>${escapeHtml(item)}</li>`).join("");
}

function metric(label: string, value: string) {
  return `<td style="padding:16px;border:1px solid #d8e6e2;border-radius:12px;background:#f7fbfa"><div style="font-size:12px;color:#55706b;text-transform:uppercase;letter-spacing:.08em">${label}</div><div style="margin-top:8px;font-size:22px;font-weight:700;color:#071013">${escapeHtml(value)}</div></td>`;
}

export function renderReportEmail(company: CompanyConfig, summary: EarningsSummary) {
  const conclusion = summary.tldr || `${company.name} reported ${summary.quarter} results with revenue of ${summary.revenue} and EPS of ${summary.eps}.`;

  return `<!doctype html>
<html>
  <body style="margin:0;background:#edf7f4;font-family:Inter,Arial,sans-serif;color:#071013">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#edf7f4;padding:32px 12px">
      <tr><td align="center">
        <table role="presentation" width="680" cellspacing="0" cellpadding="0" style="max-width:680px;width:100%;background:#ffffff;border-radius:24px;overflow:hidden;border:1px solid #d8e6e2">
          <tr>
            <td style="padding:34px 34px 24px;background:#071013;color:#ffffff">
              <div style="display:inline-block;padding:10px 13px;border:1px solid #7ee4c4;border-radius:999px;color:#7ee4c4;font-weight:700">${escapeHtml(company.logoMark)}</div>
              <h1 style="font-size:34px;line-height:1.05;margin:22px 0 10px">${escapeHtml(company.name)} ${escapeHtml(summary.quarter)} Earnings Letter</h1>
              <p style="font-size:17px;line-height:1.55;color:#cce4dd;margin:0">${escapeHtml(conclusion)}</p>
            </td>
          </tr>
          <tr><td style="padding:28px 34px">
            <table role="presentation" width="100%" cellspacing="10" cellpadding="0">
              <tr>${metric("Revenue", summary.revenue)}${metric("Revenue growth", summary.revenue_growth)}</tr>
              <tr>${metric("EPS", summary.eps)}${metric("Guidance", summary.guidance)}</tr>
            </table>
            <h2 style="font-size:20px;margin:30px 0 12px">Top takeaways</h2>
            <ol style="line-height:1.65;padding-left:22px">${itemList(summary.takeaways)}</ol>
            <h2 style="font-size:20px;margin:30px 0 12px">Bull case</h2>
            <ul style="line-height:1.65;padding-left:22px">${itemList(summary.positives.concat(summary.opportunities))}</ul>
            <h2 style="font-size:20px;margin:30px 0 12px">Bear case and risks</h2>
            <ul style="line-height:1.65;padding-left:22px">${itemList(summary.negatives.concat(summary.risks))}</ul>
            <div style="margin-top:28px;padding:22px;border-radius:16px;background:#edf7f4;border:1px solid #d8e6e2">
              <div style="font-size:12px;color:#55706b;text-transform:uppercase;letter-spacing:.08em">CEO quote</div>
              <p style="font-size:18px;line-height:1.55;margin:8px 0 0">${escapeHtml(summary.ceo_quotes[0] ?? "No CEO quote was found in the available materials.")}</p>
            </div>
            <p style="font-size:16px;line-height:1.65;margin:28px 0 0">${escapeHtml(conclusion)}</p>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
