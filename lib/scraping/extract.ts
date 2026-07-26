import * as cheerio from "cheerio";
import pdfParse from "pdf-parse";

export function extractReadableText(html: string) {
  const $ = cheerio.load(html);
  $("script, style, noscript, svg, form, nav, footer").remove();
  return $("body")
    .text()
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120_000);
}

export function extractCandidateLinks(baseUrl: string, html: string) {
  const $ = cheerio.load(html);
  const candidates: Array<{ title: string; url: string }> = [];
  const earningsPattern = /(earnings|results|quarter|financial|presentation|transcript|webcast|8-k|form 8-k|release)/i;

  $("a[href]").each((_, element) => {
    const href = $(element).attr("href");
    const title = $(element).text().replace(/\s+/g, " ").trim();
    if (!href || !earningsPattern.test(`${title} ${href}`)) {
      return;
    }

    try {
      candidates.push({ title: title || href, url: new URL(href, baseUrl).toString() });
    } catch {
      // Ignore malformed IR links.
    }
  });

  return candidates.slice(0, 20);
}

export async function extractPdfText(buffer: Buffer) {
  const parsed = await pdfParse(buffer);
  return parsed.text.replace(/\s+/g, " ").trim().slice(0, 120_000);
}
