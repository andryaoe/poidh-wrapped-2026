import { NextRequest } from "next/server";
import { ImageResponse } from "next/og";
import { fetchWrapped2026, shortAddr } from "@/lib/poidh";

export const runtime = "nodejs";

function fmtEth(n: number): string {
  if (n === 0) return "0 ETH";
  if (n < 0.0001) return `${n.toFixed(6)} ETH`;
  return `${Number(n.toFixed(4))} ETH`;
}

async function safeAvatarDataUrl(url: string | null): Promise<string | null> {
  if (!url) return null;
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(2500),
      headers: {
        Accept: "image/png, image/jpeg, image/gif;q=0.9, */*;q=0.5",
      },
    });
    if (!res.ok) return null;
    const ct = (res.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    if (
      ct !== "image/png" &&
      ct !== "image/jpeg" &&
      ct !== "image/jpg" &&
      ct !== "image/gif"
    ) {
      return null;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.byteLength > 2_500_000) return null;
    return `data:${ct};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") || "";
  const isFrame = req.nextUrl.searchParams.get("aspect") === "frame";
  const width = 1200;
  const height = isFrame ? 800 : 675;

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

  const safePfp = await safeAvatarDataUrl(data.pfpUrl);
  const initial = (data.displayName.replace(/^@/, "")[0] || "P").toUpperCase();

  return new ImageResponse(
    (
      <div
        style={{
          width: `${width}px`,
          height: `${height}px`,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#6BAEE8",
          backgroundImage:
            "linear-gradient(135deg, #5BA4E6 0%, #6BAEE8 52%, #4A8FD8 100%)",
          padding: isFrame ? "42px 48px" : "34px 44px",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top Row: Authentic poidh logo + Persona Badge */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "baseline", gap: "12px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                fontSize: "46px",
                fontWeight: 900,
                color: "#EF4743",
                letterSpacing: "-1.5px",
                lineHeight: 1,
                textShadow:
                  "-2px -2px 0 #FFFFFF, 2px -2px 0 #FFFFFF, -2px 2px 0 #FFFFFF, 2px 2px 0 #FFFFFF, 4px 4px 0 #0F172A",
              }}
            >
              <span>po</span>
              <div
                style={{
                  display: "flex",
                  position: "relative",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: "2px",
                    width: "10px",
                    height: "10px",
                    borderRadius: "999px",
                    backgroundColor: "#EF4743",
                    border: "1.5px solid #FFFFFF",
                    display: "flex",
                  }}
                />
                <span>{"\u0131"}</span>
              </div>
              <span>dh</span>
            </div>
            <span
              style={{
                fontSize: "28px",
                fontWeight: 900,
                color: "#FFFFFF",
                textShadow: "2px 2px 0 #0F172A",
              }}
            >
              WRAPPED 2026
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              backgroundColor: "#EF4743",
              color: "#FFFFFF",
              border: "3px solid #0F172A",
              borderRadius: "999px",
              padding: "8px 18px",
              fontSize: "16px",
              fontWeight: 900,
              boxShadow: "3px 3px 0 #0F172A",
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
            backgroundColor: "#FFFDF7",
            border: "4px solid #0F172A",
            borderRadius: "28px",
            padding: isFrame ? "32px 34px" : "26px 32px",
            boxShadow: "10px 10px 0px #0F172A",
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
                  width={84}
                  height={84}
                  style={{
                    borderRadius: "20px",
                    border: "3px solid #0F172A",
                    objectFit: "cover",
                  }}
                />
              ) : (
                <div
                  style={{
                    width: "84px",
                    height: "84px",
                    borderRadius: "20px",
                    backgroundColor: "#EF4743",
                    border: "3px solid #0F172A",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "38px",
                    fontWeight: 900,
                    color: "#FFFFFF",
                  }}
                >
                  {initial}
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column" }}>
                <span
                  style={{
                    fontSize: data.displayName.length > 20 ? "28px" : "36px",
                    fontWeight: 900,
                    color: "#0F172A",
                  }}
                >
                  {data.displayName}
                </span>
                <span style={{ fontSize: "18px", fontWeight: 700, color: "#475569", marginTop: "4px" }}>
                  {shortAddr(data.address)} • {data.persona.title}
                </span>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
              <span style={{ fontSize: "13px", fontWeight: 800, color: "#64748B" }}>
                POIDH SCORE: {data.poidhScore}
              </span>
              <span style={{ fontSize: "17px", fontWeight: 800, color: "#0F172A", marginTop: "4px" }}>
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
                backgroundColor: "#FFFFFF",
                borderRadius: "20px",
                border: "2.5px dashed #94A3B8",
                marginTop: "18px",
                marginBottom: "18px",
                padding: "24px",
              }}
            >
              <span style={{ fontSize: "36px", fontWeight: 900, color: "#0F172A" }}>
                0 Bounties &amp; 0 Claims in 2026
              </span>
              <span style={{ fontSize: "20px", fontWeight: 600, color: "#475569", textAlign: "center" }}>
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
                  accent: "#0F172A",
                  bg: "#FFFFFF",
                },
                {
                  label: "CLAIMS",
                  big: `${data.stats.claimsSubmitted} / ${data.stats.claimsWon}`,
                  sub: `Sent / Won (${data.stats.winRatePct}%)`,
                  accent: "#EF4743",
                  bg: "#FFFFFF",
                },
                {
                  label: "ETH CONTRIBUTED",
                  big: fmtEth(data.stats.totalEthContributed),
                  sub: data.stats.favoriteBountyType,
                  accent: "#0F172A",
                  bg: "#EFF6FF",
                },
                {
                  label: "ETH EARNED (NET)",
                  big: fmtEth(data.stats.totalEthEarnedNet),
                  sub: "After 2.5% fee",
                  accent: "#047857",
                  bg: "#ECFDF5",
                },
              ].map((box) => (
                <div
                  key={box.label}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    flex: 1,
                    backgroundColor: box.bg,
                    border: "3px solid #0F172A",
                    borderRadius: "18px",
                    padding: "18px",
                  }}
                >
                  <span style={{ fontSize: "13px", fontWeight: 800, color: "#64748B" }}>
                    {box.label}
                  </span>
                  <span
                    style={{
                      fontSize: box.big.length > 10 ? "26px" : "34px",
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
              backgroundColor: "#FFFFFF",
              border: "2.5px solid #0F172A",
              borderRadius: "14px",
              padding: "13px 18px",
            }}
          >
            <span style={{ fontSize: "17px", fontWeight: 800, color: "#0F172A" }}>
              Busiest Month: {data.busiestMonth ? `${data.busiestMonth.label} (${data.busiestMonth.totalActions} actions)` : "—"}
            </span>
            <span style={{ fontSize: "17px", fontWeight: 800, color: "#0F172A" }}>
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
            fontSize: "16px",
            fontWeight: 800,
          }}
        >
          <span>pics or it didn&apos;t happen • read-only 2026 receipt</span>
          <span>Bounty: poidh.xyz/base/bounty/1592</span>
        </div>
      </div>
    ),
    {
      width,
      height,
    }
  );
}
