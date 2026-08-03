export type CompanySector =
  | "Technology"
  | "Consumer"
  | "Financials"
  | "Healthcare"
  | "Energy"
  | "Industrial"
  | "Luxury"
  | "International"
  | "Market";

export type CompanyConfig = {
  id: string;
  name: string;
  ticker: string;
  sector: CompanySector;
  irUrl: string;
  logoMark: string;
  aliases?: string[];
};

export type EarningsDocumentKind =
  | "press_release"
  | "guidance"
  | "presentation"
  | "sec_8k"
  | "transcript"
  | "webpage";

export type EarningsDocument = {
  kind: EarningsDocumentKind;
  url: string;
  title: string;
  text: string;
  fetchedAt: string;
  contentType?: string;
};

export type EarningsSummary = {
  company: string;
  quarter: string;
  revenue: string;
  revenue_growth: string;
  eps: string;
  eps_estimate: string;
  guidance: string;
  operating_margin: string;
  gross_margin: string;
  capex: string;
  buybacks: string;
  cash: string;
  debt: string;
  ceo_quotes: string[];
  cfo_quotes: string[];
  key_products: string[];
  ai_mentions: string[];
  cloud_mentions: string[];
  risks: string[];
  opportunities: string[];
  positives: string[];
  negatives: string[];
  takeaways: string[];
  analyst_questions: string[];
  tldr: string;
  twitter_thread: string[];
  linkedin_post: string;
  markdown_summary: string;
};

export type PipelineResult = {
  companyId: string;
  quarter: string;
  processed: boolean;
  reason?: string;
  emailHtml?: string;
  summary?: EarningsSummary;
};
