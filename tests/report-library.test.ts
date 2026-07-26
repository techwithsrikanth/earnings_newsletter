import { describe, expect, it } from "vitest";
import { getLatestReportsForCompanies } from "../lib/reports/latest-report-library";

describe("latest report library", () => {
  it("returns one report section for every subscribed company id", () => {
    const subscribed = ["alphabet", "tesla", "intel", "ibm", "novo-nordisk"];
    const reports = getLatestReportsForCompanies(subscribed);

    expect(reports).toHaveLength(subscribed.length);
    expect(reports.map((report) => report.companyId)).toEqual(subscribed);
    expect(reports.map((report) => report.company)).toEqual([
      "Alphabet",
      "Tesla",
      "Intel",
      "IBM",
      "Novo Nordisk"
    ]);
  });

  it("keeps unknown subscribed companies visible instead of dropping them", () => {
    const reports = getLatestReportsForCompanies(["does-not-exist"]);

    expect(reports).toHaveLength(1);
    expect(reports[0]?.companyId).toBe("does-not-exist");
    expect(reports[0]?.latestStatus).toContain("Coverage pending");
  });

  it("covers the broad tech and bank subscription set without dropping ids", () => {
    const subscribed = [
      "amazon",
      "broadcom",
      "adobe",
      "uber",
      "jpmorgan",
      "goldman-sachs",
      "morgan-stanley",
      "bank-of-america"
    ];
    const reports = getLatestReportsForCompanies(subscribed);

    expect(reports).toHaveLength(subscribed.length);
    expect(reports.map((report) => report.companyId)).toEqual(subscribed);
    expect(reports.map((report) => report.company)).toEqual([
      "Amazon",
      "Broadcom",
      "Adobe",
      "Uber",
      "JPMorgan",
      "Goldman Sachs",
      "Morgan Stanley",
      "Bank of America"
    ]);
  });
});
