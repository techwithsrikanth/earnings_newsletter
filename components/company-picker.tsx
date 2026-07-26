"use client";

import { useMemo, useState } from "react";
import { Check, Loader2, Mail, Newspaper, Search } from "lucide-react";
import type { CompanyConfig } from "@/types/earnings";

export function CompanyPicker({ companies }: { companies: CompanyConfig[] }) {
  const [email, setEmail] = useState("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>(companies.slice(0, 6).map((company) => company.id));
  const [wantsCompanyAlerts, setWantsCompanyAlerts] = useState(true);
  const [wantsDailyDigest, setWantsDailyDigest] = useState(true);
  const [digestLimit, setDigestLimit] = useState(5);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const filtered = useMemo(() => {
    const term = query.toLowerCase();
    return companies.filter((company) =>
      `${company.name} ${company.ticker} ${company.sector}`.toLowerCase().includes(term)
    );
  }, [companies, query]);

  async function subscribe(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");

    const response = await fetch("/api/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        companies: selected,
        wantsCompanyAlerts,
        wantsDailyDigest,
        digestLimit
      })
    });

    const text = await response.text();
    const body = safeJson(text);
    setStatus(response.ok ? "success" : "error");
    setMessage(body.message ?? (response.ok ? "Check your inbox for the magic link." : "Something went wrong."));
  }

  return (
    <form onSubmit={subscribe} className="grid gap-5 rounded-lg border border-white/10 bg-white/[0.06] p-4 shadow-glow backdrop-blur md:p-5">
      <div className="grid gap-3 md:grid-cols-[1fr_auto]">
        <label className="relative block">
          <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-mint" />
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@company.com"
            className="h-14 w-full rounded-md border border-white/10 bg-ink/80 pl-12 pr-4 text-base text-white outline-none transition focus:border-mint"
          />
        </label>
        <button
          type="submit"
          disabled={
            status === "loading" ||
            (!wantsCompanyAlerts && !wantsDailyDigest) ||
            (wantsCompanyAlerts && selected.length === 0)
          }
          className="inline-flex h-14 items-center justify-center gap-2 rounded-md bg-mint px-6 font-semibold text-ink transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === "loading" ? <Loader2 className="h-5 w-5 animate-spin" /> : <Check className="h-5 w-5" />}
          Subscribe
        </button>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search companies"
          className="h-11 w-full rounded-md border border-white/10 bg-white/[0.04] pl-10 pr-4 text-sm text-white outline-none transition focus:border-mint"
        />
      </div>

      <div className="grid gap-3 rounded-md border border-white/10 bg-white/[0.03] p-3">
        <button
          type="button"
          onClick={() => setWantsCompanyAlerts((value) => !value)}
          className="flex items-start gap-3 text-left"
        >
          <span className={`mt-1 flex h-5 w-5 items-center justify-center rounded border ${wantsCompanyAlerts ? "border-mint bg-mint text-ink" : "border-white/30"}`}>
            {wantsCompanyAlerts ? <Check className="h-3.5 w-3.5" /> : null}
          </span>
          <span>
            <span className="block text-sm font-semibold text-white">Reports for companies I follow</span>
            <span className="block text-xs leading-5 text-white/48">Send only when a followed company has a new earnings report or a new subscription report is queued.</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => setWantsDailyDigest((value) => !value)}
          className="flex items-start gap-3 text-left"
        >
          <span className={`mt-1 flex h-5 w-5 items-center justify-center rounded border ${wantsDailyDigest ? "border-mint bg-mint text-ink" : "border-white/30"}`}>
            {wantsDailyDigest ? <Check className="h-3.5 w-3.5" /> : null}
          </span>
          <span>
            <span className="flex items-center gap-2 text-sm font-semibold text-white"><Newspaper className="h-4 w-4 text-mint" /> Daily major earnings digest</span>
            <span className="block text-xs leading-5 text-white/48">Sent only on days when major companies actually report earnings. No quiet-day emails.</span>
          </span>
        </button>

        {wantsDailyDigest ? (
          <label className="grid gap-1 text-xs text-white/60">
            Max companies in digest
            <select
              value={digestLimit}
              onChange={(event) => setDigestLimit(Number(event.target.value))}
              className="h-10 rounded-md border border-white/10 bg-ink px-3 text-sm text-white outline-none focus:border-mint"
            >
              <option value={5}>Top 5</option>
              <option value={10}>Top 10</option>
              <option value={15}>Top 15</option>
            </select>
          </label>
        ) : null}
      </div>

      <div className="grid max-h-72 gap-2 overflow-auto pr-1 sm:grid-cols-2">
        {filtered.map((company) => {
          const active = selected.includes(company.id);
          return (
            <button
              type="button"
              key={company.id}
              onClick={() =>
                setSelected((current) =>
                  active ? current.filter((id) => id !== company.id) : [...current, company.id]
                )
              }
              className={`flex min-h-16 items-center gap-3 rounded-md border p-3 text-left transition ${
                active
                  ? "border-mint bg-mint/12 text-white"
                  : "border-white/10 bg-white/[0.03] text-white/72 hover:border-white/30"
              }`}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-white text-xs font-black text-ink">
                {company.logoMark}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-semibold">{company.name}</span>
                <span className="block text-xs text-white/45">{company.ticker} · {company.sector}</span>
              </span>
            </button>
          );
        })}
      </div>

      {message ? (
        <p className={`text-sm ${status === "error" ? "text-red-300" : "text-mint"}`}>{message}</p>
      ) : (
        <p className="text-sm text-white/48">Company reports send after your subscription is queued. Daily digest emails send only on days with real earnings events.</p>
      )}
    </form>
  );
}

function safeJson(text: string): { message?: string } {
  if (!text) return {};
  try {
    return JSON.parse(text) as { message?: string };
  } catch {
    return {};
  }
}
