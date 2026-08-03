import { getCompanyById } from "../company/top-companies";
import { researchLatestCompanyReport, researchLatestCompanyReportForCompany } from "./dynamic-research";
import type { CompanyConfig } from "@/types/earnings";
import type { LatestCompanyReport } from "./types";

export const latestReportLibrary: Record<string, LatestCompanyReport> = {
  apple: {
    companyId: "apple",
    ticker: "AAPL",
    company: "Apple",
    latestStatus: "Latest reported: FY26 Q2, quarter ended March 28, 2026.",
    upcomingEarnings: "FY26 Q3 scheduled for July 30, 2026.",
    investmentTakeaway: "AI-generated opinion: Apple delivered a strong iPhone and Services quarter, but investors still need proof that AI features can deepen the moat without pressuring margins.",
    beatMiss: [
      { metric: "Revenue", actual: "$111.2B", consensus: "About $109.7B-$110.0B", result: "Beat" },
      { metric: "Diluted EPS", actual: "$2.01", consensus: "About $1.94-$1.95", result: "Beat" }
    ],
    guidance: "Positive. June-quarter revenue growth guided to 14%-17%; gross margin expected at 47.5%-48.5%.",
    managementSentiment: "Bullish",
    whatChanged: [
      "March-quarter records across revenue, iPhone, EPS, operating cash flow, and Services.",
      "Services reached another all-time revenue high.",
      "Memory costs became a larger expected headwind.",
      "Dividend raised 4% and $100B added buyback authorization."
    ],
    trackedMentions: [
      "Apple Intelligence remained central to the product narrative.",
      "Analysts asked whether Apple's lower AI spending is an advantage.",
      "AI capability on-device remains a strategic differentiator.",
      "Tariff/geopolitical and memory cost questions remain relevant."
    ],
    segments: [
      { segment: "iPhone", value: "$57.0B, up 22% YoY" },
      { segment: "Mac", value: "$8.4B, up 6% YoY" },
      { segment: "iPad", value: "$6.9B, up 8% YoY" },
      { segment: "Services", value: "$31.0B, up 16% YoY" },
      { segment: "Gross margin", value: "49.3%; Services margin 76.7%" }
    ],
    analystQuestions: [
      "How severe are supply constraints and memory cost headwinds?",
      "How much can new MacBook positioning expand education/value demand?",
      "How material is new ad inventory to Services growth?",
      "What is Apple seeing in China and India?",
      "How should investors evaluate Apple's AI roadmap?"
    ],
    risks: ["Memory costs", "Supply constraints", "Tariffs/geopolitics", "AI execution skepticism"],
    opportunities: ["iPhone cycle", "Services compounding", "Installed-base monetization", "India growth", "Buybacks"],
    sourceLinks: [
      { label: "IR", url: "https://investor.apple.com/investor-relations/default.aspx?stream=top" },
      { label: "Release", url: "https://www.apple.com/ca/newsroom/2026/04/apple-reports-second-quarter-results/" },
      { label: "SEC filing", url: "https://www.sec.gov/Archives/edgar/data/320193/000032019326000013/aapl-20260328.htm" },
      { label: "Webcast", url: "https://www.apple.com/investor/earnings-call/" }
    ]
  },
  microsoft: {
    companyId: "microsoft",
    ticker: "MSFT",
    company: "Microsoft",
    latestStatus: "Latest reported: FY26 Q3, quarter ended March 31, 2026.",
    upcomingEarnings: "FY26 Q4 scheduled after market close on July 29, 2026.",
    investmentTakeaway: "AI-generated opinion: Microsoft remains a premier AI monetization story, with the key debate shifting to capex conversion and Azure capacity.",
    beatMiss: [
      { metric: "Revenue", actual: "$82.89B", consensus: "About $81.4B", result: "Beat" },
      { metric: "Diluted EPS", actual: "$4.27", consensus: "About $4.06-$4.07", result: "Beat" }
    ],
    guidance: "Strong. Q4 revenue outlook of $86.7B-$87.8B and Azure growth expected at 39%-40% constant currency.",
    managementSentiment: "Bullish",
    whatChanged: [
      "AI business surpassed a $37B annual revenue run rate.",
      "Microsoft Cloud revenue reached $54.5B, up 29%.",
      "Azure and other cloud services grew 40%.",
      "Capex became the dominant investor debate."
    ],
    trackedMentions: [
      "AI business ARR surpassed $37B.",
      "Microsoft 365 Copilot paid seats exceeded 20M.",
      "Cloud and AI infrastructure demand remains supply constrained.",
      "GitHub Copilot monetization is shifting toward usage economics."
    ],
    segments: [
      { segment: "Productivity and Business Processes", value: "$35.0B, up 17%" },
      { segment: "Intelligent Cloud", value: "$34.7B, up 30%" },
      { segment: "More Personal Computing", value: "$13.2B, down 1%" },
      { segment: "Microsoft Cloud", value: "$54.5B, up 29%" },
      { segment: "Azure and other cloud services", value: "up 40%" }
    ],
    analystQuestions: [
      "How does AI demand translate into bookings and usage?",
      "Can Microsoft deploy enough capacity?",
      "Why can AI margins improve despite heavy spend?",
      "When does capex become durable revenue growth?",
      "How should customers balance seats and consumption pricing?"
    ],
    risks: ["Capex conversion timing", "Capacity constraints", "Gross margin pressure", "Windows/Xbox softness"],
    opportunities: ["Azure growth", "Copilot seats and usage", "GitHub monetization", "Agent platform adoption", "OpenAI/IP leverage"],
    sourceLinks: [
      { label: "IR", url: "https://www.microsoft.com/en-us/investor" },
      { label: "Release/webcast", url: "https://www.microsoft.com/en-us/investor/earnings/FY-2026-Q3/press-release-webcast" },
      { label: "Transcript", url: "https://www.microsoft.com/en-us/investor/events/fy-2026/earnings-fy-2026-q3" },
      { label: "Next date", url: "https://news.microsoft.com/source/2026/07/08/microsoft-announces-quarterly-earnings-release-date-68/" }
    ]
  },
  amazon: {
    companyId: "amazon",
    ticker: "AMZN",
    company: "Amazon",
    latestStatus: "Latest reported: Q1 2026, quarter ended March 31, 2026.",
    upcomingEarnings: "Q2 2026 expected around July 30, 2026 based on public earnings-calendar context.",
    investmentTakeaway: "AI-generated opinion: Amazon's setup is strong but capex-sensitive: AWS and advertising remain the quality engines, while the market will keep pressing on whether AI infrastructure spend converts into faster profitable cloud growth.",
    beatMiss: [
      { metric: "Revenue", actual: "$181.5B", consensus: "Public consensus not found in supplied materials", result: "Unavailable" },
      { metric: "EPS", actual: "Not disclosed in curated summary", consensus: "Public consensus not found in supplied materials", result: "Unavailable" }
    ],
    guidance: "Q2 net sales guided to $194.0B-$199.0B, or 16%-19% year-over-year growth.",
    managementSentiment: "Bullish",
    whatChanged: [
      "Net sales rose 17% year over year.",
      "AWS sales grew 28% year over year to $37.6B.",
      "North America operating income improved to $8.3B.",
      "Guidance highlighted tariffs, trade policy, memory chips, and AI/cloud spending risks."
    ],
    trackedMentions: [
      "AWS remains the central cloud and AI infrastructure exposure.",
      "Guidance specifically mentioned tariff and trade policy uncertainty.",
      "Memory chip supply and pricing were cited as risk factors.",
      "AI capex expectations are a key market focus ahead of Q2."
    ],
    segments: [
      { segment: "North America", value: "$104.1B sales, up 12% YoY" },
      { segment: "International", value: "$39.8B sales, up 19% YoY" },
      { segment: "AWS", value: "$37.6B sales, up 28% YoY" },
      { segment: "Operating income", value: "$23.9B total" },
      { segment: "Q2 revenue guide", value: "$194.0B-$199.0B" }
    ],
    analystQuestions: [
      "Is AWS growth accelerating enough versus Azure and Google Cloud?",
      "How much AI capex is required for future capacity?",
      "Are tariffs changing retail pricing or margins?",
      "What is the path for International margin improvement?",
      "How durable is advertising and marketplace growth?"
    ],
    risks: ["AI capex escalation", "AWS competition", "Tariffs/trade policy", "Memory chip costs", "Consumer demand"],
    opportunities: ["AWS AI workloads", "Retail operating leverage", "Advertising growth", "Prime ecosystem", "International profitability"],
    sourceLinks: [
      { label: "IR", url: "https://ir.aboutamazon.com" },
      { label: "Q1 release", url: "https://ir.aboutamazon.com/news-release/news-release-details/2026/Amazon-com-Announces-First-Quarter-Results/default.aspx" },
      { label: "About Amazon release", url: "https://www.aboutamazon.com/news/company-news/amazon-earnings-q1-2026-report" },
      { label: "Webcast/slides", url: "https://ir.aboutamazon.com/events/event-details/2026/Q1-2026-Amazoncom-Inc-Earnings-Conference-Call-/default.aspx" }
    ]
  },
  adobe: {
    companyId: "adobe",
    ticker: "ADBE",
    company: "Adobe",
    latestStatus: "Latest reported: Q2 FY26, quarter ended May 29, 2026, released June 11, 2026.",
    upcomingEarnings: "Next earnings date not yet announced in the checked Adobe public materials.",
    investmentTakeaway: "AI-generated opinion: Adobe's Q2 was stronger than the stock narrative implies: revenue, EPS, and AI-first ARR were solid, but investors still need clearer proof that AI monetization can offset competitive and seat-growth concerns.",
    beatMiss: [
      { metric: "Revenue", actual: "$6.62B", consensus: "Public consensus not found in supplied materials", result: "Unavailable" },
      { metric: "Non-GAAP EPS", actual: "$5.96", consensus: "Public consensus not found in supplied materials", result: "Unavailable" }
    ],
    guidance: "Raised. Adobe raised FY26 total revenue and non-GAAP EPS targets after record Q2 results.",
    managementSentiment: "Bullish",
    whatChanged: [
      "Adobe achieved record Q2 revenue of $6.62B, up 13% year over year, or 11% in constant currency.",
      "AI-first ARR more than tripled year over year and exceeded $500M.",
      "Total Adobe ARR exiting the quarter was $27.10B, including approximately $480M from Semrush.",
      "The company raised FY26 total revenue and non-GAAP EPS targets."
    ],
    trackedMentions: [
      "AI-first ARR exceeded $500M and more than tripled year over year.",
      "Management described strong AI-driven demand across customer groups.",
      "Adobe highlighted AI products for consumers, business professionals, creators, and marketers.",
      "Cloud, crypto, and tariff themes were not central in the checked Q2 release."
    ],
    segments: [
      { segment: "Total revenue", value: "$6.62B, up 13% YoY" },
      { segment: "Total Customer Group subscription revenue", value: "$6.39B, up 14% YoY" },
      { segment: "Business Professionals & Consumers subscription revenue", value: "$1.85B, up 16% YoY" },
      { segment: "GAAP operating income", value: "$2.24B" },
      { segment: "Non-GAAP operating income", value: "$2.95B" }
    ],
    analystQuestions: [
      "How quickly can AI-first ARR become material to total ARR?",
      "Can Adobe defend creative workflows against generative AI-native competitors?",
      "How should investors model Semrush contribution versus organic growth?",
      "What product areas are driving AI monetization fastest?",
      "Can Adobe sustain margin strength while investing aggressively in AI?"
    ],
    risks: ["Generative AI competition", "Seat-growth pressure", "Semrush integration", "Creative workflow disruption", "Investor skepticism on AI monetization"],
    opportunities: ["AI-first ARR growth", "Creative Cloud monetization", "Acrobat/Express expansion", "Marketing workflow automation", "Semrush cross-sell"],
    sourceLinks: [
      { label: "Adobe Q2 FY26 release", url: "https://news.adobe.com/news/2026/06/adobe-q2fy26-financial-results" },
      { label: "SEC 8-K exhibit 99.1", url: "https://www.sec.gov/Archives/edgar/data/796343/000079634326000109/adbeex991q226.htm" },
      { label: "SEC 8-K", url: "https://www.sec.gov/Archives/edgar/data/796343/000079634326000109/adbe-20260608.htm" },
      { label: "Adobe IR", url: "https://www.adobe.com/investor-relations.html" }
    ]
  },
  alphabet: {
    companyId: "alphabet",
    ticker: "GOOGL",
    company: "Alphabet",
    latestStatus: "Latest reported: Q2 2026, reported July 22, 2026.",
    upcomingEarnings: "Next quarter not yet announced in the checked public materials.",
    investmentTakeaway: "AI-generated opinion: Alphabet's growth is excellent, but the debate has shifted to whether massive AI capex will translate into durable free cash flow.",
    beatMiss: [
      { metric: "Revenue", actual: "$119.8B", consensus: "About $117.1B", result: "Beat" },
      { metric: "EPS", actual: "$9.11", consensus: "About $2.88, with equity gains affecting comparability", result: "Beat" }
    ],
    guidance: "Capex guidance raised to roughly $195B-$205B for 2026, signaling materially higher AI infrastructure investment.",
    managementSentiment: "Bullish",
    whatChanged: [
      "Revenue grew 24% YoY.",
      "Google Cloud revenue accelerated sharply.",
      "Capex doubled and free cash flow turned negative in the quarter.",
      "Investor focus shifted from revenue beat to AI spending discipline."
    ],
    trackedMentions: [
      "AI was the central earnings theme across Search, Cloud, Gemini, and infrastructure.",
      "Google Cloud growth was tied to AI workload demand.",
      "Capex increased because of AI hardware and data center needs.",
      "AI investment concerns pressured the stock despite the beat."
    ],
    segments: [
      { segment: "Total revenue", value: "$119.8B, up 24%" },
      { segment: "Google Cloud", value: "about $24.8B, up 82%" },
      { segment: "Capex", value: "about $44.9B" },
      { segment: "Free cash flow", value: "negative $5.9B" },
      { segment: "EPS", value: "$9.11" }
    ],
    analystQuestions: [
      "Can AI capex produce acceptable returns?",
      "How sustainable is Google Cloud growth?",
      "Will AI search features protect or pressure ads?",
      "How long will free cash flow remain under pressure?",
      "How should investors normalize EPS given equity gains?"
    ],
    risks: ["AI capex overspend", "Free cash flow pressure", "Search disruption", "Regulatory risk", "Cloud competition"],
    opportunities: ["Google Cloud AI workloads", "Gemini adoption", "Search monetization", "Custom AI chips", "YouTube/ads growth"],
    sourceLinks: [
      { label: "IR", url: "https://abc.xyz/investor/" },
      { label: "Earnings context", url: "https://apnews.com/article/f914606d842d4c6848019083d667fc3a" },
      { label: "Consensus context", url: "https://www.marketwatch.com/livecoverage/alphabet-earnings-google-stock-results-q2/card/here-are-the-numbers-alphabet-investors-are-looking-for-lDCxD34DfWpDur1XYubG" }
    ]
  },
  shell: {
    companyId: "shell",
    ticker: "SHEL",
    company: "Shell",
    latestStatus: "Latest reported: Q1 2026, released May 7, 2026.",
    upcomingEarnings: "Q2 2026 materials were scheduled after this report window.",
    investmentTakeaway: "AI-generated opinion: Shell's latest quarter reads as resilient rather than explosive, with the investment case resting on operational discipline, cash returns, and commodity-cycle control.",
    beatMiss: [
      { metric: "Adjusted earnings", actual: "Strong result per Q1 materials", consensus: "Public consensus varies by source", result: "Unavailable" },
      { metric: "Dividend", actual: "Q1 interim dividend announced", consensus: "N/A", result: "In line" }
    ],
    guidance: "Maintained/operationally disciplined. Company emphasized operational performance and integrated portfolio resilience amid volatility.",
    managementSentiment: "Neutral",
    whatChanged: [
      "Q1 2026 materials emphasized operational performance amid volatility.",
      "Quarterly slides, press release, databook, and analyst Q&A were posted together.",
      "Investor focus shifts to Q2 results and cash-return cadence.",
      "Energy volatility remains a larger driver than company-specific demand."
    ],
    trackedMentions: [
      "AI was not a central earnings topic in Shell's Q1 materials.",
      "Cloud and crypto were not material tracked themes.",
      "Tariffs/geopolitical energy volatility remain relevant macro risks.",
      "Operational efficiency and portfolio integration were the main management themes."
    ],
    segments: [
      { segment: "Integrated Gas", value: "Latest segment data in Shell Q1 databook" },
      { segment: "Upstream", value: "Latest segment data in Shell Q1 databook" },
      { segment: "Marketing", value: "Latest segment data in Shell Q1 databook" },
      { segment: "Chemicals and Products", value: "Latest segment data in Shell Q1 databook" },
      { segment: "Renewables and Energy Solutions", value: "Latest segment data in Shell Q1 databook" }
    ],
    analystQuestions: [
      "How resilient are cash returns if commodity prices weaken?",
      "What drove operational performance in volatile markets?",
      "How should investors model Q2 refining and LNG trends?",
      "What portfolio actions are still likely this year?",
      "How should capital allocation balance dividends, buybacks, and transition spending?"
    ],
    risks: ["Oil and gas price volatility", "Refining margin pressure", "Regulatory/geopolitical risk", "Energy-transition execution", "FX and tax complexity"],
    opportunities: ["Integrated portfolio resilience", "LNG demand", "Cost discipline", "Buybacks/dividends", "Portfolio optimization"],
    sourceLinks: [
      { label: "IR", url: "https://www.shell.com/investors/results-and-reporting.html" },
      { label: "Quarterly results", url: "https://www.shell.com/investors/results-and-reporting/quarterly-results.html" }
    ]
  },
  netflix: {
    companyId: "netflix",
    ticker: "NFLX",
    company: "Netflix",
    latestStatus: "Latest reported: Q2 2026, earnings interview July 16, 2026.",
    upcomingEarnings: "Next quarter not yet announced in the checked public materials.",
    investmentTakeaway: "AI-generated opinion: Netflix is profitable and still growing, but the market is discounting slower growth, weaker transparency, and a longer path for ads/gaming to matter.",
    beatMiss: [
      { metric: "Revenue", actual: "$12.6B / $12.56B", consensus: "About $12.6B", result: "In line" },
      { metric: "EPS", actual: "$0.80", consensus: "Public consensus higher than result in market coverage", result: "Miss" }
    ],
    guidance: "Maintained/narrowed. 2026 revenue forecast narrowed to $51.0B-$51.4B; operating margin forecast kept at 31.5%.",
    managementSentiment: "Cautious",
    whatChanged: [
      "Q2 revenue grew 13% YoY to about $12.6B.",
      "Operating margin was 33%, in line with company guidance.",
      "2026 revenue range narrowed but operating margin target held.",
      "Netflix reduced disclosure cadence for viewing data."
    ],
    trackedMentions: [
      "Generative AI and gaming are emerging initiatives, not yet core reported revenue drivers.",
      "Advertising revenue grew quickly but missed some expectations.",
      "Cloud is not a reported segment, though streaming delivery depends on cloud infrastructure.",
      "Crypto and tariffs were not central themes."
    ],
    segments: [
      { segment: "Streaming revenue", value: "$12.56B, broadly in line" },
      { segment: "Advertising revenue", value: "$618M per S&P Global summary, below consensus" },
      { segment: "Operating margin", value: "33%" },
      { segment: "2026 revenue outlook", value: "$51.0B-$51.4B" },
      { segment: "2026 operating margin outlook", value: "31.5%" }
    ],
    analystQuestions: [
      "Why reduce the cadence of engagement disclosure?",
      "How fast can advertising scale versus expectations?",
      "Can gaming, live events, and podcasts restart engagement growth?",
      "Is pricing power creating churn risk?",
      "How durable is operating margin if growth slows?"
    ],
    risks: ["Slowing engagement", "Less disclosure", "Advertising ramp slower than expected", "Content cost pressure", "Regulatory/antitrust scrutiny"],
    opportunities: ["Ad tier growth", "Gaming/live events", "Pricing and monetization", "Global content scale", "Margin discipline"],
    sourceLinks: [
      { label: "IR", url: "https://ir.netflix.net/ir-overview/profile/" },
      { label: "Q2 event", url: "https://ir.netflix.net/investor-news-and-events/investor-events/event-details/" },
      { label: "Q2 shareholder letter / 8-K", url: "https://ebs.publicnow.com/view/EAB8284E3CD1AFAE9DABC6C8E8EF887C84626E4D" }
    ]
  },
  intel: {
    companyId: "intel",
    ticker: "INTC",
    company: "Intel",
    latestStatus: "Latest reported: Q2 2026, after market close July 23, 2026.",
    upcomingEarnings: "Next quarter not yet announced in the checked public materials.",
    investmentTakeaway: "AI-generated opinion: Intel finally delivered a true upside quarter, but the investment case now depends on proving that AI-driven CPU/foundry demand is durable and not a one-quarter rebound.",
    beatMiss: [
      { metric: "Revenue", actual: "$16.13B", consensus: "$14.43B", result: "Beat" },
      { metric: "Adjusted EPS", actual: "$0.42", consensus: "$0.22", result: "Beat" }
    ],
    guidance: "Raised/strong. Q3 revenue guided to about $15.8B-$16.8B, above roughly $15.1B consensus.",
    managementSentiment: "Bullish",
    whatChanged: [
      "Revenue grew roughly 25% YoY, fastest growth in over 15 years per market coverage.",
      "Data Center and AI revenue grew 59% to about $6.3B.",
      "Foundry revenue rose about 31% to $5.8B, but profitability remains a concern.",
      "Investor focus shifted from survival to sustainability of the turnaround."
    ],
    trackedMentions: [
      "AI compute demand was a central driver of the upside.",
      "Data Center and AI segment growth accelerated sharply.",
      "Foundry positioning is tied to AI/ASIC and advanced manufacturing demand.",
      "Cloud data-center CPU demand helped the quarter."
    ],
    segments: [
      { segment: "Revenue", value: "$16.13B" },
      { segment: "Data Center and AI", value: "$6.3B, up 59% YoY" },
      { segment: "Foundry", value: "$5.8B, up 31% YoY" },
      { segment: "Adjusted EPS", value: "$0.42" },
      { segment: "Q3 revenue guide", value: "$15.8B-$16.8B" }
    ],
    analystQuestions: [
      "How durable is the AI-driven CPU rebound?",
      "Can foundry win enough external customers?",
      "What is the path to foundry profitability?",
      "How much of Q2 was cycle recovery versus structural demand?",
      "What capex is required to sustain the turnaround?"
    ],
    risks: ["Foundry losses", "Execution history", "AI spending sustainability", "Competition from AMD/NVIDIA/custom silicon", "Capital intensity"],
    opportunities: ["AI CPU demand", "Foundry customer wins", "Data-center recovery", "Strategic manufacturing support", "Margin recovery"],
    sourceLinks: [
      { label: "IR", url: "https://www.intc.com" },
      { label: "Q2 notice", url: "https://newsroom.intel.com/corporate/intel-to-report-second-quarter-2026-financial-results" },
      { label: "Result context", url: "https://www.investors.com/news/technology/intel-stock-intc-q2-2026-earnings/" }
    ]
  },
  ibm: {
    companyId: "ibm",
    ticker: "IBM",
    company: "IBM",
    latestStatus: "Latest reported: Q2 2026, released July 22, 2026.",
    upcomingEarnings: "Next quarter not yet announced in the checked public materials.",
    investmentTakeaway: "AI-generated opinion: IBM's cash-flow story is intact, but the quarter was a clear execution warning because AI hardware spending is crowding out parts of its software/infrastructure demand.",
    beatMiss: [
      { metric: "Revenue", actual: "$17.2B", consensus: "$17.5B-$17.9B range in public estimates", result: "Miss" },
      { metric: "Adjusted EPS", actual: "$2.93", consensus: "About $2.95-$3.01", result: "Miss" }
    ],
    guidance: "Lowered. Full-year constant-currency revenue growth cut to 4%-5% from above 5%; free cash flow growth of about $1B YoY maintained.",
    managementSentiment: "Cautious",
    whatChanged: [
      "Software revenue grew 5%, Consulting was flat, and Infrastructure fell 7%.",
      "IBM lowered revenue guidance but maintained free cash flow outlook.",
      "AI-related infrastructure spending shifted customer budgets and delayed deals.",
      "Management emphasized Red Hat, watsonx, HashiCorp, Confluent, and quantum investments."
    ],
    trackedMentions: [
      "AI-ready solutions and watsonx remained strategic focus areas.",
      "Customer AI hardware spending hurt software and infrastructure deal timing.",
      "IBM is scaling AI internally for software development and sales productivity.",
      "Quantum investment remains a long-term differentiator."
    ],
    segments: [
      { segment: "Software", value: "$7.8B, up 5%" },
      { segment: "Consulting", value: "$5.3B, flat" },
      { segment: "Infrastructure", value: "$3.8B, down 7%" },
      { segment: "Financing", value: "$0.2B, up 12%" },
      { segment: "Free cash flow", value: "$2.5B in Q2; full-year +$1B YoY expected" }
    ],
    analystQuestions: [
      "Were delayed large deals truly deferred rather than lost?",
      "Can Software reaccelerate organically?",
      "How much client budget is shifting to AI infrastructure?",
      "What is the path for IBM Z and Infrastructure recovery?",
      "Will HashiCorp and Confluent improve growth quality?"
    ],
    risks: ["Lowered revenue guide", "Infrastructure weakness", "Deal delays", "AI budget crowd-out", "Acquisition integration"],
    opportunities: ["Red Hat and hybrid cloud", "watsonx/AI orchestration", "Free cash flow discipline", "Quantum roadmap", "Productivity gains from AI"],
    sourceLinks: [
      { label: "IR", url: "https://www.ibm.com/investor" },
      { label: "Q2 release", url: "https://newsroom.ibm.com/2026-07-22-IBM-RELEASES-SECOND-QUARTER-RESULTS" },
      { label: "Q2 webcast", url: "https://www.ibm.com/investor/events/earnings-2q26" }
    ]
  },
  tesla: {
    companyId: "tesla",
    ticker: "TSLA",
    company: "Tesla",
    latestStatus: "Latest reported: Q2 2026, released July 22, 2026.",
    upcomingEarnings: "Next quarter not yet announced in the checked public materials.",
    investmentTakeaway: "AI-generated opinion: Tesla's quarter strengthens the volume story but weakens the profit-quality story; investors need clearer evidence that AI, robotaxi, and Optimus spending can earn attractive returns.",
    beatMiss: [
      { metric: "Revenue", actual: "$28.24B", consensus: "Around $26.2B-$27.7B in public previews", result: "Beat" },
      { metric: "EPS / profit", actual: "About $0.32-$0.33 per share in public coverage", consensus: "About $0.53-$0.55", result: "Miss" }
    ],
    guidance: "Cautious. Management emphasized heavy investment, with capex expected above $25B in 2026 and rising in later years for robotaxi, Optimus, AI, and manufacturing projects.",
    managementSentiment: "Cautious",
    whatChanged: [
      "Vehicle deliveries rebounded to about 480,216 units in Q2.",
      "Revenue rose 26% YoY, but profit fell short as R&D and capex surged.",
      "Free cash flow turned negative as capital spending increased sharply.",
      "Investor focus shifted from AI optionality to capital efficiency and execution timelines."
    ],
    trackedMentions: [
      "Robotaxi, Optimus, FSD, and physical AI were central to the Q&A narrative.",
      "Management urged patience on robotaxi and Optimus rollout timelines.",
      "Tesla discussed AI infrastructure and future compute needs.",
      "Energy storage growth is increasingly tied to AI data-center power demand."
    ],
    segments: [
      { segment: "Total revenue", value: "$28.24B, up 26% YoY" },
      { segment: "Vehicle deliveries", value: "About 480,216 in Q2 2026" },
      { segment: "Net income", value: "About $1.11B" },
      { segment: "R&D spending", value: "About $2.37B, up 49% YoY" },
      { segment: "Energy storage deployments", value: "About 13.5 GWh in Q2" }
    ],
    analystQuestions: [
      "How quickly can robotaxi scale beyond limited city deployments?",
      "What concrete milestones should investors use for Optimus?",
      "How much capex is needed for AI, robotics, and internal chip manufacturing?",
      "Can automotive gross margin stabilize despite pricing pressure?",
      "When will energy storage and FSD subscriptions materially offset EV margin pressure?"
    ],
    risks: ["Negative free cash flow", "High AI/robotics capex", "EV margin pressure", "Regulatory risk in autonomy", "Execution-timeline uncertainty"],
    opportunities: ["Robotaxi network", "Optimus robotics", "FSD subscription base", "Energy storage growth", "AI data-center power demand"],
    sourceLinks: [
      { label: "IR", url: "https://ir.tesla.com" },
      { label: "Q2 release", url: "https://ir.tesla.com/press-release/tesla-releases-second-quarter-2026-financial-results" },
      { label: "AP earnings coverage", url: "https://apnews.com/article/976cc9e895bbdcbd3728e7ba178ffe40" },
      { label: "Investopedia result context", url: "https://www.investopedia.com/tesla-stock-tumbles-after-big-earnings-miss-tsla-12025127" }
    ]
  },
  "novo-nordisk": {
    companyId: "novo-nordisk",
    ticker: "NVO",
    company: "Novo Nordisk",
    latestStatus: "Latest reported: Q1 2026, released May 6, 2026.",
    upcomingEarnings: "Q2 2026 results scheduled for August 5, 2026 at 07:30 CET.",
    investmentTakeaway: "AI-generated opinion: Novo Nordisk remains a GLP-1 leader, but the latest quarter shows pricing and competitive pressure are now as important as prescription-volume growth.",
    beatMiss: [
      { metric: "Reported sales", actual: "DKK 96.823B, up 32% at CER", consensus: "Public consensus not included in IR release", result: "Unavailable" },
      { metric: "Adjusted operating profit", actual: "DKK 32.858B, down 6% at CER", consensus: "Public consensus not included in IR release", result: "Unavailable" }
    ],
    guidance: "Raised, but still pressured. 2026 outlook was raised due to increased GLP-1 product sales expectations; adjusted sales and adjusted operating profit were still expected to decline 4%-12% at CER excluding the 340B provision reversal.",
    managementSentiment: "Neutral",
    whatChanged: [
      "Reported sales rose strongly because of a 340B provision reversal.",
      "Adjusted sales declined 4% at CER due to lower realized prices, partly offset by GLP-1 volume growth.",
      "Wegovy pill launched in the US and reached more than 200,000 weekly prescriptions by mid-April.",
      "Competition with Eli Lilly intensified across GLP-1 drugs and direct-to-consumer messaging."
    ],
    trackedMentions: [
      "AI was not a material earnings theme in the checked Q1 materials.",
      "Tracked keyword focus is GLP-1, Wegovy, Ozempic, obesity care, and pricing.",
      "Tariff/drug-pricing policy risk remains relevant for global pharma.",
      "Cloud and crypto were not material tracked themes."
    ],
    segments: [
      { segment: "Reported net sales", value: "DKK 96.823B, up 32% at CER" },
      { segment: "Adjusted net sales", value: "DKK 70.063B, down 4% at CER" },
      { segment: "Operating profit", value: "DKK 59.618B, up 65% at CER" },
      { segment: "Adjusted operating profit", value: "DKK 32.858B, down 6% at CER" },
      { segment: "Wegovy pill sales", value: "DKK 2.256B in Q1 2026" }
    ],
    analystQuestions: [
      "How much of GLP-1 growth is volume versus lower realized pricing?",
      "Can Wegovy pill sustain momentum after launch inventory fill?",
      "Will the company raise guidance again after Q2?",
      "How should investors model US pricing pressure and competition with Lilly?",
      "What is the international launch cadence for Wegovy pill?"
    ],
    risks: ["GLP-1 price pressure", "Eli Lilly competition", "US drug-pricing policy", "Launch inventory normalization", "Pipeline execution"],
    opportunities: ["Wegovy pill adoption", "Wegovy HD launch", "International GLP-1 expansion", "Diabetes portfolio durability", "Obesity-care category growth"],
    sourceLinks: [
      { label: "IR results", url: "https://www.novonordisk.com/investors/financial-results.html" },
      { label: "Q1 release", url: "https://www.novonordisk.com/content/nncorp/global/en/news-and-media/news-and-ir-materials/news-details.html?id=916542" },
      { label: "Financial calendar", url: "https://www.novonordisk.com/investors/financial-calendar.html" },
      { label: "SEC filing mirror", url: "https://www.sec.gov/Archives/edgar/data/353278/000035327826000018/caq12026.htm" }
    ]
  },
  nvidia: {
    companyId: "nvidia",
    ticker: "NVDA",
    company: "NVIDIA",
    latestStatus: "Latest reported: Q1 FY27, quarter ended April 26, 2026.",
    upcomingEarnings: "Q2 FY27 scheduled for August 26, 2026.",
    investmentTakeaway: "AI-generated opinion: NVIDIA's demand signal remains exceptional; China restrictions and expectations are the biggest near-term risks.",
    beatMiss: [
      { metric: "Revenue", actual: "$81.61B", consensus: "$78.91B", result: "Beat" },
      { metric: "Non-GAAP EPS", actual: "$1.87", consensus: "$1.75", result: "Beat" }
    ],
    guidance: "Strong. Q2 FY27 revenue expected at $91.0B +/- 2%, excluding China Data Center compute revenue.",
    managementSentiment: "Bullish",
    whatChanged: [
      "Revenue grew 85% YoY and 20% sequentially.",
      "Data Center revenue reached $75.2B.",
      "Reporting shifted to Data Center and Edge Computing.",
      "Capital returns expanded with an $80B buyback authorization and dividend increase."
    ],
    trackedMentions: [
      "AI factories were the dominant management theme.",
      "Agentic AI demand was highlighted.",
      "China compute revenue was excluded from outlook.",
      "Blackwell and future roadmap remain central to growth."
    ],
    segments: [
      { segment: "Data Center", value: "$75.2B, up 92% YoY" },
      { segment: "Edge Computing", value: "$6.4B, up 29% YoY" },
      { segment: "GAAP gross margin", value: "74.9%" },
      { segment: "Non-GAAP gross margin", value: "75.0%" },
      { segment: "Free cash flow", value: "$48.6B" }
    ],
    analystQuestions: [
      "Why change reporting segmentation now?",
      "How should investors compare Data Center and Edge?",
      "What does CPU/platform mix imply?",
      "How much China risk is embedded?",
      "How durable is Blackwell demand?"
    ],
    risks: ["China restrictions", "Supply execution", "Competition", "Valuation", "Customer concentration"],
    opportunities: ["Blackwell/Rubin roadmap", "Hyperscale demand", "Enterprise AI factories", "Edge AI/robotics", "Buybacks"],
    sourceLinks: [
      { label: "IR", url: "https://investor.nvidia.com/financial-info/financial-reports/default.aspx" },
      { label: "Release", url: "https://investor.nvidia.com/news/press-release-details/2026/NVIDIA-Announces-Financial-Results-for-First-Quarter-Fiscal-2027/default.aspx" },
      { label: "Webcast", url: "https://investor.nvidia.com/events-and-presentations/events-and-presentations/event-details/2026/NVIDIA-1st-Quarter-FY27-Financial-Results/default.aspx" }
    ]
  },
  stx: {
    companyId: "stx",
    ticker: "STX",
    company: "Seagate Technology",
    latestStatus: "Latest reported: fiscal Q4 and FY2026, reported July 28, 2026.",
    upcomingEarnings: "Next quarterly earnings date not yet announced in the checked public materials.",
    investmentTakeaway: "AI-generated opinion: Seagate is a direct AI infrastructure beneficiary, with the bull case now centered on durable nearline HDD demand, pricing power, and HAMR capacity execution.",
    beatMiss: [
      { metric: "Revenue", actual: "$3.63B", consensus: "About $3.5B", result: "Beat" },
      { metric: "Adjusted EPS", actual: "$5.71", consensus: "About $5.10", result: "Beat" }
    ],
    guidance: "Raised/strong. Next-quarter revenue guided to about $4.1B +/- $100M and adjusted EPS to about $7.30 +/- $0.20, above public consensus cited in market coverage.",
    managementSentiment: "Bullish",
    whatChanged: [
      "Revenue accelerated sharply year over year to about $3.63B.",
      "Adjusted EPS materially beat public consensus.",
      "AI-driven cloud and data-center storage demand remained the central growth driver.",
      "Supply tightness and higher-capacity nearline HDD demand supported pricing and margin strength."
    ],
    trackedMentions: [
      "AI was the dominant demand theme, tied to mass-capacity storage for cloud data centers.",
      "Cloud data-center customers drove robust nearline demand.",
      "HAMR/Mozaic roadmap remains important for capacity, density, and margin expansion.",
      "Tariffs and crypto were not central themes in the checked public earnings coverage."
    ],
    segments: [
      { segment: "Revenue", value: "$3.63B, up roughly 49% year over year in public coverage" },
      { segment: "Adjusted EPS", value: "$5.71" },
      { segment: "Fiscal 2026 revenue", value: "About $12.2B in public coverage" },
      { segment: "Free cash flow", value: "About $3.1B for fiscal 2026 in public coverage" },
      { segment: "Next-quarter revenue guide", value: "$4.1B +/- $100M" }
    ],
    analystQuestions: [
      "How durable is AI-driven nearline HDD demand beyond the current supply shortage?",
      "How much pricing power can Seagate retain as capacity expands?",
      "What is the timeline for HAMR/Mozaic capacity qualification and ramp?",
      "Are long-term supply agreements locking in demand through 2027-2029?",
      "How should investors think about China-related competitive risk?"
    ],
    risks: ["AI infrastructure spending slowdown", "China competitive concerns", "HDD supply-cycle reversal", "HAMR execution risk", "Customer concentration"],
    opportunities: ["AI data-center storage demand", "Nearline HDD pricing power", "HAMR/Mozaic density roadmap", "Long-term supply agreements", "Free cash flow expansion"],
    sourceLinks: [
      { label: "Investor relations", url: "https://investors.seagate.com" },
      { label: "Q4 earnings notice", url: "https://investors.seagate.com/news/news-details/2026/Seagate-Technology-to-Report-Fiscal-Fourth-Quarter-and-Fiscal-Year-2026-Financial-Results-on-July-28-2026/default.aspx" },
      { label: "MarketWatch coverage", url: "https://www.marketwatch.com/story/seagates-earnings-are-welcome-news-for-the-battered-ai-trade-92dfc30f" },
      { label: "Investor's Business Daily coverage", url: "https://www.investors.com/news/technology/seagate-stock-stx-earnings-july-2026/" }
    ]
  }
};

