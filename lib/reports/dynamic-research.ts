import OpenAI from "openai";
import { z } from "zod";
import { getCompanyById } from "../company/top-companies";
import { env } from "../env";
import { discoverEarningsDocuments } from "../scraping/ir-scraper";
import type { CompanyConfig } from "@/types/earnings";
import type { LatestCompanyReport } from "./types";

export class ResearchRetryableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ResearchRetryableError";
  }
}

const beatMissSchema = z.object({
  metric: z.string(),
  actual: z.string(),
  consensus: z.string(),
  result: z.enum(["Beat", "Miss", "In line", "Unavailable"])
});

const segmentSchema = z.object({
  segment: z.string(),
  value: z.string()
});

const sourceSchema = z.object({
  label: z.string(),
  url: z.string().url()
});

const latestReportSchema = z.object({
  companyId: z.string(),
  ticker: z.string(),
  company: z.string(),
  latestStatus: z.string(),
  upcomingEarnings: z.string(),
  investmentTakeaway: z.string(),
  beatMiss: z.array(beatMissSchema).min(2),
  guidance: z.string(),
  managementSentiment: z.enum(["Bullish", "Neutral", "Cautious"]),
  whatChanged: z.array(z.string()).min(1),
  trackedMentions: z.array(z.string()).min(1),
  segments: z.array(segmentSchema).min(1),
  analystQuestions: z.array(z.string()).min(1),
  risks: z.array(z.string()).min(1),
  opportunities: z.array(z.string()).min(1),
  sourceLinks: z.array(sourceSchema).min(1)
});

export async function researchLatestCompanyReport(companyId: string): Promise<LatestCompanyReport> {
  const company = getCompanyById(companyId);
  if (!company) {
    throw new ResearchRetryableError(`Unknown company id: ${companyId}`);
  }

  return researchLatestCompanyReportForCompany(company);
}

export async function researchLatestCompanyReportForCompany(company: CompanyConfig): Promise<LatestCompanyReport> {
  try {
    if (company.sector === "Market" && env.GEMINI_API_KEY) {
      return latestReportSchema.parse(normalizeReport(await generateGroundedGeminiReport(company)));
    }

    let documents;
    try {
      documents = await discoverEarningsDocuments(company);
    } catch (error) {
      if (env.GEMINI_API_KEY) {
        return latestReportSchema.parse(normalizeReport(await generateGroundedGeminiReport(company)));
      }

      throw error;
    }

    if (!env.GEMINI_API_KEY && !env.OPENAI_API_KEY) {
      return buildNeedsAiReport(company, documents.map((document) => ({ label: document.title, url: document.url })));
    }

    const sourceText = documents
      .map((document) => `SOURCE: ${document.title}\nTYPE: ${document.kind}\nURL: ${document.url}\n${document.text}`)
      .join("\n\n---\n\n")
      .slice(0, 160_000);

    if (env.GEMINI_API_KEY) {
      try {
        return latestReportSchema.parse(normalizeReport(await generateGeminiReport(company, sourceText)));
      } catch {
        return latestReportSchema.parse(normalizeReport(await generateGroundedGeminiReport(company)));
      }
    }

    const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });
    const response = await openai.chat.completions.create({
      model: env.OPENAI_MODEL,
      response_format: { type: "json_object" },
      temperature: 0.15,
      messages: [
        {
          role: "system",
          content:
            "You are an earnings research analyst. Return strict JSON for the requested schema. Use only supplied public IR materials. If consensus is not available in the supplied material, write 'Public consensus not found in supplied materials' and set result to 'Unavailable'. Never omit a required field."
        },
        {
          role: "user",
          content: `Build a latest earnings report for ${company.name} (${company.ticker}). Include latest reported quarter/date, upcoming earnings date if present, beat/miss table, guidance changes, management sentiment, top 5 analyst questions, what changed from last quarter, every material AI/cloud/tariff/crypto mention, segment revenue breakdown, risks/opportunities, AI-generated opinion clearly labeled, and source links.\n\nSchema keys: companyId,ticker,company,latestStatus,upcomingEarnings,investmentTakeaway,beatMiss, guidance,managementSentiment,whatChanged,trackedMentions,segments,analystQuestions,risks,opportunities,sourceLinks.\n\ncompanyId must be "${company.id}". ticker must be "${company.ticker}". company must be "${company.name}".\n\n${sourceText}`
        }
      ]
    });

    const content = response.choices[0]?.message.content;
    if (!content) {
      throw new Error("OpenAI returned an empty company report.");
    }

    return latestReportSchema.parse(normalizeReport(JSON.parse(content)));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new ResearchRetryableError(`Research failed for ${company.id}: ${message}`);
  }
}

