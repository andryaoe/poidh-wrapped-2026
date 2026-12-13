import { ImageResponse } from "next/og";

export const runtime = "nodejs";

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "512px",
          height: "512px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#6BAEE8",
          backgroundImage: "linear-gradient(135deg, #5BA4E6 0%, #6BAEE8 60%, #4A8FD8 100%)",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            fontSize: "138px",
            fontWeight: 900,
            color: "#EF4743",
            letterSpacing: "-5px",
            lineHeight: 1,
            textShadow:
              "-4px -4px 0 #FFFFFF, 4px -4px 0 #FFFFFF, -4px 4px 0 #FFFFFF, 4px 4px 0 #FFFFFF, 8px 8px 0 #0F172A",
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
                top: "6px",
                width: "26px",
                height: "26px",
                borderRadius: "999px",
                backgroundColor: "#EF4743",
                border: "3px solid #FFFFFF",
                display: "flex",
              }}
            />
            <span>{"\u0131"}</span>
          </div>
          <span>dh</span>
        </div>
        <div
          style={{
            marginTop: "22px",
            backgroundColor: "#FFFDF7",
            color: "#0F172A",
            border: "4px solid #0F172A",
            borderRadius: "999px",
            padding: "8px 26px",
            fontSize: "34px",
            fontWeight: 900,
            boxShadow: "5px 5px 0 #0F172A",
            display: "flex",
          }}
        >
          WRAPPED 2026
        </div>
      </div>
    ),
    { width: 512, height: 512 }
  );
}
