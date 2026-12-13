import { NextResponse } from "next/server";

export async function GET() {
  const manifest = {
    accountAssociation: {
      header:
        "eyJmaWQiOjc1NTQ2NiwidHlwZSI6ImN1c3RvZHkiLCJrZXkiOiIweEUxNEIxNkEwMDRkOTg4OUQ0ODNDNkUxMzI5M2RmYzY5YTAyZjNjQ2MifQ",
      payload:
        "eyJkb21haW4iOiJwb2lkaC13cmFwcGVkLTIwMjYudmVyY2VsLmFwcCJ9",
      signature:
        "Bu2rVR66B9uzwU2WTs2DlQpOp4cOAshOQcOb+uBIYCZpLHewrMLAM0T7v9fHESKiuwgAD5tntiiqrBNCDPHUJRw=",
    },
    frame: {
      version: "1",
      name: "poidh Wrapped 2026",
      iconUrl: "https://poidh-wrapped-2026.vercel.app/api/icon",
      homeUrl: "https://poidh-wrapped-2026.vercel.app",
      imageUrl: "https://poidh-wrapped-2026.vercel.app/api/og?aspect=frame",
      buttonTitle: "Unwrap 2026",
      splashImageUrl: "https://poidh-wrapped-2026.vercel.app/api/icon",
      splashBackgroundColor: "#6BAEE8",
      subtitle: "Your 2026 poidh year in review",
      description:
        "Read-only 2026 poidh Wrapped across Ethereum, Arbitrum, and Base.",
      primaryCategory: "social",
    },
  };

  return NextResponse.json(manifest, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=300",
    },
  });
}