async function generateGroundedGeminiReport(company: CompanyConfig) {
  const today = new Date().toISOString().slice(0, 10);
  const prompt = `Use Google Search grounding to research the latest public earnings for ${company.name} (${company.ticker}).

Use official Investor Relations, earnings release, SEC filing, presentation PDF, webcast/transcript where available. Prioritize the latest quarter reported as of ${today}. Do not invent figures. If public consensus is not available from searched sources, write "Public consensus not found in searched public sources" and set result to "Unavailable".

Return ONLY JSON, no markdown. Match this exact shape:
{
  "companyId": "${company.id}",
  "ticker": "${company.ticker}",
  "company": "${company.name}",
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
  "trackedMentions": ["every material AI/cloud/tariff/crypto or company-specific tracked keyword mention"],
  "segments": [{"segment":"segment name","value":"revenue / segment revenue / net interest income / relevant business metric"}],
  "analystQuestions": ["top Q&A question 1", "top Q&A question 2", "top Q&A question 3", "top Q&A question 4", "top Q&A question 5"],
  "risks": ["risk"],
  "opportunities": ["opportunity"],
  "sourceLinks": [{"label":"IR page","url":"${company.irUrl}"},{"label":"Earnings release","url":"https://..."},{"label":"SEC filing","url":"https://..."},{"label":"Webcast/transcript","url":"https://..."}]
}`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL}:generateContent?key=${env.GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        tools: [{ google_search: {} }],
        generationConfig: { temperature: 0.1 }
      })
    }
  );

  if (!response.ok) {
    throw new Error(`Gemini grounded research failed: ${response.status} ${await response.text()}`);
  }

  const payload = await response.json() as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const content = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("");
  if (!content) {
    throw new Error("Gemini grounded research returned an empty company report.");
  }

  return parseJsonObject(content);
}

async function generateGeminiReport(company: CompanyConfig, sourceText: string) {
  const prompt = `You are an earnings research analyst. Return strict JSON only. Use only supplied public IR materials. If consensus is not available in the supplied material, write "Public consensus not found in supplied materials" and set result to "Unavailable". Never omit a required field.

Build a latest earnings report for ${company.name} (${company.ticker}). Include latest reported quarter/date, upcoming earnings date if present, beat/miss table, guidance changes, management sentiment, top 5 analyst questions, what changed from last quarter, every material AI/cloud/tariff/crypto mention, segment revenue breakdown, risks/opportunities, AI-generated opinion clearly labeled, and source links.

Required JSON keys: companyId,ticker,company,latestStatus,upcomingEarnings,investmentTakeaway,beatMiss,guidance,managementSentiment,whatChanged,trackedMentions,segments,analystQuestions,risks,opportunities,sourceLinks.

companyId must be "${company.id}". ticker must be "${company.ticker}". company must be "${company.name}".

Public materials:
${sourceText}`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL}:generateContent?key=${env.GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.15,
          responseMimeType: "application/json",
          responseSchema: geminiReportSchema()
        }
      })
    }
  );

  if (!response.ok) {
    throw new Error(`Gemini extraction failed: ${response.status} ${await response.text()}`);
  }

  const payload = await response.json() as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const content = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("");
  if (!content) {
    throw new Error("Gemini returned an empty company report.");
  }

  return JSON.parse(content) as unknown;
}

