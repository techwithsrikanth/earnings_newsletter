import { readFile } from "node:fs/promises";
import { Resend } from "resend";

const to = process.argv[2] || "srikanthprakash072003@gmail.com";
const companies = [
  {
    companyId: "goldman-sachs",
    ticker: "GS",
    company: "Goldman Sachs",
    irUrl: "https://www.goldmansachs.com/investor-relations"
  },
  {
    companyId: "jpmorgan",
    ticker: "JPM",
    company: "JPMorgan Chase",
    irUrl: "https://www.jpmorganchase.com/ir"
  },
  {
    companyId: "bank-of-america",
    ticker: "BAC",
    company: "Bank of America",
    irUrl: "https://investor.bankofamerica.com/quarterly-earnings"
  }
];

const envText = await readFile(".env.local", "utf8");
for (const line of envText.split(/\r?\n/)) {
  const match = line.match(/^\s*([^#=]+)=(.*)$/);
  if (match) process.env[match[1].trim()] = match[2].trim();
}

if (!process.env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY is missing.");
if (!process.env.RESEND_API_KEY) throw new Error("RESEND_API_KEY is missing.");

const reports = [];
for (const company of companies) {
  reports.push(await researchWithGemini(company));
}

const html = renderEmail(reports);
const resend = new Resend(process.env.RESEND_API_KEY);
const configuredFrom = process.env.EMAIL_FROM || "";
const from = configuredFrom.includes("@example.com")
  ? "EarningsLetter <onboarding@resend.dev>"
  : configuredFrom || "EarningsLetter <onboarding@resend.dev>";

const result = await resend.emails.send({
  from,
  to,
  subject: "EarningsLetter: GS, JPM, BAC latest earnings report",
  html
});

if (result.error) throw new Error(result.error.message);
console.log(JSON.stringify({ sent: true, id: result.data?.id, to, companies: reports.map((report) => report.company) }));

async function researchWithGemini(company) {
  const prompt = `Use Google Search grounding to research the latest public earnings for ${company.company} (${company.ticker}).

Use official Investor Relations, earnings release, SEC filing, presentation PDF, webcast/transcript where available. Prioritize the latest quarter reported as of July 24, 2026. Do not invent figures. If public consensus is not available from searched sources, write "Public consensus not found in searched public sources" and set result to "Unavailable".

Return ONLY JSON, no markdown. Match this exact shape:
{
  "companyId": "${company.companyId}",
  "ticker": "${company.ticker}",
  "company": "${company.company}",
  "latestStatus": "Latest reported quarter, period end date, release date",
  "upcomingEarnings": "Upcoming earnings date if this quarter has not reported, otherwise next date if announced",
  "investmentTakeaway": "AI-generated opinion: one-line investment takeaway",
  "beatMiss": [
    {"metric":"Revenue","actual":"...","consensus":"...","result":"Beat|Miss|In line|Unavailable"},
    {"metric":"EPS","actual":"...","consensus":"...","result":"Beat|Miss|In line|Unavailable"}
  ],
  "guidance": "Raised, maintained, lowered, or not provided, with detail",
  "managementSentiment": "Bullish|Neutral|Cautious",
  "whatChanged": ["bullet", "bullet", "bullet"],
  "trackedMentions": ["every material AI/cloud/tariff/crypto or bank-specific tracked keyword mention"],
  "segments": [{"segment":"segment name","value":"revenue / net interest income / investment banking / markets / asset management / provision data"}],
  "analystQuestions": ["top Q&A question 1", "top Q&A question 2", "top Q&A question 3", "top Q&A question 4", "top Q&A question 5"],
  "risks": ["risk"],
  "opportunities": ["opportunity"],
  "sourceLinks": [{"label":"IR page","url":"${company.irUrl}"},{"label":"Earnings release","url":"https://..."},{"label":"SEC filing","url":"https://..."},{"label":"Webcast/transcript","url":"https://..."}]
}`;

  const payload = {
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    tools: [{ google_search: {} }],
    generationConfig: { temperature: 0.1 }
  };

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL || "gemini-2.5-flash"}:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }
  );

  if (!response.ok) {
    throw new Error(`Gemini failed for ${company.ticker}: ${response.status} ${await response.text()}`);
  }

  const body = await response.json();
  const text = body.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
  const parsed = parseJson(text);
  return normalizeReport(company, parsed);
}

function parseJson(text) {
  const cleaned = text.trim().replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```$/i, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error(`Gemini did not return JSON: ${text.slice(0, 300)}`);
  return JSON.parse(cleaned.slice(start, end + 1));
}

function normalizeReport(company, input) {
  return {
    companyId: company.companyId,
    ticker: company.ticker,
    company: company.company,
    latestStatus: asText(input.latestStatus),
    upcomingEarnings: asText(input.upcomingEarnings),
    investmentTakeaway: asText(input.investmentTakeaway),
    beatMiss: normalizeBeatMiss(input.beatMiss),
    guidance: asText(input.guidance),
    managementSentiment: normalizeSentiment(input.managementSentiment),
    whatChanged: asArray(input.whatChanged),
    trackedMentions: asArray(input.trackedMentions),
    segments: normalizeSegments(input.segments),
    analystQuestions: asArray(input.analystQuestions).slice(0, 5),
    risks: asArray(input.risks),
    opportunities: asArray(input.opportunities),
    sourceLinks: normalizeLinks(input.sourceLinks, company.irUrl)
  };
}

function normalizeBeatMiss(value) {
  const rows = Array.isArray(value) ? value : [];
  const normalized = rows.map((row) => ({
    metric: asText(row.metric),
    actual: asText(row.actual),
    consensus: asText(row.consensus),
    result: normalizeResult(row.result)
  }));
  while (normalized.length < 2) {
    normalized.push({ metric: normalized.length === 0 ? "Revenue" : "EPS", actual: "Not found", consensus: "Not found", result: "Unavailable" });
  }
  return normalized;
}

function normalizeSegments(value) {
  const rows = Array.isArray(value) ? value : [];
  return rows.length > 0
    ? rows.map((row) => ({ segment: asText(row.segment), value: asText(row.value) }))
    : [{ segment: "Segment breakdown", value: "Not found in searched public sources" }];
}

function normalizeLinks(value, fallbackUrl) {
  const rows = Array.isArray(value) ? value : [];
  const links = rows.map((row) => ({
    label: asText(row.label || row.title || row.url),
    url: asText(row.url || row.href)
  })).filter((row) => row.url.startsWith("http"));
  if (!links.some((row) => row.url === fallbackUrl)) links.unshift({ label: "Investor relations", url: fallbackUrl });
  return links.slice(0, 8);
}

function asArray(value) {
  if (Array.isArray(value)) return value.map(asText).filter(Boolean);
  const text = asText(value);
  return text ? [text] : ["Not found in searched public sources"];
}

function asText(value) {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) return value.map(asText).filter(Boolean).join("; ");
  if (typeof value === "object") return Object.entries(value).map(([key, item]) => `${key}: ${asText(item)}`).join("; ");
  return String(value);
}

function normalizeResult(value) {
  const text = asText(value).toLowerCase();
  if (text.includes("beat")) return "Beat";
  if (text.includes("miss")) return "Miss";
  if (text.includes("line") || text.includes("met")) return "In line";
  return "Unavailable";
}

function normalizeSentiment(value) {
  const text = asText(value).toLowerCase();
  if (text.includes("bull") || text.includes("positive") || text.includes("constructive")) return "Bullish";
  if (text.includes("caution") || text.includes("negative") || text.includes("pressure")) return "Cautious";
  return "Neutral";
}

function renderEmail(reports) {
  const companyList = reports.map((report) => report.company).join(", ");
  return `<!doctype html><html><body style="margin:0;background:#edf7f4;font-family:Arial,sans-serif;color:#071013"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:30px 12px;background:#edf7f4"><tr><td align="center"><table role="presentation" width="760" cellspacing="0" cellpadding="0" style="width:100%;max-width:760px"><tr><td style="padding:30px;border-radius:22px;background:#071013;color:#ffffff"><div style="display:inline-block;padding:10px 13px;border:1px solid #7ee4c4;border-radius:999px;color:#7ee4c4;font-weight:700">EL</div><h1 style="margin:22px 0 8px;font-size:34px;line-height:1.08">Your Gemini-researched EarningsLetter</h1><p style="margin:0;color:#cce4dd;line-height:1.6">Latest public earnings snapshot for ${escapeHtml(companyList)}. Researched with Gemini grounded search from public IR, SEC, release, webcast, and transcript sources.</p></td></tr><tr><td>${reports.map(reportCard).join("")}</td></tr><tr><td style="padding:18px;color:#55706b;font-size:13px;line-height:1.6">This report is informational and includes clearly labeled AI-generated opinion. It is not financial advice. Verify figures using the linked company materials.</td></tr></table></td></tr></table></body></html>`;
}

function reportCard(report) {
  return `<section style="margin:26px 0;padding:24px;border:1px solid #d8e6e2;border-radius:16px;background:#ffffff"><div style="font-size:13px;color:#55706b;text-transform:uppercase;letter-spacing:.08em">${escapeHtml(report.ticker)}</div><h2 style="margin:8px 0 6px;font-size:28px;color:#071013">${escapeHtml(report.company)}</h2><p style="margin:0 0 6px;color:#55706b;line-height:1.6">${escapeHtml(report.latestStatus)}</p><p style="margin:0 0 14px;color:#55706b;line-height:1.6"><strong>Upcoming earnings:</strong> ${escapeHtml(report.upcomingEarnings)}</p><div style="padding:16px;border-radius:12px;background:#071013;color:#ffffff"><strong>One-line investment takeaway</strong><p style="margin:8px 0 0;line-height:1.55;color:#d9f4ee">${escapeHtml(report.investmentTakeaway)}</p></div><h3 style="margin:22px 0 10px">Beat/Miss table</h3><table cellspacing="0" cellpadding="0" style="width:100%;border-collapse:collapse;font-size:14px"><tr style="background:#edf7f4"><th align="left" style="padding:10px">Metric</th><th align="left" style="padding:10px">Actual</th><th align="left" style="padding:10px">Consensus</th><th align="left" style="padding:10px">Result</th></tr>${report.beatMiss.map((row) => `<tr><td style="padding:10px;border-bottom:1px solid #d8e6e2">${escapeHtml(row.metric)}</td><td style="padding:10px;border-bottom:1px solid #d8e6e2">${escapeHtml(row.actual)}</td><td style="padding:10px;border-bottom:1px solid #d8e6e2">${escapeHtml(row.consensus)}</td><td style="padding:10px;border-bottom:1px solid #d8e6e2">${escapeHtml(row.result)}</td></tr>`).join("")}</table><h3 style="margin:22px 0 10px">Guidance and sentiment</h3><p><strong>Guidance:</strong> ${escapeHtml(report.guidance)}</p><p><strong>Management sentiment:</strong> ${escapeHtml(report.managementSentiment)}</p><h3>What changed from last quarter?</h3><ul>${list(report.whatChanged)}</ul><h3>Tracked keyword mentions: AI, cloud, tariffs, crypto</h3><ul>${list(report.trackedMentions)}</ul><h3>Segment revenue breakdown</h3><table cellspacing="0" cellpadding="0" style="width:100%;border-collapse:collapse;font-size:14px">${report.segments.map((row) => `<tr><td style="padding:10px;border-bottom:1px solid #d8e6e2;font-weight:700">${escapeHtml(row.segment)}</td><td style="padding:10px;border-bottom:1px solid #d8e6e2">${escapeHtml(row.value)}</td></tr>`).join("")}</table><h3>Top 5 analyst questions from Q&A</h3><ol>${list(report.analystQuestions)}</ol><h3>Key risks and opportunities</h3><p><strong>Risks:</strong> ${escapeHtml(report.risks.join("; "))}</p><p><strong>Opportunities:</strong> ${escapeHtml(report.opportunities.join("; "))}</p><h3>Source links</h3><p>${report.sourceLinks.map((link) => `<a href="${escapeHtml(link.url)}" style="color:#0c6b57;text-decoration:none">${escapeHtml(link.label)}</a>`).join(" | ")}</p></section>`;
}

function list(items) {
  return items.map((item) => `<li style="margin:0 0 7px">${escapeHtml(item)}</li>`).join("");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]);
}
