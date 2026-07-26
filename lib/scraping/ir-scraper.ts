import { chromium } from "playwright";
import type { CompanyConfig, EarningsDocument, EarningsDocumentKind } from "@/types/earnings";
import { extractCandidateLinks, extractPdfText, extractReadableText } from "./extract";
import { withRetry } from "./retry";

function classifyDocument(title: string, url: string): EarningsDocumentKind {
  const haystack = `${title} ${url}`.toLowerCase();
  if (haystack.includes("transcript")) return "transcript";
  if (haystack.includes("8-k") || haystack.includes("form-8") || haystack.includes("form 8")) return "sec_8k";
  if (haystack.includes("presentation") || haystack.includes("slides")) return "presentation";
  if (haystack.includes("guidance") || haystack.includes("outlook")) return "guidance";
  if (haystack.includes("release") || haystack.includes("results") || haystack.includes("earnings")) return "press_release";
  return "webpage";
}

export async function discoverEarningsDocuments(company: CompanyConfig): Promise<EarningsDocument[]> {
  return withRetry(async () => {
    const browser = await chromium.launch({ headless: true });
    try {
      const page = await browser.newPage({ userAgent: "EarningsLetterBot/1.0 public IR earnings monitor" });
      page.setDefaultTimeout(20_000);
      await page.goto(company.irUrl, { waitUntil: "domcontentloaded" });
      await dismissCommonPopups(page);
      const html = await page.content();
      const links = extractCandidateLinks(company.irUrl, html);
      const documents: EarningsDocument[] = [
        {
          kind: "webpage",
          url: company.irUrl,
          title: `${company.name} investor relations`,
          text: extractReadableText(html),
          fetchedAt: new Date().toISOString(),
          contentType: "text/html"
        }
      ];

      for (const link of links) {
        const response = await page.request.get(link.url, { timeout: 20_000 });
        if (!response.ok()) continue;
        const contentType = response.headers()["content-type"] ?? "";
        const body = Buffer.from(await response.body());
        const isPdf = contentType.includes("pdf") || link.url.toLowerCase().endsWith(".pdf");
        const text = isPdf ? await extractPdfText(body) : extractReadableText(body.toString("utf8"));
        if (text.length < 400) continue;
        documents.push({
          kind: classifyDocument(link.title, link.url),
          url: link.url,
          title: link.title,
          text,
          fetchedAt: new Date().toISOString(),
          contentType
        });
      }

      return documents;
    } finally {
      await browser.close();
    }
  }, { label: `${company.name} IR discovery`, attempts: 3, delayMs: 1500 });
}

async function dismissCommonPopups(page: import("playwright").Page) {
  const labels = ["Accept", "Accept All", "I Agree", "Close", "Continue"];
  for (const label of labels) {
    const button = page.getByRole("button", { name: new RegExp(label, "i") }).first();
    if (await button.isVisible().catch(() => false)) {
      await button.click().catch(() => undefined);
      return;
    }
  }
}