function parseJsonObject(text: string) {
  const cleaned = text.trim().replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```$/i, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error(`Gemini did not return JSON: ${text.slice(0, 300)}`);
  }

  return JSON.parse(cleaned.slice(start, end + 1)) as unknown;
}

function geminiReportSchema() {
  return {
    type: "OBJECT",
    required: [
      "companyId",
      "ticker",
      "company",
      "latestStatus",
      "upcomingEarnings",
      "investmentTakeaway",
      "beatMiss",
      "guidance",
      "managementSentiment",
      "whatChanged",
      "trackedMentions",
      "segments",
      "analystQuestions",
      "risks",
      "opportunities",
      "sourceLinks"
    ],
    properties: {
      companyId: { type: "STRING" },
      ticker: { type: "STRING" },
      company: { type: "STRING" },
      latestStatus: { type: "STRING" },
      upcomingEarnings: { type: "STRING" },
      investmentTakeaway: { type: "STRING" },
      guidance: { type: "STRING" },
      managementSentiment: { type: "STRING", enum: ["Bullish", "Neutral", "Cautious"] },
      whatChanged: { type: "ARRAY", items: { type: "STRING" } },
      trackedMentions: { type: "ARRAY", items: { type: "STRING" } },
      analystQuestions: { type: "ARRAY", items: { type: "STRING" } },
      risks: { type: "ARRAY", items: { type: "STRING" } },
      opportunities: { type: "ARRAY", items: { type: "STRING" } },
      beatMiss: {
        type: "ARRAY",
        items: {
          type: "OBJECT",
          required: ["metric", "actual", "consensus", "result"],
          properties: {
            metric: { type: "STRING" },
            actual: { type: "STRING" },
            consensus: { type: "STRING" },
            result: { type: "STRING", enum: ["Beat", "Miss", "In line", "Unavailable"] }
          }
        }
      },
      segments: {
        type: "ARRAY",
        items: {
          type: "OBJECT",
          required: ["segment", "value"],
          properties: {
            segment: { type: "STRING" },
            value: { type: "STRING" }
          }
        }
      },
      sourceLinks: {
        type: "ARRAY",
        items: {
          type: "OBJECT",
          required: ["label", "url"],
          properties: {
            label: { type: "STRING" },
            url: { type: "STRING" }
          }
        }
      }
    }
  };
}

function normalizeReport(value: unknown) {
  const input = isRecord(value) ? value : {};
  const companyName = asText(input.company) || "Company";

  return {
    companyId: asText(input.companyId),
    ticker: asText(input.ticker),
    company: companyName,
    latestStatus: asText(input.latestStatus),
    upcomingEarnings: asText(input.upcomingEarnings),
    investmentTakeaway: asText(input.investmentTakeaway),
    beatMiss: withDefaultBeatMiss(normalizeBeatMiss(input.beatMiss)),
    guidance: asText(input.guidance),
    managementSentiment: normalizeSentiment(input.managementSentiment),
    whatChanged: withDefaultStrings(asStringArray(input.whatChanged), "No quarter-over-quarter changes were found in searched public sources."),
    trackedMentions: withDefaultStrings(asStringArray(input.trackedMentions), "No material tracked keyword mentions were found in searched public sources."),
    segments: withDefaultSegments(normalizeSegments(input.segments), companyName),
    analystQuestions: withDefaultStrings(asStringArray(input.analystQuestions), "Top analyst questions were not found in searched public sources."),
    risks: withDefaultStrings(asStringArray(input.risks), "Specific risks were not found in searched public sources."),
    opportunities: withDefaultStrings(asStringArray(input.opportunities), "Specific opportunities were not found in searched public sources."),
    sourceLinks: withDefaultSourceLinks(normalizeSourceLinks(input.sourceLinks))
  };
}

function withDefaultBeatMiss(rows: ReturnType<typeof normalizeBeatMiss>) {
  return rows.length >= 2 ? rows : [
    ...rows,
    { metric: "Revenue", actual: "Unavailable", consensus: "Public consensus not found in searched public sources", result: "Unavailable" as const },
    { metric: "EPS", actual: "Unavailable", consensus: "Public consensus not found in searched public sources", result: "Unavailable" as const }
  ].slice(0, 2);
}

function withDefaultStrings(items: string[], fallback: string) {
  return items.length > 0 ? items : [fallback];
}

function withDefaultSegments(items: ReturnType<typeof normalizeSegments>, companyName: string) {
  return items.length > 0 ? items : [{ segment: companyName, value: "Segment revenue breakdown not found in searched public sources." }];
}

function withDefaultSourceLinks(items: ReturnType<typeof normalizeSourceLinks>) {
  return items.length > 0 ? items : [{ label: "SEC filings search", url: "https://www.sec.gov/search-filings" }];
}

function normalizeBeatMiss(value: unknown) {
  const items = Array.isArray(value) ? value : isRecord(value) ? Object.entries(value).map(([metric, row]) => ({ metric, ...(isRecord(row) ? row : { actual: row }) })) : [];

  return items.map((item) => {
    const row = isRecord(item) ? item : {};
    return {
      metric: asText(row.metric || row.name || row.label),
      actual: asText(row.actual || row.value),
      consensus: asText(row.consensus || row.estimate || "Public consensus not found in supplied materials"),
      result: normalizeBeatMissResult(row.result)
    };
  });
}

function normalizeSegments(value: unknown) {
  const items = Array.isArray(value) ? value : isRecord(value) ? Object.entries(value).map(([segment, row]) => ({ segment, value: row })) : [];

  return items.map((item) => {
    const row = isRecord(item) ? item : {};
    return {
      segment: asText(row.segment || row.name || row.label),
      value: asText(row.value || row.revenue || row.amount)
    };
  });
}

function normalizeSourceLinks(value: unknown) {
  const items = Array.isArray(value) ? value : isRecord(value) ? Object.entries(value).map(([label, url]) => ({ label, url })) : [];

  return items.map((item) => {
    if (typeof item === "string") {
      return { label: item, url: item.startsWith("http") ? item : "https://www.sec.gov/search-filings" };
    }

    const row = isRecord(item) ? item : {};
    const url = asText(row.url || row.href || row.link);
    return {
      label: asText(row.label || row.title || row.name || url),
      url: url.startsWith("http") ? url : "https://www.sec.gov/search-filings"
    };
  });
}

function asStringArray(value: unknown) {
  if (Array.isArray(value)) return value.map(asText).filter(Boolean);
  if (isRecord(value)) return Object.entries(value).map(([key, item]) => `${key}: ${asText(item)}`).filter(Boolean);
  const text = asText(value);
  return text ? [text] : [];
}

function asText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) return value.map(asText).filter(Boolean).join("; ");
  if (isRecord(value)) {
    const preferred = value.summary || value.text || value.value || value.description || value.status || value.date;
    if (preferred) return asText(preferred);
    return Object.entries(value).map(([key, item]) => `${key}: ${asText(item)}`).join("; ");
  }
  return String(value);
}

function normalizeBeatMissResult(value: unknown) {
  const text = asText(value).toLowerCase();
  if (text.includes("beat")) return "Beat";
  if (text.includes("miss")) return "Miss";
  if (text.includes("line") || text.includes("met")) return "In line";
  return "Unavailable";
}

function normalizeSentiment(value: unknown) {
  const text = asText(value).toLowerCase();
  if (text.includes("bull") || text.includes("positive") || text.includes("optimistic")) return "Bullish";
  if (text.includes("caution") || text.includes("negative") || text.includes("weak")) return "Cautious";
  return "Neutral";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function buildNeedsAiReport(company: CompanyConfig, sourceLinks: Array<{ label: string; url: string }>): LatestCompanyReport {
  return {
    companyId: company.id,
    ticker: company.ticker,
    company: company.name,
    latestStatus: "Research attempted. Public IR documents were discovered, but OPENAI_API_KEY is not configured to extract the full report.",
    upcomingEarnings: "Pending AI extraction from discovered IR materials.",
    investmentTakeaway: `AI-generated opinion: ${company.name} needs AI extraction enabled before EarningsLetter can produce a full investment takeaway.`,
    beatMiss: [
      { metric: "Revenue", actual: "Pending AI extraction", consensus: "Pending AI extraction", result: "Unavailable" },
      { metric: "EPS", actual: "Pending AI extraction", consensus: "Pending AI extraction", result: "Unavailable" }
    ],
    guidance: "Pending AI extraction from discovered public materials.",
    managementSentiment: "Neutral",
    whatChanged: ["Pending AI extraction from discovered public materials."],
    trackedMentions: ["Pending keyword extraction for AI, cloud, tariffs, crypto, and company-specific terms."],
    segments: [{ segment: "Segment breakdown", value: "Pending AI extraction." }],
    analystQuestions: ["Pending transcript/Q&A extraction."],
    risks: ["AI extraction not configured"],
    opportunities: ["Configure OPENAI_API_KEY to enable full automatic research for this company."],
    sourceLinks: sourceLinks.slice(0, 8)
  };
}