export function getLatestReportsForCompanies(companyIds: string[]) {
  return companyIds.map((companyId) => latestReportLibrary[companyId] ?? buildCoveragePendingReport(companyId));
}

export async function getLatestReportsForCompaniesWithResearch(companyIds: string[]) {
  const reports: LatestCompanyReport[] = [];

  for (const companyId of companyIds) {
    reports.push(latestReportLibrary[companyId] ?? await researchLatestCompanyReport(companyId));
  }

  return reports;
}

export async function getLatestReportForStock(input: {
  companyId?: string;
  symbol: string;
  name: string;
  exchange?: string;
  irUrl?: string;
}) {
  const libraryReport = findLibraryReport(input.companyId, input.symbol);
  if (libraryReport) {
    return libraryReport;
  }

  const curatedCompany = findCuratedCompany(input.companyId, input.symbol);
  if (curatedCompany) {
    return latestReportLibrary[curatedCompany.id] ?? await researchLatestCompanyReport(curatedCompany.id);
  }

  const genericCompany: CompanyConfig = {
    id: input.symbol.toLowerCase().replace(/[^a-z0-9.-]/g, "-"),
    name: input.name,
    ticker: input.symbol.toUpperCase(),
    sector: "Market",
    irUrl: input.irUrl ?? `https://www.sec.gov/edgar/search/#/q=${encodeURIComponent(input.symbol)}`,
    logoMark: input.symbol.replace(/[^a-z]/gi, "").slice(0, 4).toUpperCase()
  };

  return researchLatestCompanyReportForCompany(genericCompany);
}

