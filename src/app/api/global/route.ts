import { NextResponse } from "next/server";
import { fetchGlobal2026 } from "@/lib/global";

export async function GET() {
  try {
    const data = await fetchGlobal2026();
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=900, stale-while-revalidate=1800",
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load global 2026 stats.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
