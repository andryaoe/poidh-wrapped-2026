import { NextRequest, NextResponse } from "next/server";
import { fetchWrapped2026 } from "@/lib/poidh";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") || "";
  if (!q.trim()) {
    return NextResponse.json(
      { error: "Missing query parameter 'q' (wallet address or ENS name)." },
      { status: 400 }
    );
  }

  try {
    const data = await fetchWrapped2026(q);
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load poidh Wrapped data.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
