import { formatEther } from "viem";
import { END_2026_SEC, START_2026_SEC, SupportedChain } from "@/lib/poidh";

const CHAIN_ID_MAP: Record<number, SupportedChain> = {
  1: "ethereum",
  42161: "arbitrum",
  8453: "base",
};

interface RawGlobalBounty {
  id?: number | string;
  chainId?: number | string;
  title?: string;
  amount?: string | number;
  issuer?: string;
  createdAt?: number | string;
  inProgress?: boolean;
  isCanceled?: boolean;
  isMultiplayer?: boolean;
  priceUsd?: number | string;
  url?: string;
  _chain?: SupportedChain;
}

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export interface Global2026Data {
  totalBounties2026: number;
  completedBounties: number;
  activeBounties: number;
  canceledBounties: number;
  soloBounties: number;
  openMultiplayerBounties: number;
  totalEthVolumeActiveAndCompleted: number;
  uniqueIssuers: number;
  busiestMonth: {
    label: string;
    bounties: number;
    ethVolume: number;
  } | null;
  monthlyBounties: { label: string; bounties: number; ethVolume: number }[];
  chainStats: {
    chain: SupportedChain;
    label: string;
    bounties: number;
    ethVolume: number;
  }[];
  topBounties: {
    id: number;
    chain: SupportedChain;
    title: string;
    amountEth: number;
    priceUsd: number;
    url: string;
    status: string;
  }[];
  topIssuers: {
    address: string;
    bountiesCount: number;
    ethVolume: number;
    profileUrl: string;
  }[];
  pagesScanned: number;
  truncatedBySafetyLimit: boolean;
  generatedAt: string;
}

