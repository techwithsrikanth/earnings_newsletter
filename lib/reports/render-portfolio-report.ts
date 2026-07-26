import type { LatestCompanyReport, SourceLink } from "./types";

export function renderPortfolioReportEmail(reports: LatestCompanyReport[]) {
  const companyList = reports.map((report) => report.company).join(", ");

  return `<!doctype html>
<html>
  <body style="margin:0;background:#edf7f4;font-family:Inter,Arial,sans-serif;color:#071013">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:30px 12px;background:#edf7f4">
      <tr><td align="center">
        <table role="presentation" width="760" cellspacing="0" cellpadding="0" style="width:100%;max-width:760px">
          <tr>
            <td style="padding:30px;border-radius:22px;background:#071013;color:#ffffff">
              <div style="display:inline-block;padding:10px 13px;border:1px solid #7ee4c4;border-radius:999px;color:#7ee4c4;font-weight:700">EL</div>
              <h1 style="margin:22px 0 8px;font-size:34px;line-height:1.08">Your EarningsLetter research report</h1>
              <p style="margin:0;color:#cce4dd;line-height:1.6">Latest public earnings snapshot for your subscriptions: ${escapeHtml(companyList)}. Built from public IR, SEC, webcast, transcript, and earnings-calendar sources.</p>
            </td>
          </tr>
          <tr><td>${reports.map(reportCard).join("")}</td></tr>
          <tr>
            <td style="padding:18px;color:#55706b;font-size:13px;line-height:1.6">
              This report is informational and includes clearly labeled AI-generated opinion. It is not financial advice. Verify figures using the linked company materials before making decisions.
            </td>
          </tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
}

function reportCard(report: LatestCompanyReport) {
  return `
    <section style="margin:26px 0;padding:24px;border:1px solid #d8e6e2;border-radius:16px;background:#ffffff">
      <div style="font-size:13px;color:#55706b;text-transform:uppercase;letter-spacing:.08em">${escapeHtml(report.ticker)}</div>
      <h2 style="margin:8px 0 6px;font-size:28px;line-height:1.15;color:#071013">${escapeHtml(report.company)}</h2>
      <p style="margin:0 0 6px;color:#55706b;line-height:1.6">${escapeHtml(report.latestStatus)}</p>
      <p style="margin:0 0 14px;color:#55706b;line-height:1.6"><strong>Upcoming earnings:</strong> ${escapeHtml(report.upcomingEarnings)}</p>
      <div style="padding:16px;border-radius:12px;background:#071013;color:#ffffff">
        <strong>One-line investment takeaway</strong>
        <p style="margin:8px 0 0;line-height:1.55;color:#d9f4ee">${escapeHtml(report.investmentTakeaway)}</p>
      </div>

      <h3 style="margin:22px 0 10px;color:#071013">Beat/Miss table</h3>
      <table role="presentation" cellspacing="0" cellpadding="0" style="width:100%;border-collapse:collapse;font-size:14px">
        <tr style="background:#edf7f4"><th align="left" style="padding:10px">Metric</th><th align="left" style="padding:10px">Actual</th><th align="left" style="padding:10px">Consensus</th><th align="left" style="padding:10px">Result</th></tr>
        ${report.beatMiss.map((row) => `<tr><td style="padding:10px;border-bottom:1px solid #d8e6e2">${escapeHtml(row.metric)}</td><td style="padding:10px;border-bottom:1px solid #d8e6e2">${escapeHtml(row.actual)}</td><td style="padding:10px;border-bottom:1px solid #d8e6e2">${escapeHtml(row.consensus)}</td><td style="padding:10px;border-bottom:1px solid #d8e6e2">${escapeHtml(row.result)}</td></tr>`).join("")}
      </table>

      <h3 style="margin:22px 0 10px;color:#071013">Guidance and sentiment</h3>
      <p style="margin:0 0 8px;line-height:1.6"><strong>Guidance changes:</strong> ${escapeHtml(report.guidance)}</p>
      <p style="margin:0;line-height:1.6"><strong>Management sentiment:</strong> ${escapeHtml(report.managementSentiment)}</p>

      <h3 style="margin:22px 0 10px;color:#071013">What changed from last quarter?</h3>
      <ul style="padding-left:20px;line-height:1.55">${list(report.whatChanged)}</ul>

      <h3 style="margin:22px 0 10px;color:#071013">Tracked keyword mentions: AI, cloud, tariffs, crypto</h3>
      <ul style="padding-left:20px;line-height:1.55">${list(report.trackedMentions)}</ul>

      <h3 style="margin:22px 0 10px;color:#071013">Segment revenue breakdown</h3>
      <table role="presentation" cellspacing="0" cellpadding="0" style="width:100%;border-collapse:collapse;font-size:14px">
        ${report.segments.map((row) => `<tr><td style="padding:10px;border-bottom:1px solid #d8e6e2;font-weight:700">${escapeHtml(row.segment)}</td><td style="padding:10px;border-bottom:1px solid #d8e6e2">${escapeHtml(row.value)}</td></tr>`).join("")}
      </table>

      <h3 style="margin:22px 0 10px;color:#071013">Top 5 analyst questions from Q&A</h3>
      <ol style="padding-left:20px;line-height:1.55">${list(report.analystQuestions)}</ol>

      <h3 style="margin:22px 0 10px;color:#071013">Key risks and opportunities</h3>
      <p style="margin:0 0 8px;line-height:1.6"><strong>Risks:</strong> ${escapeHtml(report.risks.join("; "))}</p>
      <p style="margin:0;line-height:1.6"><strong>Opportunities:</strong> ${escapeHtml(report.opportunities.join("; "))}</p>

      <h3 style="margin:22px 0 10px;color:#071013">Source links</h3>
      <p style="margin:0;line-height:1.8">${sourceLinks(report.sourceLinks)}</p>
    </section>`;
}

function list(items: string[]) {
  return items.map((item) => `<li style="margin:0 0 7px">${escapeHtml(item)}</li>`).join("");
}

function sourceLinks(items: SourceLink[]) {
  return items
    .map((item) => `<a href="${escapeHtml(item.url)}" style="color:#0c6b57;text-decoration:none">${escapeHtml(item.label)}</a>`)
    .join(" | ");
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
