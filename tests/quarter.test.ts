import { describe, expect, it } from "vitest";
import { inferQuarter } from "../lib/earnings/quarter";
import type { EarningsDocument } from "../types/earnings";

function documentWith(text: string): EarningsDocument {
  return {
    kind: "press_release",
    url: "https://example.com",
    title: text,
    text,
    fetchedAt: new Date().toISOString()
  };
}

describe("inferQuarter", () => {
  it("normalizes written quarters", () => {
    expect(inferQuarter([documentWith("Results for the third quarter 2026")])).toBe("Q3 2026");
  });

  it("keeps explicit Q notation", () => {
    expect(inferQuarter([documentWith("Q1 FY2025 earnings release")])).toBe("Q1 2025");
  });
});
