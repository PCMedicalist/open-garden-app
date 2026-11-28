import { NextRequest, NextResponse } from "next/server";
import {
  assertWithinLimit, buildCountUrl, buildDataUrl, parseAcreage, parseCount, readKey, fetchWithRetry,
} from "@/lib/quickstats";
import { allow, record, snapshot } from "@/lib/quickstats-ledger";

export const runtime = "nodejs";

// GET /api/quickstats?commodity=CORN&state=IA&year=2024&statistic=ACRE+PLANTED
// The API key lives only in process.env on the server. It is never returned
// to the browser and never logged.
export async function GET(request: NextRequest) {
  const key = readKey(process.env);
  if (!key) {
    return NextResponse.json(
      {
        available: false,
        reason: "No QuickStats API key configured on the server. See .env.example.",
        usage: snapshot(),
      },
      { status: 503 }
    );
  }

  if (!allow()) {
    return NextResponse.json(
      { available: false, reason: "Daily QuickStats call ceiling reached on this server instance; try again tomorrow." },
      { status: 429 }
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
    const countRes = await fetchWithRetry(buildCountUrl(key, params), (attempt, failed) => {
      if (failed) record({ key, state, commodity, year, countsCall: true, dataCall: false, rows: 0, ok: false, reason: `count attempt ${attempt} failed` });
    });
    if (!countRes.ok) {
      record({ key, state, commodity, year, countsCall: true, dataCall: false, rows: 0, ok: false, reason: `count ${countRes.status}` });
      return NextResponse.json({ available: false, reason: `count request failed (${countRes.status})` }, { status: 502 });
    }
    const count = parseCount(await countRes.json());
    if (count.available !== true) {
      const reason = "reason" in count && typeof count.reason === "string" ? count.reason : "unknown count error";
      record({ key, state, commodity, year, countsCall: true, dataCall: false, rows: 0, ok: false, reason });
      return NextResponse.json(count, { status: 502 });
    }
    assertWithinLimit(count.count);

    const dataRes = await fetchWithRetry(buildDataUrl(key, params), (attempt, failed) => {
      if (failed) record({ key, state, commodity, year, countsCall: true, dataCall: true, rows: 0, ok: false, reason: `data attempt ${attempt} failed` });
    });
    if (!dataRes.ok) {
      record({ key, state, commodity, year, countsCall: true, dataCall: true, rows: 0, ok: false, reason: `data ${dataRes.status}` });
      return NextResponse.json({ available: false, reason: `data request failed (${dataRes.status})` }, { status: 502 });
    }
    const rows = parseAcreage(await dataRes.json());
    record({ key, state, commodity, year, countsCall: true, dataCall: true, rows: rows.length, ok: true });
    return NextResponse.json({ available: true, count: rows.length, rows, source: "USDA NASS QuickStats", usage: snapshot() }, {
      headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" },
    });
  } catch (err) {
    const reason = err instanceof Error ? err.message : "unknown QuickStats error";
    record({ key, state, commodity, year, countsCall: true, dataCall: false, rows: 0, ok: false, reason });
    return NextResponse.json({ available: false, reason }, { status: 502 });
  }
}
