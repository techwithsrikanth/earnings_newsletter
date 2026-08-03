# EarningsLetter

EarningsLetter is a production-ready Next.js SaaS for AI-generated earnings newsletters. Users enter an email, choose the companies they follow, and receive concise earnings research by email instead of reading investor decks, SEC filings, and call transcripts manually.

## What Subscribers Receive

### 1. Welcome Email

Sent immediately after signup.
<img width="1497" height="662" alt="image" src="https://github.com/user-attachments/assets/7155ba97-215d-4828-a217-63268a4cd238" />

```text
You are subscribed to EarningsLetter.

We will watch public Investor Relations materials and send concise
AI-generated earnings letters for the companies you follow.

You are currently following:

Apple, Microsoft, NVIDIA, Amazon, Alphabet

Future reports are sent automatically when new earnings materials are detected.
```

### 2. Company Research Report

Sent after the research job finishes. This email is slower by design because it performs real earnings research before sending.

```text
EL
Your EarningsLetter research report

Latest public earnings snapshot for your subscriptions:
Apple, Microsoft, NVIDIA

------------------------------------------------------------
APPLE (AAPL)
Latest reported: FY26 Q2, quarter ended March 28, 2026.
Upcoming earnings: FY26 Q3 scheduled for July 30, 2026.

One-line investment takeaway
AI-generated opinion: Apple delivered a strong iPhone and Services
quarter, but investors still need proof that AI features can deepen
the moat without pressuring margins.

Beat/Miss table
Metric          Actual     Consensus               Result
Revenue         $111.2B    About $109.7B-$110.0B   Beat
Diluted EPS     $2.01      About $1.94-$1.95       Beat

Guidance and sentiment
Guidance changes: Positive. June-quarter revenue growth guided to 14%-17%.
Management sentiment: Bullish

What changed from last quarter?
- March-quarter records across revenue, iPhone, EPS, operating cash flow, and Services.
- Services reached another all-time revenue high.
- Dividend raised 4% and $100B added buyback authorization.

Tracked keyword mentions: AI, cloud, tariffs, crypto
- Apple Intelligence remained central to the product narrative.
- Analysts asked whether Apple's lower AI spending is an advantage.

Segment revenue breakdown
iPhone       $57.0B, up 22% YoY
Services     $31.0B, up 16% YoY
Mac          $8.4B, up 6% YoY

Top 5 analyst questions from Q&A
1. How severe are supply constraints and memory cost headwinds?
2. How should investors evaluate Apple's AI roadmap?
3. What is Apple seeing in China and India?

Key risks and opportunities
Risks: Memory costs; supply constraints; tariffs/geopolitics; AI execution skepticism
Opportunities: iPhone cycle; Services compounding; India growth; buybacks

Source links
Investor Relations | Earnings release | SEC filing | Webcast/transcript
```

<img width="921" height="717" alt="newsletter-2" src="https://github.com/user-attachments/assets/7cca3fcf-864a-43d1-a25b-812b29e71e27" />
<img width="896" height="741" alt="newssletter-3" src="https://github.com/user-attachments/assets/d5550feb-aef6-413b-b2d9-0fcfb60705f1" />
<img width="877" height="700" alt="newsletter-4" src="https://github.com/user-attachments/assets/4e017e49-029a-44ba-89e7-e45a530bcd07" />
<img width="917" height="642" alt="newsletter-5" src="https://github.com/user-attachments/assets/bf37e118-1a3a-45d0-b644-fb5a2c6bcbc4" />

### 3. Daily Major Earnings Digest

Sent only when there is earnings activity to summarize.

```text
EL
Today's major earnings

A compact digest of earnings reports detected and processed by EarningsLetter today.

Alphabet (GOOGL)
AI-generated opinion: Alphabet's growth is excellent, but the debate has
shifted to whether massive AI capex will translate into durable free cash flow.

Revenue: $119.8B
EPS: $9.11
Guidance: Capex guidance raised to roughly $195B-$205B for 2026.

Intel (INTC)
AI-generated opinion: Intel finally delivered a true upside quarter, but the
investment case depends on proving AI-driven CPU/foundry demand is durable.

Revenue: $16.13B
EPS: $0.42 adjusted
Guidance: Q3 revenue guided above public consensus.
```
<img width="1306" height="831" alt="image" src="https://github.com/user-attachments/assets/76a7b1c7-0d08-421e-894e-35ba381beea9" />
Now we can also search through all the stocks listed in the NYSE/NASDAQ exchanges and send a report to our mail once the report is published on their website