function findLibraryReport(companyId: string | undefined, symbol: string) {
  if (companyId && latestReportLibrary[companyId]) {
    return latestReportLibrary[companyId];
  }

  return Object.values(latestReportLibrary).find((report) => report.ticker.toUpperCase() === symbol.toUpperCase());
}

function findCuratedCompany(companyId: string | undefined, symbol: string) {
  const byId = companyId ? getCompanyById(companyId) : undefined;
  if (byId) {
    return byId;
  }

  return Object.values(latestReportLibrary).find((report) => report.ticker.toUpperCase() === symbol.toUpperCase())
    ? getCompanyById(Object.values(latestReportLibrary).find((report) => report.ticker.toUpperCase() === symbol.toUpperCase())?.companyId ?? "")
    : undefined;
}

function buildCoveragePendingReport(companyId: string): LatestCompanyReport {
  const company = getCompanyById(companyId);
  const name = company?.name ?? companyId;
  const ticker = company?.ticker ?? companyId.toUpperCase();
  const irUrl = company?.irUrl ?? "https://www.sec.gov/search-filings";

  return {
    companyId,
    ticker,
    company: name,
    latestStatus: "Coverage pending. This subscribed company does not yet have a curated latest-earnings block in the local report library.",
    upcomingEarnings: "Pending automated IR research.",
    investmentTakeaway: `AI-generated opinion: ${name} is on your watchlist, but this report needs the earnings research pipeline to complete before a full investment takeaway is available.`,
    beatMiss: [
      { metric: "Revenue", actual: "Pending research", consensus: "Pending research", result: "Unavailable" },
      { metric: "EPS", actual: "Pending research", consensus: "Pending research", result: "Unavailable" }
    ],
    guidance: "Pending automated IR research.",
    managementSentiment: "Neutral",
    whatChanged: ["Pending automated IR research."],
    trackedMentions: ["Pending keyword extraction for AI, cloud, tariffs, crypto, and company-specific terms."],
    segments: [{ segment: "Segment breakdown", value: "Pending automated IR research." }],
    analystQuestions: ["Pending transcript/Q&A extraction."],
    risks: ["Coverage pending"],
    opportunities: ["Coverage pending"],
    sourceLinks: [{ label: "Investor relations", url: irUrl }]
  };
}
