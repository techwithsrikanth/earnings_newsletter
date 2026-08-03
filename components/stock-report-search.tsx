"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Loader2, Mail, Search, Send, TrendingUp } from "lucide-react";
import type { CompanyConfig } from "@/types/earnings";
import type { LatestCompanyReport } from "@/lib/reports/types";
import type { StockSearchResult } from "@/lib/stocks/symbol-directory";

type Status = "idle" | "loading" | "success" | "error";

export function StockReportSearch({ companies }: { companies: CompanyConfig[] }) {
  const [query, setQuery] = useState("");
  const [selectedStock, setSelectedStock] = useState<StockSearchResult | null>(null);
  const [suggestions, setSuggestions] = useState<StockSearchResult[]>(() => companies.slice(0, 8).map(companyToStock));
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [report, setReport] = useState<LatestCompanyReport | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [searchStatus, setSearchStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [emailStatus, setEmailStatus] = useState<Status>("idle");
  const [emailMessage, setEmailMessage] = useState("");

  const popularStocks = useMemo(() => companies.slice(0, 8).map(companyToStock), [companies]);

  useEffect(() => {
    const term = query.trim();
    if (selectedStock && term === `${selectedStock.name} (${selectedStock.symbol})`) {
      return;
    }

    if (!term) {
      setSuggestions(popularStocks);
      setSearchStatus("idle");
      return;
    }

    const controller = new AbortController();
    setSearchStatus("loading");
    const timeoutId = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/stocks/search?q=${encodeURIComponent(term)}&limit=12`, {
          signal: controller.signal
        });
        const text = await response.text();
        const body = safeJson<{ stocks?: StockSearchResult[] }>(text);
        setSuggestions(response.ok ? body.stocks ?? [] : []);
        setSearchStatus(response.ok ? "success" : "error");
      } catch (error) {
        if (!(error instanceof DOMException && error.name === "AbortError")) {
          setSuggestions([]);
          setSearchStatus("error");
        }
      }
    }, 180);

    return () => {
      controller.abort();
      window.clearTimeout(timeoutId);
    };
  }, [popularStocks, query, selectedStock]);

  async function loadReport(stock: StockSearchResult) {
    setSelectedStock(stock);
    setSuggestionsOpen(false);
    setQuery(`${stock.name} (${stock.symbol})`);
    setReport(null);
    setMessage("");
    setEmailMessage("");
    setStatus("loading");

    const response = await fetch(reportUrl(stock));
    const text = await response.text();
    const body = safeJson<{ report?: LatestCompanyReport; message?: string }>(text);

    if (!response.ok || !body.report) {
      setStatus("error");
      setMessage(body.message ?? "Unable to load this earnings report.");
      return;
    }

    setReport(body.report);
    setStatus("success");
  }

  async function sendReport(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedStock) return;

    setEmailStatus("loading");
    setEmailMessage("");

    const response = await fetch(`/api/reports/company/${encodeURIComponent(selectedStock.id)}/email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        symbol: selectedStock.symbol,
        name: selectedStock.name,
        exchange: selectedStock.exchange,
        irUrl: selectedStock.irUrl,
        report
      })
    });

    const text = await response.text();
    const body = safeJson<{ message?: string }>(text);
    setEmailStatus(response.ok ? "success" : "error");
    setEmailMessage(body.message ?? (response.ok ? "Report sent." : "Unable to send report."));
  }

  return (
    <div className="grid gap-5">
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-4 h-5 w-5 text-mint" />
          <input
            type="search"
            value={query}
            onFocus={() => setSuggestionsOpen(true)}
            onBlur={() => window.setTimeout(() => setSuggestionsOpen(false), 120)}
            onChange={(event) => {
              setSuggestionsOpen(true);
              setQuery(event.target.value);
              setSelectedStock(null);
              setReport(null);
              setMessage("");
            }}
            placeholder="Search NASDAQ/NYSE by company or ticker, e.g. Apple, JPM, NVIDIA"
            className="h-14 w-full rounded-md border border-white/10 bg-ink/80 pl-12 pr-4 text-base text-white outline-none transition focus:border-mint"
          />
          {suggestionsOpen ? (
            <div className="absolute z-20 mt-2 grid max-h-80 w-full gap-1 overflow-auto rounded-md border border-white/10 bg-[#0b181b] p-2 shadow-glow">
              {searchStatus === "loading" ? (
                <div className="flex items-center gap-2 px-3 py-2 text-sm text-white/50">
                  <Loader2 className="h-4 w-4 animate-spin text-mint" />
                  Searching listed stocks...
                </div>
              ) : null}
              {suggestions.map((company) => (
                <button
                  key={company.id}
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => loadReport(company)}
                  className="grid grid-cols-[44px_1fr_auto] items-center gap-3 rounded-md px-3 py-2 text-left text-white/76 transition hover:bg-white/[0.06] hover:text-white"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-md bg-white text-xs font-black text-ink">
                    {company.logoMark}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{company.name}</span>
                    <span className="block text-xs text-white/45">{company.symbol} - {company.exchange}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-mint" />
                </button>
              ))}
              {searchStatus !== "loading" && suggestions.length === 0 ? (
                <div className="px-3 py-2 text-sm text-white/50">No listed NASDAQ/NYSE stocks found.</div>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <TrendingUp className="h-4 w-4 text-brass" />
            On-site earnings lookup
          </div>
            <p className="mt-2 text-sm leading-6 text-white/56">
            Search NASDAQ and NYSE stocks, read the latest earnings summary on the website, then email that exact report to yourself.
          </p>
        </div>
      </div>

      {status === "loading" ? (
        <div className="flex min-h-72 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04]">
          <div className="flex items-center gap-3 text-white/70">
            <Loader2 className="h-5 w-5 animate-spin text-mint" />
            Loading earnings report...
          </div>
        </div>
      ) : null}

      {status === "error" ? (
        <div className="rounded-lg border border-red-300/20 bg-red-500/10 p-5 text-sm text-red-200">{message}</div>
      ) : null}

      {report ? (
        <article className="grid gap-5 rounded-lg border border-white/10 bg-white/[0.05] p-4 md:p-5">
          <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
            <div>
              <div className="text-sm font-black uppercase tracking-[0.18em] text-mint">{report.ticker}</div>
              <h3 className="mt-2 text-3xl font-semibold text-white md:text-4xl">{report.company}</h3>
              <p className="mt-3 leading-7 text-white/62">{report.latestStatus}</p>
              <p className="mt-1 leading-7 text-white/62"><strong className="text-white">Upcoming:</strong> {report.upcomingEarnings}</p>
            </div>

            <form onSubmit={sendReport} className="grid content-start gap-3 rounded-md border border-white/10 bg-ink/70 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Mail className="h-4 w-4 text-mint" />
                Email this report
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@email.com"
                className="h-11 rounded-md border border-white/10 bg-white/[0.04] px-3 text-sm text-white outline-none transition focus:border-mint"
              />
              <button
                type="submit"
                disabled={emailStatus === "loading"}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-mint px-4 text-sm font-semibold text-ink transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {emailStatus === "loading" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                Send report
              </button>
              {emailMessage ? (
                <p className={`text-xs leading-5 ${emailStatus === "error" ? "text-red-200" : "text-mint"}`}>{emailMessage}</p>
              ) : null}
            </form>
          </div>

          <div className="rounded-md bg-mint/10 p-4">
            <div className="text-sm font-semibold text-mint">One-line investment takeaway</div>
            <p className="mt-2 leading-7 text-white/78">{report.investmentTakeaway}</p>
          </div>

          <section className="grid gap-3">
            <h4 className="text-lg font-semibold text-white">Beat/Miss table</h4>
            <div className="overflow-auto rounded-md border border-white/10">
              <table className="w-full min-w-[620px] border-collapse text-sm">
                <thead className="bg-white/[0.06] text-left text-white">
                  <tr>
                    <th className="p-3">Metric</th>
                    <th className="p-3">Actual</th>
                    <th className="p-3">Consensus</th>
                    <th className="p-3">Result</th>
                  </tr>
                </thead>
                <tbody>
                  {report.beatMiss.map((row) => (
                    <tr key={`${row.metric}-${row.actual}`} className="border-t border-white/10 text-white/66">
                      <td className="p-3 font-semibold text-white">{row.metric}</td>
                      <td className="p-3">{row.actual}</td>
                      <td className="p-3">{row.consensus}</td>
                      <td className="p-3">{row.result}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="grid gap-4 md:grid-cols-2">
            <ReportList title="What changed from last quarter?" items={report.whatChanged} />
            <ReportList title="Tracked mentions" items={report.trackedMentions} />
            <ReportList title="Top analyst questions" items={report.analystQuestions} ordered />
            <ReportList title="Risks" items={report.risks} />
          </div>

          <section className="grid gap-3">
            <h4 className="text-lg font-semibold text-white">Segment revenue breakdown</h4>
            <div className="grid gap-2 md:grid-cols-2">
              {report.segments.map((segment) => (
                <div key={`${segment.segment}-${segment.value}`} className="rounded-md border border-white/10 bg-white/[0.03] p-3">
                  <div className="text-sm font-semibold text-white">{segment.segment}</div>
                  <div className="mt-1 text-sm leading-6 text-white/58">{segment.value}</div>
                </div>
              ))}
            </div>
          </section>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-md border border-white/10 bg-white/[0.03] p-4">
              <h4 className="text-lg font-semibold text-white">Guidance and sentiment</h4>
              <p className="mt-3 text-sm leading-6 text-white/62"><strong className="text-white">Guidance:</strong> {report.guidance}</p>
              <p className="mt-2 text-sm leading-6 text-white/62"><strong className="text-white">Management sentiment:</strong> {report.managementSentiment}</p>
            </div>
            <ReportList title="Opportunities" items={report.opportunities} />
          </div>

          <section className="grid gap-3">
            <h4 className="text-lg font-semibold text-white">Source links</h4>
            <div className="flex flex-wrap gap-2">
              {report.sourceLinks.map((source) => (
                <a
                  key={`${source.label}-${source.url}`}
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-md border border-mint/25 bg-mint/10 px-3 py-2 text-sm font-semibold text-mint transition hover:bg-mint hover:text-ink"
                >
                  {source.label}
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </section>
        </article>
      ) : null}
    </div>
  );
}

function ReportList({ title, items, ordered = false }: { title: string; items: string[]; ordered?: boolean }) {
  const ListTag = ordered ? "ol" : "ul";
  return (
    <section className="rounded-md border border-white/10 bg-white/[0.03] p-4">
      <h4 className="text-lg font-semibold text-white">{title}</h4>
      <ListTag className={`mt-3 grid gap-2 text-sm leading-6 text-white/62 ${ordered ? "list-decimal pl-5" : "list-disc pl-5"}`}>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ListTag>
    </section>
  );
}

function companyToStock(company: CompanyConfig): StockSearchResult {
  return {
    id: company.id,
    symbol: company.ticker,
    name: company.name,
    exchange: "NASDAQ",
    sector: "Market",
    logoMark: company.logoMark,
    irUrl: company.irUrl,
    curatedCompanyId: company.id
  };
}

function reportUrl(stock: StockSearchResult) {
  const params = new URLSearchParams({
    symbol: stock.symbol,
    name: stock.name,
    exchange: stock.exchange,
    irUrl: stock.irUrl
  });

  return `/api/reports/company/${encodeURIComponent(stock.curatedCompanyId ?? stock.id)}?${params.toString()}`;
}

function safeJson<T>(text: string): Partial<T> {
  if (!text) return {};
  try {
    return JSON.parse(text) as Partial<T>;
  } catch {
    return {};
  }
}
