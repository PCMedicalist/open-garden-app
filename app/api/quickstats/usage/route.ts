import { NextResponse } from "next/server";
import { allow, record, snapshot } from "@/lib/quickstats-ledger";

export const runtime = "nodejs";

// Safe status endpoint: hashed key ids only, never the key itself.
export async function GET() {
  return NextResponse.json(snapshot(), {
    headers: { "Cache-Control": "no-store" },
  });
}
