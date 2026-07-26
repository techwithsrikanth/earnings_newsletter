export type BeatMissRow = {
  metric: string;
  actual: string;
  consensus: string;
  result: "Beat" | "Miss" | "In line" | "Unavailable";
};

export type SegmentRow = {
  segment: string;
  value: string;
};

export type SourceLink = {
  label: string;
  url: string;
};

export type LatestCompanyReport = {
  companyId: string;
  ticker: string;
  company: string;
  latestStatus: string;
  upcomingEarnings: string;
  investmentTakeaway: string;
  beatMiss: BeatMissRow[];
  guidance: string;
  managementSentiment: "Bullish" | "Neutral" | "Cautious";
  whatChanged: string[];
  trackedMentions: string[];
  segments: SegmentRow[];
  analystQuestions: string[];
  risks: string[];
  opportunities: string[];
  sourceLinks: SourceLink[];
};
