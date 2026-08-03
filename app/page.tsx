import { Activity, Clock, FileSearch, MailCheck, ShieldCheck, Sparkles } from "lucide-react";
import { CompanyPicker } from "@/components/company-picker";
import { EmailPreview } from "@/components/email-preview";
import { StockReportSearch } from "@/components/stock-report-search";
import { topCompanies } from "@/lib/company/top-companies";

const logoStrip = topCompanies.slice(0, 14);

export default function Home() {
  return (
    <main className="min-h-screen bg-ink text-white">
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(126,228,196,0.20),transparent_42%),linear-gradient(135deg,rgba(12,47,47,0.95),rgba(7,16,19,1)_52%,rgba(214,170,85,0.12))]" />
        <div className="relative mx-auto grid min-h-[92vh] max-w-7xl content-center gap-10 px-5 py-10 lg:grid-cols-[1.02fr_.98fr] lg:px-8">
          <div className="flex flex-col justify-center">
            <div className="mb-8 inline-flex w-fit items-center gap-2 rounded-full border border-mint/30 bg-mint/10 px-4 py-2 text-sm text-mint">
              <Sparkles className="h-4 w-4" />
              Public IR sourced. Inbox first.
            </div>
            <h1 className="max-w-4xl text-5xl font-semibold leading-[1.02] tracking-normal md:text-7xl">
              Never read another 40-page earnings report.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-white/68 md:text-xl">
              Receive AI-generated earnings summaries in your inbox within minutes.
            </p>
            <div className="mt-8 max-w-3xl">
              <CompanyPicker companies={topCompanies} />
            </div>
          </div>
          <div className="flex items-center">
            <EmailPreview />
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 bg-pine/35 px-5 py-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-3">
          {logoStrip.map((company) => (
            <div key={company.id} className="flex h-12 items-center gap-2 rounded-md border border-white/10 bg-white/[0.04] px-4 text-sm text-white/72">
              <span className="font-black text-mint">{company.logoMark}</span>
              {company.name}
            </div>
          ))}
        </div>
      </section>

      <section className="border-b border-white/10 bg-[#081316] px-5 py-16">
        <div className="mx-auto grid max-w-7xl gap-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-sm font-black uppercase tracking-[0.18em] text-mint/70">Research desk</p>
            <h2 className="mt-3 text-4xl font-semibold leading-tight text-white">Search any covered stock before subscribing.</h2>
            <p className="mt-4 text-lg leading-8 text-white/60">
              Read the latest earnings snapshot in the browser, then send that exact report to your inbox when you want to keep it.
            </p>
          </div>
          <StockReportSearch companies={topCompanies} />
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-5 py-20 md:grid-cols-3 lg:px-8">
        {[
          [FileSearch, "Public-source collection", "The crawler visits Investor Relations pages, gathers releases, presentations, 8-Ks, guidance, and transcripts, then stores raw source text."],
          [Activity, "Structured AI analysis", "OpenAI transforms noisy documents into normalized metrics, quotes, positives, negatives, risks, opportunities, and analyst questions."],
          [MailCheck, "Email-native delivery", "Subscribers receive a responsive visual HTML report instead of another portal to check."]
        ].map(([Icon, title, copy]) => (
          <div key={String(title)} className="rounded-lg border border-white/10 bg-white/[0.04] p-6">
            <Icon className="h-7 w-7 text-mint" />
            <h2 className="mt-5 text-xl font-semibold">{String(title)}</h2>
            <p className="mt-3 leading-7 text-white/58">{String(copy)}</p>
          </div>
        ))}
      </section>

      <section className="border-y border-white/10 bg-cloud px-5 py-20 text-ink">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[.9fr_1.1fr] lg:px-8">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.18em] text-pine/60">Pipeline</p>
            <h2 className="mt-3 text-4xl font-semibold leading-tight">Built for the earnings-release scramble.</h2>
          </div>
          <div className="grid gap-3">
            {[
              ["1", "Vercel Cron checks company IR pages every hour."],
              ["2", "New-quarter detection prevents duplicate emails."],
              ["3", "Transcript fetches retry because calls often post later."],
              ["4", "Resend delivers the final report and Supabase keeps a full audit trail."]
            ].map(([step, copy]) => (
              <div key={step} className="grid grid-cols-[48px_1fr] items-center rounded-lg border border-ink/10 bg-white p-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-md bg-ink font-bold text-mint">{step}</span>
                <p className="text-ink/74">{copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-5 py-20 md:grid-cols-3 lg:px-8">
        {[
          [Clock, "How fast is it?", "The goal is 5-10 minutes after materials appear publicly. Transcript-dependent sections retry when the call transcript is delayed."],
          [ShieldCheck, "Do you use paid earnings APIs?", "No. The system is designed around public Investor Relations pages and SEC material linked from those pages."],
          [Sparkles, "Can I export summaries?", "Yes. The pipeline generates TLDR, Markdown, JSON, Twitter thread, LinkedIn post, RSS-ready and API-ready data."]
        ].map(([Icon, question, answer]) => (
          <div key={String(question)} className="rounded-lg border border-white/10 bg-white/[0.04] p-6">
            <Icon className="h-6 w-6 text-brass" />
            <h3 className="mt-5 text-lg font-semibold">{String(question)}</h3>
            <p className="mt-3 leading-7 text-white/58">{String(answer)}</p>
          </div>
        ))}
      </section>

      <footer className="border-t border-white/10 px-5 py-8 text-sm text-white/48">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <p className="font-semibold text-white">EarningsLetter</p>
          <p>AI earnings reports from public company Investor Relations materials.</p>
        </div>
      </footer>
    </main>
  );
}
