import { NextRequest } from "next/server";
import { ImageResponse } from "next/og";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const isFrame = req.nextUrl.searchParams.get("aspect") === "frame";
  const width = 1200;
  const height = isFrame ? 800 : 630;
  const miniBars = [26, 42, 34, 68, 52, 80, 48, 64, 96, 58, 74, 86];

  return new ImageResponse(
    (
      <div
        style={{
          width: `${width}px`,
          height: `${height}px`,
          display: "flex",
          backgroundColor: "#6BAEE8",
          backgroundImage:
            "linear-gradient(135deg, #5BA4E6 0%, #6BAEE8 50%, #4A8FD8 100%)",
          padding: isFrame ? "56px 52px" : "40px 52px",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Subtle decorative background glow */}
        <div
          style={{
            position: "absolute",
            top: "-110px",
            right: "-90px",
            width: "420px",
            height: "420px",
            borderRadius: "999px",
            backgroundColor: "rgba(255, 255, 255, 0.16)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "-120px",
            left: "220px",
            width: "340px",
            height: "340px",
            borderRadius: "999px",
            backgroundColor: "rgba(239, 71, 67, 0.14)",
            display: "flex",
          }}
        />

        {/* Main 2-Column Container (strictly fits within 1096px inner width) */}
        <div
          style={{
            display: "flex",
            width: "100%",
            height: "100%",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "32px",
          }}
        >
          {/* LEFT COLUMN: 610px */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              width: "610px",
              height: "100%",
              paddingTop: "8px",
              paddingBottom: "8px",
            }}
          >
            {/* Top Status Pill */}
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  backgroundColor: "#0F172A",
                  color: "#FFFFFF",
                  borderRadius: "999px",
                  padding: "8px 16px",
                  fontSize: "15px",
                  fontWeight: 800,
                }}
              >
                <div
                  style={{
                    width: "10px",
                    height: "10px",
                    borderRadius: "999px",
                    backgroundColor: "#EF4743",
                    display: "flex",
                  }}
                />
                <span>REC • 2026 YEAR IN REVIEW</span>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  backgroundColor: "rgba(255, 255, 255, 0.94)",
                  color: "#0F172A",
                  border: "2px solid #0F172A",
                  borderRadius: "999px",
                  padding: "6px 14px",
                  fontSize: "14px",
                  fontWeight: 800,
                }}
              >
                Read-Only • Free
              </div>
            </div>

            {/* Center Brand Typography */}
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: "14px" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    fontSize: "82px",
                    fontWeight: 900,
                    color: "#EF4743",
                    letterSpacing: "-3px",
                    lineHeight: 1,
                    textShadow:
                      "-3px -3px 0 #FFFFFF, 3px -3px 0 #FFFFFF, -3px 3px 0 #FFFFFF, 3px 3px 0 #FFFFFF, 5px 5px 0 #0F172A",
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
                        top: "4px",
                        width: "16px",
                        height: "16px",
                        borderRadius: "999px",
                        backgroundColor: "#EF4743",
                        border: "2.5px solid #FFFFFF",
                        display: "flex",
                      }}
                    />
                    <span>{"\u0131"}</span>
                  </div>
                  <span>dh</span>
                </div>

                <span
                  style={{
                    fontSize: "62px",
                    fontWeight: 900,
                    color: "#FFFFFF",
                    letterSpacing: "-2px",
                    lineHeight: 1,
                    textShadow: "4px 4px 0 #0F172A",
                  }}
                >
                  Wrapped
                </span>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <span
                  style={{
                    backgroundColor: "#FFFDF7",
                    color: "#0F172A",
                    border: "3px solid #0F172A",
                    borderRadius: "14px",
                    padding: "4px 14px",
                    fontSize: "30px",
                    fontWeight: 900,
                    boxShadow: "4px 4px 0 #0F172A",
                  }}
                >
                  2026
                </span>
                <span style={{ fontSize: "24px", fontWeight: 800, color: "#0F172A" }}>
                  Type any wallet or ENS
                </span>
              </div>

              <p
                style={{
                  fontSize: "22px",
                  fontWeight: 600,
                  color: "#0F172A",
                  lineHeight: 1.38,
                  margin: 0,
                  maxWidth: "580px",
                }}
              >
                Unwrap your 2026 bounties, winning proofs, ETH earned &amp; shareable story card across Ethereum, Arbitrum &amp; Base.
              </p>
            </div>

            {/* Bottom Bounty Badge */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                backgroundColor: "#FFFDF7",
                border: "3px solid #0F172A",
                borderRadius: "16px",
                padding: "12px 16px",
                boxShadow: "5px 5px 0 #0F172A",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ fontSize: "14px", fontWeight: 900, color: "#EF4743" }}>
                  BOUNTY #1592
                </span>
                <span style={{ fontSize: "15px", fontWeight: 800, color: "#0F172A" }}>
                  Build poidh Wrapped 2026
                </span>
              </div>
              <span style={{ fontSize: "13px", fontWeight: 800, color: "#475569" }}>
                poidh.xyz/base/bounty/1592
              </span>
            </div>
          </div>

          {/* RIGHT COLUMN: 440px */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              width: "440px",
              height: isFrame ? "650px" : "535px",
              backgroundColor: "#FFFDF7",
              border: "4px solid #0F172A",
              borderRadius: "28px",
              padding: "22px",
              boxShadow: "10px 10px 0 #0F172A",
            }}
          >
            {/* Card Header + Story Bars */}
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div style={{ display: "flex", gap: "6px", width: "100%" }}>
                <div style={{ flex: 1, height: "5px", borderRadius: "99px", backgroundColor: "#0F172A", display: "flex" }} />
                <div style={{ flex: 1, height: "5px", borderRadius: "99px", backgroundColor: "#0F172A", display: "flex" }} />
                <div style={{ flex: 1, height: "5px", borderRadius: "99px", backgroundColor: "#EF4743", display: "flex" }} />
                <div style={{ flex: 1, height: "5px", borderRadius: "99px", backgroundColor: "#CBD5E1", display: "flex" }} />
                <div style={{ flex: 1, height: "5px", borderRadius: "99px", backgroundColor: "#CBD5E1", display: "flex" }} />
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div
                    style={{
                      width: "42px",
                      height: "42px",
                      borderRadius: "12px",
                      backgroundColor: "#6BAEE8",
                      border: "2.5px solid #0F172A",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "20px",
                      fontWeight: 900,
                      color: "#FFFFFF",
                    }}
                  >
                    Ξ
                  </div>
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <span style={{ fontSize: "18px", fontWeight: 900, color: "#0F172A" }}>
                      yourname.eth
                    </span>
                    <span style={{ fontSize: "12px", fontWeight: 700, color: "#64748B" }}>
                      Base • Arbitrum • Mainnet
                    </span>
                  </div>
                </div>

                <span
                  style={{
                    backgroundColor: "#EF4743",
                    color: "#FFFFFF",
                    fontSize: "11px",
                    fontWeight: 900,
                    padding: "5px 10px",
                    borderRadius: "999px",
                    border: "2px solid #0F172A",
                  }}
                >
                  PROOF SNIPER
                </span>
              </div>
            </div>

            {/* 2x2 Mini Stat Boxes */}
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <div style={{ display: "flex", gap: "10px" }}>
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    backgroundColor: "#FFFFFF",
                    border: "2.5px solid #0F172A",
                    borderRadius: "16px",
                    padding: "12px 14px",
                  }}
                >
                  <span style={{ fontSize: "11px", fontWeight: 800, color: "#64748B" }}>
                    BOUNTIES FUNDED
                  </span>
                  <span style={{ fontSize: "28px", fontWeight: 900, color: "#0F172A", marginTop: "2px" }}>
                    14
                  </span>
                </div>
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    backgroundColor: "#FFFFFF",
                    border: "2.5px solid #0F172A",
                    borderRadius: "16px",
                    padding: "12px 14px",
                  }}
                >
                  <span style={{ fontSize: "11px", fontWeight: 800, color: "#64748B" }}>
                    CLAIMS WON
                  </span>
                  <span style={{ fontSize: "28px", fontWeight: 900, color: "#EF4743", marginTop: "2px" }}>
                    09
                  </span>
                </div>
              </div>

              <div style={{ display: "flex", gap: "10px" }}>
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    backgroundColor: "#ECFDF5",
                    border: "2.5px solid #0F172A",
                    borderRadius: "16px",
                    padding: "12px 14px",
                  }}
                >
                  <span style={{ fontSize: "11px", fontWeight: 800, color: "#065F46" }}>
                    ETH EARNED
                  </span>
                  <span style={{ fontSize: "24px", fontWeight: 900, color: "#047857", marginTop: "2px" }}>
                    +1.42 Ξ
                  </span>
                </div>
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    backgroundColor: "#EFF6FF",
                    border: "2.5px solid #0F172A",
                    borderRadius: "16px",
                    padding: "12px 14px",
                  }}
                >
                  <span style={{ fontSize: "11px", fontWeight: 800, color: "#1E40AF" }}>
                    WIN STREAK
                  </span>
                  <span style={{ fontSize: "24px", fontWeight: 900, color: "#0F172A", marginTop: "2px" }}>
                    5W
                  </span>
                </div>
              </div>
            </div>

            {/* Mini Equalizer Activity Chart */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                backgroundColor: "#FFFFFF",
                border: "2.5px solid #0F172A",
                borderRadius: "16px",
                padding: "12px 14px",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "11px", fontWeight: 900, color: "#64748B" }}>
                  2026 ACTIVITY PULSE
                </span>
                <span style={{ fontSize: "11px", fontWeight: 900, color: "#EF4743" }}>
                  PEAK: SEP
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-end",
                  gap: "6px",
                  height: isFrame ? "76px" : "50px",
                  width: "100%",
                }}
              >
                {miniBars.map((h, i) => (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      height: `${Math.round((h / 100) * (isFrame ? 70 : 46))}px`,
                      borderRadius: "6px",
                      backgroundColor: i === 8 ? "#EF4743" : "#6BAEE8",
                      border: "1.5px solid #0F172A",
                      display: "flex",
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Card CTA Footer */}
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                backgroundColor: "#EF4743",
                color: "#FFFFFF",
                border: "2.5px solid #0F172A",
                borderRadius: "14px",
                padding: "11px 16px",
                fontSize: "16px",
                fontWeight: 900,
                boxShadow: "3px 3px 0 #0F172A",
              }}
            >
              Tap to Unwrap Your 2026 →
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width,
      height,
    }
  );
}
