import { describe, expect, it } from "vitest";
import { renderReportEmail } from "../lib/email/render-report";
import { topCompanies } from "../lib/company/top-companies";
import type { EarningsSummary } from "../types/earnings";

const summary: EarningsSummary = {
  company: "Apple",
  quarter: "Q2 2026",
  revenue: "$100B",
  revenue_growth: "8%",
  eps: "$2.00",
  eps_estimate: "$1.90",
  guidance: "Raised",
  operating_margin: "31%",
  gross_margin: "46%",
  capex: "$4B",
  buybacks: "$20B",
  cash: "$65B",
  debt: "$95B",
  ceo_quotes: ["We are pleased with our results."],
  cfo_quotes: [],
  key_products: ["iPhone"],
  ai_mentions: ["Apple Intelligence"],
  cloud_mentions: [],
  risks: ["FX"],
  opportunities: ["Services"],
  positives: ["Margin expansion"],
  negatives: ["China softness"],
  takeaways: ["Revenue beat expectations"],
  analyst_questions: [],
  tldr: "Apple beat and raised.",
  twitter_thread: [],
  linkedin_post: "",
  markdown_summary: ""
};

describe("renderReportEmail", () => {
  it("renders escaped premium HTML", () => {
    const html = renderReportEmail(topCompanies[0], summary);
    expect(html).toContain("Apple Q2 2026 Earnings Letter");
    expect(html).toContain("Apple beat and raised.");
    expect(html).toContain("Revenue beat expectations");
  });
});
