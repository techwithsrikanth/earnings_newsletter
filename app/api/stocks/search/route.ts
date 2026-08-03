import { NextResponse } from "next/server";
import { searchStocks } from "@/lib/stocks/symbol-directory";

export const maxDuration = 30;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? "";
  const limit = Number(searchParams.get("limit") ?? 12);

  try {
    const stocks = await searchStocks(query, Number.isFinite(limit) ? limit : 12);
    return NextResponse.json({ stocks });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to search stocks.";
    return NextResponse.json({ message }, { status: 500 });
  }
}
