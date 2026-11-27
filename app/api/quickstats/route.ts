import { NextRequest, NextResponse } from "next/server";
import {
  assertWithinLimit, buildCountUrl, buildDataUrl, parseAcreage, parseCount, readKey, QUICKSTATS_TIMEOUT_MS,
} from "@/lib/quickstats";

export const runtime = "nodejs";

// GET /api/quickstats?commodity=CORN&state=IA&year=2024&statistic=ACRE+PLANTED
// The API key lives only in process.env on the server. It is never returned
// to the browser and never logged.
export async function GET(request: NextRequest) {
  const key = readKey(process.env);
  if (!key) {
    return NextResponse.json(
      { available: false, reason: "No QuickStats API key configured on the server. See .env.example." },
      { status: 503 }
    );
  }

  const q = request.nextUrl.searchParams;
  const commodity = (q.get("commodity") ?? "CORN").trim();
  const state = (q.get("state") ?? "").trim();
  const year = (q.get("year") ?? "2024").trim();
  const statistic = (q.get("statistic") ?? "ACRE PLANTED").trim();
  if (!state || !/^[0-9]{4}$/.test(year)) {
    return NextResponse.json({ available: false, reason: "state and four-digit year are required" }, { status: 400 });
  }
  const params: Record<string, string> = {
    commodity_desc: commodity,
    state_alpha: state,
    year,
    "Statistic Description": statistic,
  };

  try {
    // Docs: determine the returned record count BEFORE the main call.
    const countRes = await fetch(buildCountUrl(key, params), { cache: "no-store", signal: AbortSignal.timeout(QUICKSTATS_TIMEOUT_MS) });
    if (!countRes.ok) {
      return NextResponse.json({ available: false, reason: `count request failed (${countRes.status})` }, { status: 502 });
    }
    const count = parseCount(await countRes.json());
    if (!count.available) return NextResponse.json(count, { status: 502 });
    assertWithinLimit(count.count);

    const dataRes = await fetch(buildDataUrl(key, params), { cache: "no-store", signal: AbortSignal.timeout(QUICKSTATS_TIMEOUT_MS) });
    if (!dataRes.ok) {
      return NextResponse.json({ available: false, reason: `data request failed (${dataRes.status})` }, { status: 502 });
    }
    const rows = parseAcreage(await dataRes.json());
    return NextResponse.json({ available: true, count: rows.length, rows, source: "USDA NASS QuickStats" }, {
      headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" },
    });
  } catch (err) {
    const reason = err instanceof Error ? err.message : "unknown QuickStats error";
    return NextResponse.json({ available: false, reason }, { status: 502 });
  }
}
