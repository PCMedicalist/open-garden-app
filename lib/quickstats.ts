// USDA NASS QuickStats API client — SERVER SIDE ONLY.
// Docs: https://quickstats.nass.usda.gov/api/ and the operator-supplied Terms excerpt.
// The key must NEVER be exposed to the browser (no NEXT_PUBLIC_ prefix).
// Strict parsing: no key -> explicit unavailable; malformed -> throw, never fabricate.

export const QUICKSTATS_ENDPOINT = "https://quickstats.nass.usda.gov/api";
/** Upstream calls fail loudly instead of hanging the whole request. */
export const QUICKSTATS_TIMEOUT_MS = 12_000;
export const QUICKSTATS_ATTEMPTS = 2;      // one bounded retry
export const QUICKSTATS_RETRY_DELAY_MS = 800;
export type QuickStatsEnv = { QUICKSTATS_API_KEY?: string };

export type CountResult = { available: true; count: number } | { available: false; reason: string };

/** Get the key from the server environment only. Never inline a literal key. */
export function readKey(env: Record<string, string | undefined>): string | null {
  // Accept both names: QUICKSTATS_API_KEY (documented default) and
  // NASS_QUICK_STATS (operator's Vercel/local variable). Never log or return
  // the value in a response — only the server uses it.
  const candidates = [env.QUICKSTATS_API_KEY, env.NASS_QUICK_STATS];
  for (const key of candidates) {
    if (typeof key === "string" && key.trim().length > 0) return key.trim();
  }
  return null;
}

export function buildCountUrl(key: string, params: Record<string, string>): string {
  const q = new URLSearchParams({ key, ...params });
  return `${QUICKSTATS_ENDPOINT}/get_counts/?${q.toString()}`;
}

export function buildDataUrl(key: string, params: Record<string, string>): string {
  const q = new URLSearchParams({ key, ...params, format: "JSON" });
  return `${QUICKSTATS_ENDPOINT}/api_GET/?${q.toString()}`;
}

/** The docs say get_counts tells you the record count before the main call. */
export function parseCount(payload: unknown): CountResult {
  if (!payload || typeof payload !== "object") return { available: false, reason: "empty count response" };
  const p = payload as Record<string, unknown>;
  const raw = p.count ?? p.Count ?? p.total ?? p.Total;
  if (typeof raw !== "number" && typeof raw !== "string") {
    return { available: false, reason: "no count field in response" };
  }
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) return { available: false, reason: "invalid count value" };
  return { available: true, count: Math.floor(n) };
}

/** Guard the documented 50,000-record limit before fetching data. */
export const MAX_RECORDS = 50_000;
export function assertWithinLimit(count: number): void {
  if (count > MAX_RECORDS) {
    throw new Error(`request would return ${count} records (limit ${MAX_RECORDS}); narrow the filters`);
  }
}

// The API returns heterogeneous commodity rows. We only accept rows with the
// fields we actually display, and we never invent a value for a missing field.
export type AcreageRow = {
  state: string;
  county: string | null;
  year: number;
  commodity: string;
  statistic: string;
  value: number;
  unit: string;
};

export function parseAcreage(payload: unknown): AcreageRow[] {
  if (!payload || typeof payload !== "object") throw new Error("empty QuickStats response");
  const p = payload as Record<string, unknown>;
  const arr = p.data ?? p.results ?? (Array.isArray(p) ? p : null);
  if (!Array.isArray(arr)) throw new Error("QuickStats response has no data array");
  return arr.map((r): AcreageRow => {
    if (!r || typeof r !== "object") throw new Error("malformed QuickStats row");
    const row = r as Record<string, unknown>;
    const value = Number(row.Value ?? row.value);
    const year = Number(row.Year ?? row.year);
    if (!Number.isFinite(value) || !Number.isFinite(year)) throw new Error("QuickStats row has invalid value or year");
    return {
      state: String(row.State ?? row.state_alpha ?? ""),
      county: row.County ? String(row.County) : null,
      year,
      commodity: String(row.Commodity ?? row.commodity_desc ?? ""),
      statistic: String(row['Statistic Description'] ?? row.stat_desc ?? ""),
      value,
      unit: String(row.Unit ?? row.unit_desc ?? ""),
    };
  });
}


/**
 * Fetch with one bounded retry on transient failures (timeouts / 5xx).
 * Records nothing itself — the caller owns the usage ledger and counts each
 * upstream attempt so the ceiling reflects real API calls.
 */
export async function fetchWithRetry(
  url: string,
  onAttempt: (attempt: number, failed: boolean) => void,
): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= QUICKSTATS_ATTEMPTS; attempt++) {
    try {
      const res = await fetch(url, {
        cache: "no-store",
        signal: AbortSignal.timeout(QUICKSTATS_TIMEOUT_MS),
      });
      if (res.ok) return res;
      if (res.status < 500) return res; // client error: retrying cannot help
      lastError = new Error(`server error ${res.status}`);
    } catch (err) {
      lastError = err;
    }
    onAttempt(attempt, true);
    if (attempt < QUICKSTATS_ATTEMPTS) {
      await new Promise((resolve) => setTimeout(resolve, QUICKSTATS_RETRY_DELAY_MS));
    }
  }
  throw lastError instanceof Error ? lastError : new Error("QuickStats request failed");
}
