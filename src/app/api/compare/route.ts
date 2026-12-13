import { NextRequest, NextResponse } from "next/server";
import { fetchWrapped2026 } from "@/lib/poidh";

export async function GET(req: NextRequest) {
  const a = req.nextUrl.searchParams.get("a") || "";
  const b = req.nextUrl.searchParams.get("b") || "";

  if (!a.trim() || !b.trim()) {
    return NextResponse.json(
      { error: "Provide both 'a' and 'b' wallet addresses or ENS names." },
      { status: 400 }
    );
  }

  try {
    const [left, right] = await Promise.all([fetchWrapped2026(a), fetchWrapped2026(b)]);
    return NextResponse.json(
      { left, right },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to compare wallets.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