export async function fetchGlobal2026(): Promise<Global2026Data> {
  const MAX_PAGES = 25;
  const LIMIT = 100;

  let cursor: string | number | null = null;
  let pagesScanned = 0;
  let truncatedBySafetyLimit = false;
  const seenCursors = new Set<string>();
  const collected2026: RawGlobalBounty[] = [];

  while (pagesScanned < MAX_PAGES) {
    const url = new URL("https://poidh.xyz/bounties/data");
    url.searchParams.set("limit", String(LIMIT));
    if (cursor !== null) {
      url.searchParams.set("cursor", String(cursor));
    }

    const res = await fetch(url.toString(), {
      next: { revalidate: 900 },
      headers: { "User-Agent": "poidh-wrapped-2026/1.0" },
    });
    if (!res.ok) break;

    const json = await res.json().catch(() => null);
    const items: RawGlobalBounty[] = Array.isArray(json?.items) ? json.items : [];
    pagesScanned += 1;

    if (items.length === 0) break;

    let hitPre2026 = false;
    for (const item of items) {
      const createdAt = Number(item?.createdAt || 0);
      if (createdAt > 0 && createdAt < START_2026_SEC) {
        hitPre2026 = true;
        continue;
      }
      if (createdAt >= START_2026_SEC && createdAt <= END_2026_SEC) {
        const chain = CHAIN_ID_MAP[Number(item?.chainId)];
        if (chain) {
          collected2026.push({ ...item, _chain: chain });
        }
      }
    }

    if (hitPre2026 || !json?.nextCursor) {
      break;
    }

    const nextKey = String(json.nextCursor);
    if (seenCursors.has(nextKey)) {
      break;
    }
    seenCursors.add(nextKey);
    cursor = json.nextCursor;

    if (pagesScanned >= MAX_PAGES) {
      truncatedBySafetyLimit = true;
    }
  }

  const monthlyBounties = MONTH_LABELS.map((label) => ({
    label,
    bounties: 0,
    ethVolume: 0,
  }));

  const chainMap: Record<SupportedChain, { bounties: number; ethVolume: number }> = {
    base: { bounties: 0, ethVolume: 0 },
    arbitrum: { bounties: 0, ethVolume: 0 },
    ethereum: { bounties: 0, ethVolume: 0 },
  };

  const issuerMap = new Map<string, { bountiesCount: number; ethVolume: number }>();

  let completedBounties = 0;
  let activeBounties = 0;
  let canceledBounties = 0;
  let soloBounties = 0;
  let openMultiplayerBounties = 0;
  let totalEthVolumeActiveAndCompleted = 0;

  const normalizedBounties: Global2026Data["topBounties"] = [];

  for (const b of collected2026) {
    const chain = b._chain as SupportedChain;
    const isCanceled = Boolean(b.isCanceled);
    const inProgress = Boolean(b.inProgress);
    const isMultiplayer = Boolean(b.isMultiplayer);

    let amountEth = 0;
    try {
      amountEth = Number(formatEther(BigInt(String(b.amount || "0"))));
    } catch {
      amountEth = 0;
    }

    if (isCanceled) canceledBounties += 1;
    else if (inProgress) activeBounties += 1;
    else completedBounties += 1;

    if (isMultiplayer) openMultiplayerBounties += 1;
    else soloBounties += 1;

    if (!isCanceled) {
      totalEthVolumeActiveAndCompleted += amountEth;
    }

    const m = new Date(Number(b.createdAt) * 1000).getUTCMonth();
    if (monthlyBounties[m]) {
      monthlyBounties[m].bounties += 1;
      if (!isCanceled) monthlyBounties[m].ethVolume += amountEth;
    }

    chainMap[chain].bounties += 1;
    if (!isCanceled) chainMap[chain].ethVolume += amountEth;

    const issuer = typeof b.issuer === "string" ? b.issuer.toLowerCase() : "";
    if (issuer) {
      const prev = issuerMap.get(issuer) || { bountiesCount: 0, ethVolume: 0 };
      prev.bountiesCount += 1;
      if (!isCanceled) prev.ethVolume += amountEth;
      issuerMap.set(issuer, prev);
    }

    if (!isCanceled) {
      normalizedBounties.push({
        id: Number(b.id),
        chain,
        title: String(b.title || `Bounty #${b.id}`),
        amountEth,
        priceUsd: Number(b.priceUsd || 0),
        url: String(b.url || `https://poidh.xyz/${chain}/bounty/${b.id}`),
        status: inProgress ? "in_progress" : "completed",
      });
    }
  }

  const busiestMonth =
    collected2026.length > 0
      ? [...monthlyBounties].sort((a, b) => b.bounties - a.bounties || b.ethVolume - a.ethVolume)[0]
      : null;

  const chainStats: Global2026Data["chainStats"] = [
    { chain: "base" as const, label: "Base", ...chainMap.base },
    { chain: "arbitrum" as const, label: "Arbitrum", ...chainMap.arbitrum },
    { chain: "ethereum" as const, label: "Ethereum", ...chainMap.ethereum },
  ].sort((a, b) => b.bounties - a.bounties);

  const topBounties = normalizedBounties
    .sort((a, b) => b.amountEth - a.amountEth)
    .slice(0, 6);

  const topIssuers = Array.from(issuerMap.entries())
    .map(([address, info]) => ({
      address,
      bountiesCount: info.bountiesCount,
      ethVolume: info.ethVolume,
      profileUrl: `https://poidh.xyz/account/${address}`,
    }))
    .sort((a, b) => b.bountiesCount - a.bountiesCount || b.ethVolume - a.ethVolume)
    .slice(0, 5);

  return {
    totalBounties2026: collected2026.length,
    completedBounties,
    activeBounties,
    canceledBounties,
    soloBounties,
    openMultiplayerBounties,
    totalEthVolumeActiveAndCompleted,
    uniqueIssuers: issuerMap.size,
    busiestMonth,
    monthlyBounties,
    chainStats,
    topBounties,
    topIssuers,
    pagesScanned,
    truncatedBySafetyLimit,
    generatedAt: new Date().toISOString(),
  };
}
