import { ImageResponse } from "next/og";

export const runtime = "nodejs";

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#6BAEE8",
          backgroundImage:
            "radial-gradient(circle at 88% 18%, rgba(255,255,255,0.22) 0%, transparent 45%), radial-gradient(circle at 12% 85%, rgba(239,71,67,0.16) 0%, transparent 40%)",
          padding: "44px 52px",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Top Bar: Viewfinder REC badge + Bounty Reference */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              backgroundColor: "#FFFFFF",
              border: "3px solid #111827",
              borderRadius: "999px",
              padding: "8px 18px",
              boxShadow: "4px 4px 0px #111827",
            }}
          >
            <div
              style={{
                width: "14px",
                height: "14px",
                borderRadius: "999px",
                backgroundColor: "#EF4743",
              }}
            />
            <span style={{ fontSize: "20px", fontWeight: 800, color: "#111827" }}>
              REC • 2026 YEAR IN REVIEW
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              backgroundColor: "#111827",
              color: "#FFFFFF",
              borderRadius: "999px",
              padding: "10px 20px",
              fontSize: "19px",
              fontWeight: 700,
            }}
          >
            Built for poidh Bounty #1592 (Base)
          </div>
        </div>

        {/* Center Hero */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: "14px",
          }}
        >
          <div style={{ display: "flex", alignItems: "baseline", gap: "18px" }}>
            <span
              style={{
                fontSize: "96px",
                fontWeight: 900,
                color: "#EF4743",
                letterSpacing: "-3px",
                textShadow:
                  "-3px -3px 0 #FFFFFF, 3px -3px 0 #FFFFFF, -3px 3px 0 #FFFFFF, 3px 3px 0 #FFFFFF, 6px 6px 0 #111827",
                lineHeight: 1,
              }}
            >
              poidh
            </span>
            <span
              style={{
                fontSize: "76px",
                fontWeight: 900,
                color: "#FFFFFF",
                letterSpacing: "-2px",
                textShadow: "4px 4px 0 #111827",
                lineHeight: 1,
              }}
            >
              WRAPPED 2026
            </span>
          </div>

          <div
            style={{
              fontSize: "28px",
              fontWeight: 700,
              color: "#0F172A",
              backgroundColor: "rgba(255,255,255,0.85)",
              padding: "10px 20px",
              borderRadius: "14px",
              border: "2px solid #111827",
            }}
          >
            Your 2026 bounties, winning proofs & ETH receipts across Ethereum, Arbitrum & Base.
          </div>
        </div>

        {/* Bottom Preview Cards */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            gap: "18px",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              gap: "16px",
              flex: 1,
            }}
          >
            {[
              { label: "BOUNTIES", value: "Created & Funded" },
              { label: "CLAIMS", value: "Submitted & Won" },
              { label: "ETH FLOW", value: "Contributed & Earned" },
            ].map((item) => (
              <div
                key={item.label}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  backgroundColor: "#FFFFFF",
                  border: "3px solid #111827",
                  borderRadius: "16px",
                  padding: "14px 20px",
                  boxShadow: "5px 5px 0px #111827",
                  flex: 1,
                }}
              >
                <span style={{ fontSize: "14px", fontWeight: 800, color: "#EF4743" }}>
                  {item.label}
                </span>
                <span style={{ fontSize: "21px", fontWeight: 800, color: "#111827", marginTop: "4px" }}>
                  {item.value}
                </span>
              </div>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              backgroundColor: "#FFFDF7",
              border: "3px solid #111827",
              borderRadius: "16px",
              padding: "14px 20px",
              boxShadow: "5px 5px 0px #111827",
            }}
          >
            <span style={{ fontSize: "14px", fontWeight: 800, color: "#64748B" }}>
              100% READ-ONLY • NO WALLET CONNECT
            </span>
            <span style={{ fontSize: "19px", fontWeight: 800, color: "#111827", marginTop: "4px" }}>
              poidh.xyz/base/bounty/1592
            </span>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
