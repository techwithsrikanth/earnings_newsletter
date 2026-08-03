import { topCompanies } from "@/lib/company/top-companies";

export type StockSearchResult = {
  id: string;
  symbol: string;
  name: string;
  exchange: "NASDAQ" | "NYSE";
  sector: "Market";
  logoMark: string;
  irUrl: string;
  curatedCompanyId?: string;
};

const nasdaqListedUrl = "https://www.nasdaqtrader.com/dynamic/SymDir/nasdaqlisted.txt";
const otherListedUrl = "https://www.nasdaqtrader.com/dynamic/SymDir/otherlisted.txt";
const cacheTtlMs = 6 * 60 * 60 * 1000;

let cachedUniverse: { fetchedAt: number; stocks: StockSearchResult[] } | null = null;

export async function searchStocks(query: string, limit = 12) {
  const normalizedQuery = query.trim().toLowerCase();
  const stocks = await getStockUniverse();

  if (!normalizedQuery) {
    return prioritizeCurated(stocks).slice(0, limit);
  }

  return stocks
    .map((stock) => ({
      stock,
      score: scoreStock(stock, normalizedQuery)
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.stock.symbol.localeCompare(b.stock.symbol))
    .slice(0, limit)
    .map((item) => item.stock);
}

export async function getStockBySymbol(symbol: string) {
  const normalized = normalizeSymbol(symbol);
  const stocks = await getStockUniverse();
  return stocks.find((stock) => normalizeSymbol(stock.symbol) === normalized) ?? null;
}

async function getStockUniverse() {
  if (cachedUniverse && Date.now() - cachedUniverse.fetchedAt < cacheTtlMs) {
    return cachedUniverse.stocks;
  }

  const [nasdaqText, otherText] = await Promise.all([
    fetchSymbolFile(nasdaqListedUrl),
    fetchSymbolFile(otherListedUrl)
  ]);

  const stocks = dedupeStocks([
    ...parseNasdaqListed(nasdaqText),
    ...parseOtherListed(otherText)
  ]);

  cachedUniverse = { fetchedAt: Date.now(), stocks };
  return stocks;
}

async function fetchSymbolFile(url: string) {
  const response = await fetch(url, { next: { revalidate: 21_600 } });
  if (!response.ok) {
    throw new Error(`Unable to fetch stock symbol directory: ${response.status}`);
  }

  return response.text();
}

function parseNasdaqListed(text: string): StockSearchResult[] {
  const rows = parsePipeRows(text);
  return rows
    .filter((row) => row["Symbol"] && row["Security Name"])
    .filter((row) => row["Test Issue"] !== "Y" && row["ETF"] !== "Y")
    .filter((row) => looksLikeCommonStock(row["Symbol"], row["Security Name"]))
    .map((row) => buildStock(row["Symbol"], cleanSecurityName(row["Security Name"]), "NASDAQ"));
}

function parseOtherListed(text: string): StockSearchResult[] {
  const rows = parsePipeRows(text);
  return rows
    .filter((row) => row["ACT Symbol"] && row["Security Name"])
    .filter((row) => row["Exchange"] === "N")
    .filter((row) => row["Test Issue"] !== "Y" && row["ETF"] !== "Y")
    .filter((row) => looksLikeCommonStock(row["ACT Symbol"], row["Security Name"]))
    .map((row) => buildStock(row["ACT Symbol"], cleanSecurityName(row["Security Name"]), "NYSE"));
}

function parsePipeRows(text: string) {
  const lines = text.trim().split(/\r?\n/).filter((line) => line && !line.startsWith("File Creation Time"));
  const headers = lines[0]?.split("|") ?? [];
  return lines.slice(1).map((line) => {
    const values = line.split("|");
    return Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""]));
  });
}

function buildStock(symbol: string, name: string, exchange: "NASDAQ" | "NYSE"): StockSearchResult {
  const curated = topCompanies.find((company) => normalizeSymbol(company.ticker) === normalizeSymbol(symbol));
  const displayName = curated?.name ?? name;

  return {
    id: curated?.id ?? normalizeSymbol(symbol).toLowerCase(),
    symbol,
    name: displayName,
    exchange,
    sector: "Market",
    logoMark: curated?.logoMark ?? symbol.replace(/[^A-Z]/gi, "").slice(0, 4).toUpperCase(),
    irUrl: curated?.irUrl ?? guessInvestorRelationsUrl(displayName),
    curatedCompanyId: curated?.id
  };
}

function dedupeStocks(stocks: StockSearchResult[]) {
  const seen = new Set<string>();
  const deduped: StockSearchResult[] = [];

  for (const stock of stocks) {
    const key = normalizeSymbol(stock.symbol);
    if (!seen.has(key)) {
      seen.add(key);
      deduped.push(stock);
    }
  }

  return deduped;
}

function prioritizeCurated(stocks: StockSearchResult[]) {
  const curatedSymbols = new Set(topCompanies.map((company) => normalizeSymbol(company.ticker)));
  return [...stocks].sort((a, b) => Number(curatedSymbols.has(normalizeSymbol(b.symbol))) - Number(curatedSymbols.has(normalizeSymbol(a.symbol))));
}

function scoreStock(stock: StockSearchResult, query: string) {
  const symbol = stock.symbol.toLowerCase();
  const name = stock.name.toLowerCase();

  if (symbol === query) return 100;
  if (symbol.startsWith(query)) return 80;
  if (name.startsWith(query)) return 60;
  if (name.includes(query)) return 35;
  if (symbol.includes(query)) return 25;
  return 0;
}

function looksLikeCommonStock(symbol: string, name: string) {
  const blockedName = /\b(etf|etn|fund|trust|warrant|right|unit|preferred|depositary|note|bond|subordinated|debenture|index|income shares)\b/i;
  const blockedSymbol = /[$^+*=/]|\.W$|\.U$|\.R$/i;
  return Boolean(symbol) && !blockedSymbol.test(symbol) && !blockedName.test(name);
}

function cleanSecurityName(name: string) {
  return name
    .replace(/\s*-\s*Common Stock$/i, "")
    .replace(/\s*Common Stock$/i, "")
    .replace(/\s*Class [A-Z] Ordinary Shares$/i, "")
    .trim();
}

function guessInvestorRelationsUrl(name: string) {
  const slug = name
    .replace(/\(.*?\)/g, "")
    .replace(/\b(incorporated|inc|corp|corporation|company|co|holdings|holding|plc|ltd|limited|ordinary shares|class [a-z])\b/gi, "")
    .replace(/[^a-z0-9]+/gi, "")
    .toLowerCase();

  return slug ? `https://investors.${slug}.com` : "https://www.sec.gov/search-filings";
}

function normalizeSymbol(symbol: string) {
  return symbol.replace(/\s+/g, "").toUpperCase();
}
