import { NextRequest, NextResponse } from "next/server";

const ACTIVE_COUNTRIES = new Set(["IN", "MV", "SA", "AE"]);

export const dynamic = "force-dynamic";

export function GET(req: NextRequest) {
  const raw =
    req.headers.get("x-vercel-ip-country") ||
    req.headers.get("cf-ipcountry") ||
    req.headers.get("x-country-code") ||
    null;

  const normalized = raw ? raw.trim().toUpperCase() : null;
  const country = normalized && ACTIVE_COUNTRIES.has(normalized) ? normalized : null;

  return NextResponse.json(
    { country, raw: normalized },
    { headers: { "Cache-Control": "no-store" } }
  );
}
