import OpenAI from "openai";
import { z } from "zod";
import { env } from "@/lib/env";
import type { CompanyConfig, EarningsDocument, EarningsSummary } from "@/types/earnings";

const list = z.array(z.string()).default([]);

const summarySchema = z.object({
  company: z.string(),
  quarter: z.string(),
  revenue: z.string().default("Not disclosed"),
  revenue_growth: z.string().default("Not disclosed"),
  eps: z.string().default("Not disclosed"),
  eps_estimate: z.string().default("Not disclosed"),
  guidance: z.string().default("Not disclosed"),
  operating_margin: z.string().default("Not disclosed"),
  gross_margin: z.string().default("Not disclosed"),
  capex: z.string().default("Not disclosed"),
  buybacks: z.string().default("Not disclosed"),
  cash: z.string().default("Not disclosed"),
  debt: z.string().default("Not disclosed"),
  ceo_quotes: list,
  cfo_quotes: list,
  key_products: list,
  ai_mentions: list,
  cloud_mentions: list,
  risks: list,
  opportunities: list,
  positives: list,
  negatives: list,
  takeaways: list,
  analyst_questions: list,
  tldr: z.string().default(""),
  twitter_thread: list,
  linkedin_post: z.string().default(""),
  markdown_summary: z.string().default("")
});

export async function generateEarningsSummary(company: CompanyConfig, documents: EarningsDocument[]) {
  if (!env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is required to generate earnings summaries.");
  }

  const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  const sourceText = documents
    .map((doc) => `SOURCE: ${doc.title}\nTYPE: ${doc.kind}\nURL: ${doc.url}\n${doc.text}`)
    .join("\n\n---\n\n")
    .slice(0, 180_000);

  const response = await openai.chat.completions.create({
    model: env.OPENAI_MODEL,
    response_format: { type: "json_object" },
    temperature: 0.2,
    messages: [
      {
        role: "system",
        content:
          "You are an expert public-company earnings analyst. Extract only what is supported by the supplied Investor Relations materials. Return strict JSON matching the requested fields."
      },
      {
        role: "user",
        content: `Company: ${company.name} (${company.ticker}). Build the earnings JSON with revenue, EPS, guidance, margins, cash/debt, quotes, positives, negatives, analyst questions, TLDR, social summaries, and markdown summary.\n\n${sourceText}`
      }
    ]
  });

  const content = response.choices[0]?.message.content;
  if (!content) {
    throw new Error("OpenAI returned an empty summary.");
  }

  return summarySchema.parse(JSON.parse(content)) satisfies EarningsSummary;
}
