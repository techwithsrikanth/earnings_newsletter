import { readFile } from "node:fs/promises";
import { Resend } from "resend";

const to = process.argv[2] || "srikanthprakash072003@gmail.com";

const envText = await readFile(".env.local", "utf8");
for (const line of envText.split(/\r?\n/)) {
  const match = line.match(/^\s*([^#=]+)=(.*)$/);
  if (match) process.env[match[1].trim()] = match[2].trim();
}

const configuredFrom = process.env.EMAIL_FROM || "";
const from = configuredFrom.includes("@example.com")
  ? "EarningsLetter <onboarding@resend.dev>"
  : configuredFrom || "EarningsLetter <onboarding@resend.dev>";

if (!process.env.RESEND_API_KEY) throw new Error("RESEND_API_KEY is missing.");

const reportLibrary = {
  apple: {
    ticker: "AAPL",
    company: "Apple",
    status: "Latest reported: FY26 Q2, quarter ended March 28, 2026. Next scheduled: FY26 Q3 on July 30, 2026.",
    takeaway: "AI-generated opinion: Apple delivered a strong iPhone and Services quarter, but investors still need proof that AI features can deepen the moat without pressuring margins.",
    beatMiss: [["Revenue", "$111.2B", "About $109.7B-$110.0B", "Beat"], ["Diluted EPS", "$2.01", "About $1.94-$1.95", "Beat"]],
    guidance: "Positive: June-quarter revenue growth guided to 14%-17%; gross margin expected at 47.5%-48.5%.",
    sentiment: "Bullish on demand; cautious on memory costs and supply constraints.",
    changed: ["March-quarter records across revenue, iPhone, EPS, operating cash flow, and Services.", "Services reached another all-time revenue high.", "Memory costs became a bigger expected headwind.", "Capital return increased with a 4% dividend raise and $100B added buyback authorization."],
    keywords: ["Apple Intelligence remained central to the product narrative.", "Analysts asked whether Apple's lower AI spending is an advantage.", "AI capability on-device remains a strategic differentiator.", "Tariff/geopolitical and memory cost questions remain relevant."],
    segments: [["iPhone", "$57.0B, up 22% YoY"], ["Mac", "$8.4B, up 6% YoY"], ["iPad", "$6.9B, up 8% YoY"], ["Services", "$31.0B, up 16% YoY"], ["Gross margin", "49.3%; Services margin 76.7%"]],
    questions: ["How severe are supply constraints and memory cost headwinds?", "How much can new MacBook positioning expand education/value demand?", "How material is new ad inventory to Services growth?", "What is Apple seeing in China and India?", "How should investors evaluate Apple's AI roadmap?"],
    risks: ["Memory costs", "Supply constraints", "Tariffs/geopolitics", "AI execution skepticism"],
    opportunities: ["iPhone cycle", "Services compounding", "Installed-base monetization", "India growth", "Buybacks"],
    sources: [["IR", "https://investor.apple.com/investor-relations/default.aspx?stream=top"], ["Release", "https://www.apple.com/ca/newsroom/2026/04/apple-reports-second-quarter-results/"], ["SEC filing", "https://www.sec.gov/Archives/edgar/data/320193/000032019326000013/aapl-20260328.htm"], ["Webcast", "https://www.apple.com/investor/earnings-call/"]]
  },
  microsoft: {
    ticker: "MSFT",
    company: "Microsoft",
    status: "Latest reported: FY26 Q3, quarter ended March 31, 2026. Next scheduled: FY26 Q4 after market close on July 29, 2026.",
    takeaway: "AI-generated opinion: Microsoft remains a premier AI monetization story, with the key debate shifting to capex conversion and Azure capacity.",
    beatMiss: [["Revenue", "$82.89B", "About $81.4B", "Beat"], ["Diluted EPS", "$4.27", "About $4.06-$4.07", "Beat"]],
    guidance: "Strong: Q4 revenue outlook of $86.7B-$87.8B and Azure growth expected at 39%-40% constant currency.",
    sentiment: "Bullish on AI/cloud demand; cautious on capex intensity.",
    changed: ["AI business surpassed a $37B annual revenue run rate.", "Microsoft Cloud revenue reached $54.5B, up 29%.", "Azure and other cloud services grew 40%.", "Capex became the dominant investor debate."],
    keywords: ["AI business ARR surpassed $37B.", "Microsoft 365 Copilot paid seats exceeded 20M.", "Cloud and AI infrastructure demand remains supply constrained.", "GitHub Copilot monetization is shifting toward usage economics."],
    segments: [["Productivity and Business Processes", "$35.0B, up 17%"], ["Intelligent Cloud", "$34.7B, up 30%"], ["More Personal Computing", "$13.2B, down 1%"], ["Microsoft Cloud", "$54.5B, up 29%"], ["Azure and other cloud services", "up 40%"]],
    questions: ["How does AI demand translate into bookings and usage?", "Can Microsoft deploy enough capacity?", "Why can AI margins improve despite heavy spend?", "When does capex become durable revenue growth?", "How should customers balance seats and consumption pricing?"],
    risks: ["Capex conversion timing", "Capacity constraints", "Gross margin pressure", "Windows/Xbox softness"],
    opportunities: ["Azure growth", "Copilot seats and usage", "GitHub monetization", "Agent platform adoption", "OpenAI/IP leverage"],
    sources: [["IR", "https://www.microsoft.com/en-us/investor"], ["Release/webcast", "https://www.microsoft.com/en-us/investor/earnings/FY-2026-Q3/press-release-webcast"], ["Transcript", "https://www.microsoft.com/en-us/investor/events/fy-2026/earnings-fy-2026-q3"], ["Next date", "https://news.microsoft.com/source/2026/07/08/microsoft-announces-quarterly-earnings-release-date-68/"]]
  },
  amazon: {
    ticker: "AMZN",
    company: "Amazon",
    status: "Latest reported: Q1 2026, quarter ended March 31, 2026. Upcoming: Q2 2026 expected July 30, 2026.",
    takeaway: "AI-generated opinion: Amazon's core setup is solid, but Q2 will be judged on AWS acceleration and whether AI capex is earning its cost of capital.",
    beatMiss: [["Revenue", "$181.5B", "Public consensus not included in IR release", "Unavailable"], ["EPS", "Not summarized from IR page in this sample", "Public consensus not included in IR release", "Unavailable"]],
    guidance: "Q2 net sales guided to $194.0B-$199.0B, or 16%-19% YoY growth.",
    sentiment: "Constructive on AWS and retail scale; cautious on capex, tariffs, memory chips, and macro demand.",
    changed: ["Net sales rose 17% YoY.", "AWS sales grew 28% YoY to $37.6B.", "North America operating income improved to $8.3B.", "Guidance highlighted tariffs, trade policy, memory chips, and AI/cloud spending risks."],
    keywords: ["AWS remains the central cloud and AI infrastructure exposure.", "Guidance specifically mentioned tariff and trade policy uncertainty.", "Memory chip supply and pricing were cited as risk factors.", "AI capex expectations are a key market focus ahead of Q2."],
    segments: [["North America", "$104.1B sales, up 12% YoY"], ["International", "$39.8B sales, up 19% YoY"], ["AWS", "$37.6B sales, up 28% YoY"], ["Operating income", "$23.9B total"], ["Q2 revenue guide", "$194.0B-$199.0B"]],
    questions: ["Is AWS growth accelerating enough versus Azure and Google Cloud?", "How much AI capex is needed for future capacity?", "Are tariffs changing retail pricing or margins?", "What is the path for International margin improvement?", "How durable is advertising and marketplace growth?"],
    risks: ["AI capex escalation", "AWS competition", "Tariffs/trade policy", "Memory chip costs", "Consumer demand"],
    opportunities: ["AWS AI workloads", "Retail operating leverage", "Advertising growth", "Prime ecosystem", "International profitability"],
    sources: [["IR", "https://ir.aboutamazon.com"], ["Release", "https://ir.aboutamazon.com/news-release/news-release-details/2026/Amazon-com-Announces-First-Quarter-Results/default.aspx"], ["About Amazon release", "https://www.aboutamazon.com/news/company-news/amazon-earnings-q1-2026-report"], ["Webcast/slides", "https://ir.aboutamazon.com/events/event-details/2026/Q1-2026-Amazoncom-Inc-Earnings-Conference-Call-/default.aspx"]]
  },
  alphabet: {
    ticker: "GOOGL",
    company: "Alphabet",
    status: "Latest reported: Q2 2026, reported July 22, 2026.",
    takeaway: "AI-generated opinion: Alphabet's growth is excellent, but the stock debate has shifted to whether massive AI capex will translate into durable free cash flow.",
    beatMiss: [["Revenue", "$119.8B", "About $117.1B", "Beat"], ["EPS", "$9.11", "About $2.88, with equity gains affecting comparability", "Beat"]],
    guidance: "Capex guidance raised to roughly $195B-$205B for 2026, signaling materially higher AI infrastructure investment.",
    sentiment: "Bullish on AI/cloud demand; cautious on free cash flow and capex intensity.",
    changed: ["Revenue grew 24% YoY.", "Google Cloud revenue accelerated sharply.", "Capex doubled and free cash flow turned negative in the quarter.", "Investor focus shifted from revenue beat to AI spending discipline."],
    keywords: ["AI was the central earnings theme across Search, Cloud, Gemini, and infrastructure.", "Google Cloud growth was tied to AI workload demand.", "Capex was increased because of AI hardware and data center needs.", "AI investment concerns pressured the stock despite the beat."],
    segments: [["Total revenue", "$119.8B, up 24%"], ["Google Cloud", "about $24.8B, up 82%"], ["Capex", "about $44.9B"], ["Free cash flow", "negative $5.9B"], ["EPS", "$9.11"]],
    questions: ["Can AI capex produce acceptable returns?", "How sustainable is Google Cloud growth?", "Will AI search features protect or pressure ads?", "How long will free cash flow remain under pressure?", "How should investors normalize EPS given equity gains?"],
    risks: ["AI capex overspend", "Free cash flow pressure", "Search disruption", "Regulatory risk", "Cloud competition"],
    opportunities: ["Google Cloud AI workloads", "Gemini adoption", "Search monetization", "Custom AI chips", "YouTube/ads growth"],
    sources: [["IR", "https://abc.xyz/investor/"], ["Earnings context", "https://apnews.com/article/f914606d842d4c6848019083d667fc3a"], ["Consensus context", "https://www.marketwatch.com/livecoverage/alphabet-earnings-google-stock-results-q2/card/here-are-the-numbers-alphabet-investors-are-looking-for-lDCxD34DfWpDur1XYubG"], ["Capex context", "https://www.investopedia.com/alphabet-stock-plunges-as-investors-react-to-google-ai-spending-plans-googl-goog-12025117"]]
  },
  meta: {
    ticker: "META",
    company: "Meta",
    status: "Latest reported: Q1 2026, quarter ended March 31, 2026.",
    takeaway: "AI-generated opinion: Meta has strong ad momentum and a clear AI narrative, but rising capex and Reality Labs/AI spending remain the main watch items.",
    beatMiss: [["Revenue", "$56.31B", "Public consensus not included in IR release", "Unavailable"], ["Diluted EPS", "$10.44", "Public consensus not included in IR release", "Unavailable"]],
    guidance: "Q2 revenue guided to $58B-$61B; 2026 capex guide raised to $125B-$145B from $115B-$135B.",
    sentiment: "Bullish on engagement and AI; cautious on component pricing and data center costs.",
    changed: ["Revenue grew 33% YoY.", "Operating margin held at 41%.", "Capex guidance increased.", "Management highlighted Meta Superintelligence Labs and personal superintelligence."],
    keywords: ["Meta cited its first model from Meta Superintelligence Labs.", "AI initiatives remain a core risk and opportunity.", "Higher component pricing and data center costs are linked to AI capacity.", "Reality Labs remains a spending watch item."],
    segments: [["Revenue", "$56.31B, up 33%"], ["Operating income", "$22.87B, up 30%"], ["Operating margin", "41%"], ["Cash and marketable securities", "$81.18B"], ["Free cash flow", "$12.39B"]],
    questions: ["How quickly can AI improve ad ranking and engagement?", "What is the return profile of higher capex?", "How should investors size Superintelligence Labs spending?", "Can operating margin stay resilient?", "What is the latest Reality Labs loss trajectory?"],
    risks: ["AI capex escalation", "Reality Labs losses", "Regulation/privacy", "Ad cyclicality", "Component pricing"],
    opportunities: ["AI ad targeting", "Reels monetization", "Superintelligence products", "Messaging monetization", "Operating leverage"],
    sources: [["IR", "https://investor.atmeta.com"], ["Release", "https://investor.atmeta.com/investor-news/press-release-details/2026/Meta-Reports-First-Quarter-2026-Results/"], ["Event/transcript/PDFs", "https://investor.atmeta.com/investor-events/event-details/2026/Q1-2026-Earnings-Call/default.aspx"], ["SEC filings", "https://investor.atmeta.com/financials/sec-filings/default.aspx"]]
  },
  shell: {
    ticker: "SHEL",
    company: "Shell",
    status: "Latest reported: Q1 2026, released May 7, 2026. Q2 2026 materials were noticed for release after this report window.",
    takeaway: "AI-generated opinion: Shell's latest quarter reads as resilient rather than explosive, with the investment case resting on operational discipline, cash returns, and commodity-cycle control.",
    beatMiss: [["Adjusted earnings", "Strong result per Q1 materials", "Public consensus varies by source", "Unavailable"], ["Dividend", "Q1 interim dividend announced", "N/A", "Maintained/returned cash"]],
    guidance: "Maintained/operationally disciplined: company emphasized operational performance and integrated portfolio resilience amid volatility.",
    sentiment: "Neutral to cautiously bullish: strong execution, but macro/commodity volatility remains the controlling variable.",
    changed: ["Q1 2026 materials emphasized operational performance amid volatility.", "Quarterly slides, press release, databook, and analyst Q&A were posted together.", "Investor focus shifts to Q2 results and cash-return cadence.", "Energy volatility remains a larger driver than company-specific demand."],
    keywords: ["AI was not a central earnings topic in Shell's Q1 materials.", "Cloud/crypto were not material tracked themes.", "Tariffs/geopolitical energy volatility remain relevant macro risks.", "Operational efficiency and portfolio integration were the main management themes."],
    segments: [["Integrated Gas", "Latest segment data in Shell Q1 databook"], ["Upstream", "Latest segment data in Shell Q1 databook"], ["Marketing", "Latest segment data in Shell Q1 databook"], ["Chemicals and Products", "Latest segment data in Shell Q1 databook"], ["Renewables and Energy Solutions", "Latest segment data in Shell Q1 databook"]],
    questions: ["How resilient are cash returns if commodity prices weaken?", "What drove operational performance in volatile markets?", "How should investors model Q2 refining and LNG trends?", "What portfolio actions are still likely this year?", "How should capital allocation balance dividends, buybacks, and energy transition spending?"],
    risks: ["Oil and gas price volatility", "Refining margin pressure", "Regulatory/geopolitical risk", "Energy-transition execution", "FX and tax complexity"],
    opportunities: ["Integrated portfolio resilience", "LNG demand", "Cost discipline", "Buybacks/dividends", "Portfolio optimization"],
    sources: [["IR", "https://www.shell.com/investors/results-and-reporting.html"], ["Quarterly results", "https://www.shell.com/investors/results-and-reporting/quarterly-results.html"], ["Q1 webcast/Q&A", "https://www.shell.com/investors/results-and-reporting/quarterly-results.html"], ["Reports", "https://www.shell.com/investors/results-and-reporting.html"]]
  },
  netflix: {
    ticker: "NFLX",
    company: "Netflix",
    status: "Latest reported: Q2 2026, earnings interview July 16, 2026.",
    takeaway: "AI-generated opinion: Netflix is profitable and still growing, but the market is discounting slower growth, weaker transparency, and a longer path for ads/gaming to matter.",
    beatMiss: [["Revenue", "$12.6B / $12.56B", "About $12.6B", "Slight miss/in line"], ["EPS", "$0.80", "Public consensus higher than result in market coverage", "Miss"]],
    guidance: "Maintained/narrowed: 2026 revenue forecast narrowed to $51.0B-$51.4B; operating margin forecast kept at 31.5%. Q3 guide was viewed as soft by market coverage.",
    sentiment: "Cautious: management still frames engagement and monetization as healthy, while investors worry about slowing growth and less disclosure.",
    changed: ["Q2 revenue grew 13% YoY to about $12.6B.", "Operating margin was 33%, in line with company guidance.", "2026 revenue range narrowed but operating margin target held.", "Netflix reduced disclosure cadence for viewing data, increasing investor concern."],
    keywords: ["Generative AI and gaming are emerging initiatives, not yet core reported revenue drivers.", "Advertising revenue grew quickly but missed some analyst expectations.", "Cloud is not a reported segment, though streaming delivery depends on cloud infrastructure.", "Crypto/tariffs were not central themes."],
    segments: [["Streaming revenue", "$12.56B, broadly in line"], ["Advertising revenue", "$618M per S&P Global summary, below consensus"], ["Operating margin", "33%"], ["2026 revenue outlook", "$51.0B-$51.4B"], ["2026 operating margin outlook", "31.5%"]],
    questions: ["Why reduce the cadence of engagement disclosure?", "How fast can advertising scale versus expectations?", "Can gaming, live events, and podcasts restart engagement growth?", "Is pricing power creating churn risk?", "How durable is operating margin if growth slows?"],
    risks: ["Slowing engagement", "Less disclosure", "Advertising ramp slower than expected", "Content cost pressure", "Regulatory/antitrust scrutiny"],
    opportunities: ["Ad tier growth", "Gaming/live events", "Pricing and monetization", "Global content scale", "Margin discipline"],
    sources: [["IR", "https://ir.netflix.net/ir-overview/profile/"], ["Q2 event", "https://ir.netflix.net/investor-news-and-events/investor-events/event-details/"], ["Q2 shareholder letter / 8-K", "https://ebs.publicnow.com/view/EAB8284E3CD1AFAE9DABC6C8E8EF887C84626E4D"], ["Consensus/post-Q context", "https://www.spglobal.com/market-intelligence/en/news-insights/research/2026/07/netflix-postq-slower-advertising-ramp-mask-profit-resilience-outlook-eases"]]
  },
  intel: {
    ticker: "INTC",
    company: "Intel",
    status: "Latest reported: Q2 2026, after market close July 23, 2026.",
    takeaway: "AI-generated opinion: Intel finally delivered a true upside quarter, but the investment case now depends on proving that AI-driven CPU/foundry demand is durable and not a one-quarter rebound.",
    beatMiss: [["Revenue", "$16.13B", "$14.43B", "Beat"], ["Adjusted EPS", "$0.42", "$0.22", "Beat"]],
    guidance: "Raised/strong: Q3 revenue guided to about $15.8B-$16.8B, above roughly $15.1B consensus; adjusted EPS guide around $0.38 was also above expectations.",
    sentiment: "Bullish on recovery and AI compute demand; cautious on foundry losses and sustainability.",
    changed: ["Revenue grew roughly 25% YoY, fastest growth in over 15 years per market coverage.", "Data Center and AI revenue grew 59% to about $6.3B.", "Foundry revenue rose about 31% to $5.8B but profitability remains a concern.", "Investor focus shifted from survival to sustainability of the turnaround."],
    keywords: ["AI compute demand was a central driver of the upside.", "Data Center and AI segment growth accelerated sharply.", "Foundry positioning is tied to AI/ASIC and advanced manufacturing demand.", "Cloud data-center CPU demand helped the quarter."],
    segments: [["Revenue", "$16.13B"], ["Data Center and AI", "$6.3B, up 59% YoY"], ["Foundry", "$5.8B, up 31% YoY"], ["Adjusted EPS", "$0.42"], ["Q3 revenue guide", "$15.8B-$16.8B"]],
    questions: ["How durable is the AI-driven CPU rebound?", "Can foundry win enough external customers?", "What is the path to foundry profitability?", "How much of Q2 was supply/cycle recovery versus structural demand?", "What capex is required to sustain the turnaround?"],
    risks: ["Foundry losses", "Execution history", "AI spending sustainability", "Competition from AMD/NVIDIA/custom silicon", "Capital intensity"],
    opportunities: ["AI CPU demand", "Foundry customer wins", "Data-center recovery", "Government/strategic manufacturing support", "Margin recovery"],
    sources: [["IR", "https://www.intc.com"], ["Q2 report date notice", "https://newsroom.intel.com/corporate/intel-to-report-second-quarter-2026-financial-results"], ["Consensus/result context", "https://www.investors.com/news/technology/intel-stock-intc-q2-2026-earnings/"], ["Guidance context", "https://www.marketwatch.com/livecoverage/intel-earnings-stock-results-q2/card/intel-s-guidance-crushes-expectations-bXXpmyZ0ZjVGcnJ6u4Ao"]]
  },
  ibm: {
    ticker: "IBM",
    company: "IBM",
    status: "Latest reported: Q2 2026, released July 22, 2026.",
    takeaway: "AI-generated opinion: IBM's cash-flow story is intact, but the quarter was a clear execution warning because AI hardware spending is crowding out parts of its software/infrastructure demand.",
    beatMiss: [["Revenue", "$17.2B", "$17.5B-$17.9B range in public estimates", "Miss"], ["Adjusted EPS", "$2.93", "About $2.95-$3.01", "Slight miss"]],
    guidance: "Lowered: full-year constant-currency revenue growth cut to 4%-5% from above 5%; free cash flow growth of about $1B YoY maintained.",
    sentiment: "Cautious: management argues delayed deals are not lost, but investors want execution proof.",
    changed: ["Software revenue grew 5%, while Consulting was flat and Infrastructure fell 7%.", "IBM lowered revenue guidance but maintained free cash flow outlook.", "AI-related infrastructure spending shifted customer budgets and delayed deals.", "Management emphasized Red Hat, watsonx, HashiCorp, Confluent, and quantum investments."],
    keywords: ["AI-ready solutions and watsonx remained strategic focus areas.", "Customer AI hardware spending hurt some software and infrastructure deal timing.", "IBM is scaling AI internally for software development and sales productivity.", "Quantum investment remains a long-term differentiator."],
    segments: [["Software", "$7.8B, up 5%"], ["Consulting", "$5.3B, flat"], ["Infrastructure", "$3.8B, down 7%"], ["Financing", "$0.2B, up 12%"], ["Free cash flow", "$2.5B in Q2; full-year +$1B YoY expected"]],
    questions: ["Were delayed large deals truly deferred rather than lost?", "Can Software reaccelerate organically?", "How much client budget is shifting to AI infrastructure?", "What is the path for IBM Z and Infrastructure recovery?", "Will acquisitions like HashiCorp and Confluent improve growth quality?"],
    risks: ["Lowered revenue guide", "Infrastructure weakness", "Deal delays", "AI budget crowd-out", "Acquisition integration"],
    opportunities: ["Red Hat and hybrid cloud", "watsonx/AI orchestration", "Free cash flow discipline", "Quantum roadmap", "Productivity gains from AI"],
    sources: [["IR", "https://www.ibm.com/investor"], ["Q2 release", "https://newsroom.ibm.com/2026-07-22-IBM-RELEASES-SECOND-QUARTER-RESULTS"], ["Q2 webcast", "https://www.ibm.com/investor/events/earnings-2q26"], ["SEC filings", "https://www.ibm.com/investor/financials/sec-filings"]]
  },
  nvidia: {
    ticker: "NVDA",
    company: "NVIDIA",
    status: "Latest reported: Q1 FY27, quarter ended April 26, 2026. Next scheduled: Q2 FY27 on August 26, 2026.",
    takeaway: "AI-generated opinion: NVIDIA's demand signal remains exceptional; China restrictions and expectations are the biggest near-term risks.",
    beatMiss: [["Revenue", "$81.61B", "$78.91B", "Beat"], ["Non-GAAP EPS", "$1.87", "$1.75", "Beat"]],
    guidance: "Strong: Q2 FY27 revenue expected at $91.0B +/- 2%, excluding China Data Center compute revenue.",
    sentiment: "Very bullish on AI infrastructure; cautious on China export limits.",
    changed: ["Revenue grew 85% YoY and 20% sequentially.", "Data Center revenue reached $75.2B.", "Reporting shifted to Data Center and Edge Computing.", "Capital returns expanded with an $80B buyback authorization and dividend increase."],
    keywords: ["AI factories were the dominant management theme.", "Agentic AI demand was highlighted.", "China compute revenue was excluded from outlook.", "Blackwell and future roadmap remain central to growth."],
    segments: [["Data Center", "$75.2B, up 92% YoY"], ["Edge Computing", "$6.4B, up 29% YoY"], ["GAAP gross margin", "74.9%"], ["Non-GAAP gross margin", "75.0%"], ["Free cash flow", "$48.6B"]],
    questions: ["Why change reporting segmentation now?", "How should investors compare Data Center and Edge?", "What does CPU/platform mix imply?", "How much China risk is embedded?", "How durable is Blackwell demand?"],
    risks: ["China restrictions", "Supply execution", "Competition", "Valuation", "Customer concentration"],
    opportunities: ["Blackwell/Rubin roadmap", "Hyperscale demand", "Enterprise AI factories", "Edge AI/robotics", "Buybacks"],
    sources: [["IR", "https://investor.nvidia.com/financial-info/financial-reports/default.aspx"], ["Release", "https://investor.nvidia.com/news/press-release-details/2026/NVIDIA-Announces-Financial-Results-for-First-Quarter-Fiscal-2027/default.aspx"], ["Webcast", "https://investor.nvidia.com/events-and-presentations/events-and-presentations/event-details/2026/NVIDIA-1st-Quarter-FY27-Financial-Results/default.aspx"], ["Next event", "https://investor.nvidia.com/events-and-presentations/events-and-presentations/event-details/2026/NVIDIA-2nd-Quarter-FY27-Financial-Results/default.aspx"]]
  }
};

const subscribedIds = await getSubscribedCompanyIds(to);
const reports = subscribedIds.map((id) => reportLibrary[id]).filter(Boolean);
if (reports.length === 0) throw new Error(`No report data available for subscribed IDs: ${subscribedIds.join(", ")}`);

function escape(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]);
}

function rows(rowData) {
  return rowData.map((row) => `<tr>${row.map((cell) => `<td style="padding:10px;border-bottom:1px solid #d8e6e2">${escape(cell)}</td>`).join("")}</tr>`).join("");
}

function list(items) {
  return items.map((item) => `<li style="margin:0 0 7px">${escape(item)}</li>`).join("");
}

function links(items) {
  return items.map(([label, url]) => `<a href="${escape(url)}" style="color:#0c6b57;text-decoration:none">${escape(label)}</a>`).join(" | ");
}

function reportCard(report) {
  return `
    <section style="margin:26px 0;padding:24px;border:1px solid #d8e6e2;border-radius:16px;background:#ffffff">
      <div style="font-size:13px;color:#55706b;text-transform:uppercase;letter-spacing:.08em">${escape(report.ticker)}</div>
      <h2 style="margin:8px 0 6px;font-size:28px;line-height:1.15;color:#071013">${escape(report.company)}</h2>
      <p style="margin:0 0 14px;color:#55706b;line-height:1.6">${escape(report.status)}</p>
      <div style="padding:16px;border-radius:12px;background:#071013;color:#ffffff"><strong>One-line investment takeaway</strong><p style="margin:8px 0 0;line-height:1.55;color:#d9f4ee">${escape(report.takeaway)}</p></div>
      <h3 style="margin:22px 0 10px;color:#071013">Beat/Miss table</h3>
      <table role="presentation" cellspacing="0" cellpadding="0" style="width:100%;border-collapse:collapse;font-size:14px"><tr style="background:#edf7f4"><th align="left" style="padding:10px">Metric</th><th align="left" style="padding:10px">Actual</th><th align="left" style="padding:10px">Consensus</th><th align="left" style="padding:10px">Result</th></tr>${rows(report.beatMiss)}</table>
      <h3 style="margin:22px 0 10px;color:#071013">Guidance and sentiment</h3>
      <p style="margin:0 0 8px;line-height:1.6"><strong>Guidance changes:</strong> ${escape(report.guidance)}</p>
      <p style="margin:0;line-height:1.6"><strong>Management sentiment:</strong> ${escape(report.sentiment)}</p>
      <h3 style="margin:22px 0 10px;color:#071013">What changed from last quarter?</h3><ul style="padding-left:20px;line-height:1.55">${list(report.changed)}</ul>
      <h3 style="margin:22px 0 10px;color:#071013">Tracked keyword mentions: AI, cloud, tariffs, crypto</h3><ul style="padding-left:20px;line-height:1.55">${list(report.keywords)}</ul>
      <h3 style="margin:22px 0 10px;color:#071013">Segment revenue breakdown</h3><table role="presentation" cellspacing="0" cellpadding="0" style="width:100%;border-collapse:collapse;font-size:14px">${rows(report.segments)}</table>
      <h3 style="margin:22px 0 10px;color:#071013">Top 5 analyst questions from Q&A</h3><ol style="padding-left:20px;line-height:1.55">${list(report.questions)}</ol>
      <h3 style="margin:22px 0 10px;color:#071013">Key risks and opportunities</h3>
      <p style="margin:0 0 8px;line-height:1.6"><strong>Risks:</strong> ${escape(report.risks.join("; "))}</p>
      <p style="margin:0;line-height:1.6"><strong>Opportunities:</strong> ${escape(report.opportunities.join("; "))}</p>
      <h3 style="margin:22px 0 10px;color:#071013">Source links</h3><p style="margin:0;line-height:1.8">${links(report.sources)}</p>
    </section>`;
}

const companyList = reports.map((report) => report.company).join(", ");
const html = `<!doctype html><html><body style="margin:0;background:#edf7f4;font-family:Inter,Arial,sans-serif;color:#071013"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:30px 12px;background:#edf7f4"><tr><td align="center"><table role="presentation" width="760" cellspacing="0" cellpadding="0" style="width:100%;max-width:760px"><tr><td style="padding:30px;border-radius:22px;background:#071013;color:#ffffff"><div style="display:inline-block;padding:10px 13px;border:1px solid #7ee4c4;border-radius:999px;color:#7ee4c4;font-weight:700">EL</div><h1 style="margin:22px 0 8px;font-size:34px;line-height:1.08">Your live EarningsLetter report</h1><p style="margin:0;color:#cce4dd;line-height:1.6">Latest public earnings snapshot for your subscribed companies: ${escape(companyList)}. Generated July 24, 2026 from public IR, SEC, webcast, transcript, and earnings-calendar sources.</p></td></tr><tr><td>${reports.map(reportCard).join("")}</td></tr><tr><td style="padding:18px;color:#55706b;font-size:13px;line-height:1.6">This report is informational and includes clearly labeled AI-generated opinion. It is not financial advice. Verify figures using the linked company materials before making decisions.</td></tr></table></td></tr></table></body></html>`;

const resend = new Resend(process.env.RESEND_API_KEY);
const result = await resend.emails.send({
  from,
  to,
  subject: `EarningsLetter: ${reports.map((report) => report.ticker).join(", ")} latest earnings report`,
  html
});

if (result.error) throw new Error(result.error.message);
console.log(JSON.stringify({ sent: true, id: result.data?.id, to, subscribedIds, companies: reports.map((report) => report.company) }));

async function getSubscribedCompanyIds(email) {
  const base = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/rest\/v1\/?$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !key) throw new Error("Supabase credentials are missing.");

  const url = `${base}/rest/v1/subscribers?email=eq.${encodeURIComponent(email)}&select=companies_followed`;
  const response = await fetch(url, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
  if (!response.ok) throw new Error(`Supabase subscriber lookup failed: ${response.status} ${await response.text()}`);
  const rows = await response.json();
  return rows[0]?.companies_followed || [];
}