Weekend behavior is different: on Saturday and Sunday the digest looks back over recent earnings, so users can still receive a useful weekend catch-up even when markets are closed.

## Product Flow

```text
User subscribes
  -> Welcome email sends immediately
  -> Subscription report job is queued
  -> /api/cron/subscription-reports processes detailed research
  -> Detailed earnings report is emailed

Vercel cron runs daily digest
  -> Weekday: send only if earnings were processed today
  -> Weekend: send recent earnings catch-up
  -> Quiet day: skip without emailing
```

## Stack

- Next.js 15, React 19, TypeScript, Tailwind CSS
- Supabase Auth and Postgres
- Resend for transactional email
- Gemini and OpenAI-compatible structured extraction paths
- Playwright, Cheerio, and PDF extraction for public IR materials
- Vercel Cron for scheduled processing

## Local Development

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and fill in real values.

```bash
cp .env.example .env.local
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

## Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_AUTH_REDIRECT_URL=http://localhost:3000/auth/callback

RESEND_API_KEY=
EMAIL_FROM=EarningsLetter <onboarding@resend.dev>

OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini

GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash

CRON_SECRET=
ADMIN_TOKEN=
APP_BASE_URL=http://localhost:3000
```

For production, set `APP_BASE_URL` and `SUPABASE_AUTH_REDIRECT_URL` to your Vercel domain.

## Supabase Setup

Run these migrations in the Supabase SQL editor:

```text
supabase/migrations/0001_initial_schema.sql
supabase/migrations/0002_daily_digest_preferences.sql
```

The database stores:

- `subscribers`: email, followed companies, digest preferences
- `subscription_report_jobs`: queued detailed report jobs
- `emails_sent`: generated report archive and digest source data
- `raw_documents`: fetched IR materials
- `pipeline_runs`: earnings scanner history
- `daily_digest_runs`: one digest attempt per date

## Resend Setup

For local testing, `EarningsLetter <onboarding@resend.dev>` can send only to the email address that owns the Resend account.

For production:

1. Add and verify a domain in Resend.
2. Set DNS records from Resend in your domain provider.
3. Change `EMAIL_FROM` to something like:

```env
EMAIL_FROM=EarningsLetter <reports@yourdomain.com>
```

Without a verified domain, emails to arbitrary subscribers will fail in Resend test mode.

## Vercel Deployment

1. Push this repo to GitHub.
2. Import the repo in Vercel.
3. Add all environment variables from `.env.local`.
4. Confirm `vercel.json` crons are detected.
5. Deploy.

Current cron schedule:

```json
{
  "path": "/api/cron/earnings",
  "schedule": "0 * * * *"
}
```

```json
{
  "path": "/api/cron/subscription-reports",
  "schedule": "*/10 * * * *"
}
```

```json
{
  "path": "/api/cron/daily-digest",
  "schedule": "30 22 * * *"
}
```

## Useful Local URLs

```text
http://localhost:3000
http://localhost:3000/api/cron/subscription-reports
http://localhost:3000/api/cron/daily-digest
http://localhost:3000/api/admin
```

If ports are already occupied locally, run with a different port:

```bash
npm run dev -- --port 3014
```

## Quality Checks

```bash
npm run typecheck
npm test
npm run build
```

## Important Notes

- The detailed research email should not be instant. It is queued so the system can perform real extraction and generate a higher-quality report.
- The daily digest should not send on quiet weekdays.
- Weekend digests use a recent lookback window so users can receive a catch-up even when markets are closed.
- Public IR pages change often, so the scraping and AI extraction layers are modular.
- This is informational software, not financial advice. Every email links back to original sources where available.
