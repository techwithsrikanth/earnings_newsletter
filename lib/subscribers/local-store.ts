import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

type LocalSubscriber = {
  email: string;
  companies_followed: string[];
  wants_company_alerts: boolean;
  wants_daily_digest: boolean;
  digest_limit: number;
  created_at: string;
};

const storePath = path.join(process.cwd(), ".local-data", "subscribers.json");

export async function saveLocalSubscriber(
  email: string,
  companies: string[],
  options: { wantsCompanyAlerts?: boolean; wantsDailyDigest?: boolean; digestLimit?: number } = {}
) {
  await mkdir(path.dirname(storePath), { recursive: true });
  const subscribers = await readSubscribers();
  const existing = subscribers.find((subscriber) => subscriber.email === email);
  const wantsCompanyAlerts = options.wantsCompanyAlerts ?? true;
  const wantsDailyDigest = options.wantsDailyDigest ?? false;
  const digestLimit = options.digestLimit ?? 5;

  if (existing) {
    existing.companies_followed = companies;
    existing.wants_company_alerts = wantsCompanyAlerts;
    existing.wants_daily_digest = wantsDailyDigest;
    existing.digest_limit = digestLimit;
  } else {
    subscribers.push({
      email,
      companies_followed: companies,
      wants_company_alerts: wantsCompanyAlerts,
      wants_daily_digest: wantsDailyDigest,
      digest_limit: digestLimit,
      created_at: new Date().toISOString()
    });
  }

  await writeFile(storePath, JSON.stringify(subscribers, null, 2));
}

async function readSubscribers() {
  try {
    const contents = await readFile(storePath, "utf8");
    return JSON.parse(contents) as LocalSubscriber[];
  } catch {
    return [];
  }
}
