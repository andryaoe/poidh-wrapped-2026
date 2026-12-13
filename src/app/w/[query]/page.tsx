import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { BOUNTY_TARGET_URL, fetchWrapped2026 } from "@/lib/poidh";
import { PoidhLogo } from "@/components/PoidhLogo";
import { WalletPermalinkClient } from "@/components/WalletPermalinkClient";

type Props = {
  params: Promise<{ query: string }>;
};

function getBaseUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "https://poidh-wrapped-2026.vercel.app";
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { query } = await params;
  const decoded = decodeURIComponent(query);
  const siteUrl = getBaseUrl();

  let label = decoded;
  try {
    const wrapped = await fetchWrapped2026(decoded);
    label = wrapped.displayName;
  } catch {
    label = decoded;
  }

  const cardOgUrl = `/api/card?q=${encodeURIComponent(decoded)}`;
  const cardFrameUrl = `${siteUrl}/api/card?q=${encodeURIComponent(decoded)}&aspect=frame`;
  const pageUrl = `${siteUrl}/w/${encodeURIComponent(decoded)}`;

  const walletEmbed = JSON.stringify({
    version: "1",
    imageUrl: cardFrameUrl,
    button: {
      title: `View ${label}'s 2026 Wrap`,
      action: {
        type: "launch_frame",
        name: "poidh Wrapped 2026",
        url: pageUrl,
        splashImageUrl: `${siteUrl}/api/icon`,
        splashBackgroundColor: "#6BAEE8",
      },
    },
  });

  return {
    title: `${label} — poidh Wrapped 2026`,
    description: `2026 poidh year in review for ${label} across Ethereum, Arbitrum, and Base.`,
    openGraph: {
      title: `${label} — poidh Wrapped 2026`,
      description: `Check out ${label}'s 2026 bounties, claims won & ETH receipts on poidh.`,
      images: [{ url: cardOgUrl, width: 1200, height: 675 }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${label} — poidh Wrapped 2026`,
      images: [cardOgUrl],
    },
    other: {
      "fc:miniapp": walletEmbed,
      "fc:frame": walletEmbed,
    },
  };
}

export default async function WalletWrappedPage({ params }: Props) {
  const { query } = await params;
  const decoded = decodeURIComponent(query);

  let data = null;
  let errorMsg: string | null = null;
  try {
    data = await fetchWrapped2026(decoded);
  } catch (err: unknown) {
    errorMsg = err instanceof Error ? err.message : "Failed to load wallet.";
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="w-full max-w-5xl mx-auto px-4 pt-5 pb-2 flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5">
          <PoidhLogo size="sm" />
          <span className="font-black text-white text-lg sm:text-xl drop-shadow-[2px_2px_0px_#111827]">
            WRAPPED 2026
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="poidh-btn bg-white rounded-full px-3.5 py-1 text-xs font-black"
          >
            Lookup Another Wallet
          </Link>
          <a
            href={BOUNTY_TARGET_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="poidh-btn inline-flex items-center gap-1.5 bg-[#EF4743] text-white rounded-full px-3.5 py-1 text-xs font-black"
          >
            Bounty #1592 <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-6">
        {errorMsg || !data ? (
          <div className="poidh-card p-6 bg-white space-y-3">
            <h1 className="text-2xl font-black text-[#EF4743]">Could Not Load Wrapped</h1>
            <p className="font-semibold text-slate-700">{errorMsg || "Invalid wallet or ENS."}</p>
            <Link
              href="/"
              className="poidh-btn inline-block bg-[#6BAEE8] font-black px-4 py-2 rounded-xl text-sm"
            >
              ← Back to Home
            </Link>
          </div>
        ) : (
          <WalletPermalinkClient data={data} />
        )}
      </main>
    </div>
  );
}
