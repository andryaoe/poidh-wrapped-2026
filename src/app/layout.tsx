import type { Metadata } from "next";
import "./globals.css";
import { FarcasterReady } from "@/components/FarcasterReady";

function getBaseUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "https://poidh-wrapped-2026.vercel.app";
}

const siteUrl = getBaseUrl();

const miniAppEmbed = JSON.stringify({
  version: "1",
  imageUrl: `${siteUrl}/api/og?aspect=frame`,
  button: {
    title: "Unwrap 2026",
    action: {
      type: "launch_frame",
      name: "poidh Wrapped 2026",
      url: siteUrl,
      splashImageUrl: `${siteUrl}/api/icon`,
      splashBackgroundColor: "#6BAEE8",
    },
  },
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "poidh Wrapped 2026 — Your Onchain Year in Review",
  description:
    "Type any wallet address or ENS name to see your 2026 poidh bounties, winning claims, ETH contributed & earned across Ethereum, Arbitrum, and Base. Built for poidh Bounty #1592.",
  openGraph: {
    title: "poidh Wrapped 2026 — Pics or It Didn't Happen",
    description:
      "Your 2026 poidh year in review across Ethereum, Arbitrum, and Base. 100% read-only, built for poidh.xyz/base/bounty/1592.",
    url: "/",
    siteName: "poidh Wrapped 2026",
    images: [
      {
        url: "/api/og",
        width: 1200,
        height: 630,
        alt: "poidh Wrapped 2026 — Built for poidh Bounty #1592",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "poidh Wrapped 2026",
    description:
      "See your 2026 poidh bounties, claims won, and ETH receipts across Mainnet, Arbitrum & Base.",
    images: ["/api/og"],
  },
  other: {
    "fc:miniapp": miniAppEmbed,
    "fc:frame": miniAppEmbed,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased bg-[#6BAEE8] text-slate-900">
        <FarcasterReady />
        {children}
      </body>
    </html>
  );
}
