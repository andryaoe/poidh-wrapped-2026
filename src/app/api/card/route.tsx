import { NextRequest } from "next/server";
import { ImageResponse } from "next/og";
import { fetchWrapped2026, shortAddr } from "@/lib/poidh";

export const runtime = "nodejs";

function fmtEth(n: number): string {
  if (n === 0) return "0 ETH";
  if (n < 0.0001) return `${n.toFixed(6)} ETH`;
  return `${Number(n.toFixed(4))} ETH`;
}

async function safePngOrJpegDataUrl(url: string | null): Promise<string | null> {
  if (!url) return null;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(1500) });
    if (!res.ok) return null;
    const ct = (res.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    if (ct !== "image/png" && ct !== "image/jpeg" && ct !== "image/jpg") {
      return null;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.byteLength > 2_000_000) return null;
    return `data:${ct};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") || "";
  if (!q.trim()) {
    return new Response("Missing 'q' parameter", { status: 400 });
  }

  let data;
  try {
    data = await fetchWrapped2026(q);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Invalid wallet or ENS";
    return new Response(msg, { status: 400 });
  }

  const safePfp = await safePngOrJpegDataUrl(data.pfpUrl);
  const initial = (data.displayName.replace(/^@/, "")[0] || "P").toUpperCase();

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "675px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#6BAEE8",
          backgroundImage:
            "radial-gradient(circle at 90% 10%, rgba(255,255,255,0.28) 0%, transparent 45%), radial-gradient(circle at 10% 90%, rgba(239,71,67,0.18) 0%, transparent 42%)",
          padding: "36px 44px",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top Row: Brand + Persona Badge */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <span
              style={{
                fontSize: "44px",
                fontWeight: 900,
                color: "#EF4743",
                textShadow:
                  "-2px -2px 0 #FFFFFF, 2px -2px 0 #FFFFFF, -2px 2px 0 #FFFFFF, 2px 2px 0 #FFFFFF, 4px 4px 0 #111827",
                letterSpacing: "-1.5px",
              }}
            >
              poidh
            </span>
            <span
              style={{
                fontSize: "28px",
                fontWeight: 900,
                color: "#FFFFFF",
                textShadow: "2px 2px 0 #111827",
              }}
            >
              WRAPPED 2026
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              backgroundColor: "#EF4743",
              color: "#FFFFFF",
              border: "3px solid #111827",
              borderRadius: "999px",
              padding: "8px 18px",
              fontSize: "17px",
              fontWeight: 900,
              boxShadow: "3px 3px 0 #111827",
            }}
          >
            {data.persona.badge}
          </div>
        </div>

        {/* Main White Receipt Card */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundColor: "#FFFFFF",
            border: "4px solid #111827",
            borderRadius: "28px",
            padding: "28px 32px",
            boxShadow: "10px 10px 0px #111827",
            flex: 1,
            marginTop: "18px",
            marginBottom: "18px",
          }}
        >
          {/* Identity Header */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              borderBottom: "2px dashed #CBD5E1",
              paddingBottom: "18px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
              {safePfp ? (
                <img
                  src={safePfp}
                  alt={data.displayName}
                  width={74}
                  height={74}
                  style={{
                    borderRadius: "999px",
                    border: "3px solid #111827",
                    objectFit: "cover",
                  }}
                />
              ) : (
                <div
                  style={{
                    width: "74px",
                    height: "74px",
                    borderRadius: "999px",
                    backgroundColor: "#6BAEE8",
                    border: "3px solid #111827",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "34px",
                    fontWeight: 900,
                    color: "#FFFFFF",
                  }}
                >
                  {initial}
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: "34px", fontWeight: 900, color: "#111827" }}>
                  {data.displayName}
                </span>
                <span style={{ fontSize: "18px", fontWeight: 600, color: "#64748B", marginTop: "2px" }}>
                  {shortAddr(data.address)} • {data.persona.title}
                </span>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
              }}
            >
              <span style={{ fontSize: "14px", fontWeight: 800, color: "#64748B" }}>
                CHAINS COVERED
              </span>
              <span style={{ fontSize: "18px", fontWeight: 800, color: "#111827", marginTop: "4px" }}>
                Ethereum • Arbitrum • Base
              </span>
            </div>
          </div>

          {/* Middle Stats */}
          {data.isEmpty2026 ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                flex: 1,
                gap: "12px",
                backgroundColor: "#F8FAFC",
                borderRadius: "20px",
                border: "2px dashed #94A3B8",
                marginTop: "18px",
                marginBottom: "18px",
                padding: "24px",
              }}
            >
              <span style={{ fontSize: "36px", fontWeight: 900, color: "#111827" }}>
                0 Bounties & 0 Claims in 2026
              </span>
              <span style={{ fontSize: "21px", fontWeight: 600, color: "#475569", textAlign: "center" }}>
                {data.persona.tagline}
              </span>
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                gap: "16px",
                marginTop: "20px",
                marginBottom: "20px",
                flex: 1,
              }}
            >
              {[
                {
                  label: "BOUNTIES",
                  big: `${data.stats.bountiesCreated} / ${data.stats.bountiesFunded}`,
                  sub: "Created / Funded",
                  accent: "#111827",
                },
                {
                  label: "CLAIMS",
                  big: `${data.stats.claimsSubmitted} / ${data.stats.claimsWon}`,
                  sub: `Submitted / Won (${data.stats.winRatePct}%)`,
                  accent: "#EF4743",
                },
                {
                  label: "ETH CONTRIBUTED",
                  big: fmtEth(data.stats.totalEthContributed),
                  sub: data.stats.favoriteBountyType,
                  accent: "#111827",
                },
                {
                  label: "ETH EARNED (NET)",
                  big: fmtEth(data.stats.totalEthEarnedNet),
                  sub: "After 2.5% protocol fee",
                  accent: "#059669",
                },
              ].map((box) => (
                <div
                  key={box.label}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    flex: 1,
                    backgroundColor: "#F8FAFC",
                    border: "3px solid #111827",
                    borderRadius: "18px",
                    padding: "18px",
                  }}
                >
                  <span style={{ fontSize: "14px", fontWeight: 800, color: "#64748B" }}>
                    {box.label}
                  </span>
                  <span
                    style={{
                      fontSize: box.big.length > 10 ? "27px" : "34px",
                      fontWeight: 900,
                      color: box.accent,
                      marginTop: "6px",
                    }}
                  >
                    {box.big}
                  </span>
                  <span style={{ fontSize: "14px", fontWeight: 700, color: "#475569", marginTop: "6px" }}>
                    {box.sub}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Bottom Highlight Strip */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              backgroundColor: "#EFF6FF",
              border: "2px solid #111827",
              borderRadius: "14px",
              padding: "12px 18px",
            }}
          >
            <span style={{ fontSize: "17px", fontWeight: 800, color: "#111827" }}>
              Busiest Month: {data.busiestMonth ? `${data.busiestMonth.label} (${data.busiestMonth.totalActions} actions)` : "—"}
            </span>
            <span style={{ fontSize: "17px", fontWeight: 800, color: "#111827" }}>
              Best Streak: {data.stats.longestWinningStreak}W
            </span>
            <span style={{ fontSize: "17px", fontWeight: 800, color: "#EF4743" }}>
              Top Chain: {data.stats.favoriteChain ? data.stats.favoriteChain.toUpperCase() : "NONE"}
            </span>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
            color: "#0F172A",
            fontSize: "17px",
            fontWeight: 800,
          }}
        >
          <span>pics or it didn&apos;t happen • read-only 2026 onchain receipt</span>
          <span>Bounty: poidh.xyz/base/bounty/1592</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 675,
    }
  );
}
