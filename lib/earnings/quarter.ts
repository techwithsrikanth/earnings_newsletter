import type { EarningsDocument } from "@/types/earnings";

export function inferQuarter(documents: EarningsDocument[]) {
  const text = documents.map((document) => `${document.title} ${document.text.slice(0, 2000)}`).join(" ");
  const explicit = text.match(/\b(Q[1-4]\s+(?:FY\s*)?20\d{2}|(?:first|second|third|fourth)\s+quarter\s+20\d{2})\b/i);
  if (explicit) return normalizeQuarter(explicit[0]);

  const year = text.match(/\b20\d{2}\b/)?.[0] ?? new Date().getUTCFullYear().toString();
  const month = new Date().getUTCMonth();
  const q = Math.floor(month / 3) + 1;
  return `Q${q} ${year}`;
}

function normalizeQuarter(value: string) {
  const lower = value.toLowerCase();
  const year = value.match(/20\d{2}/)?.[0] ?? new Date().getUTCFullYear().toString();
  if (lower.includes("first")) return `Q1 ${year}`;
  if (lower.includes("second")) return `Q2 ${year}`;
  if (lower.includes("third")) return `Q3 ${year}`;
  if (lower.includes("fourth")) return `Q4 ${year}`;
  return value.replace(/\s+/g, " ").replace(/FY\s*/i, "").trim();
}
