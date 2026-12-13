import { createPublicClient, formatEther, getAddress, http, isAddress } from "viem";
import { mainnet } from "viem/chains";
import { normalize } from "viem/ens";

export const BOUNTY_TARGET_URL = "https://poidh.xyz/base/bounty/1592";
export const ALLOWED_CHAINS = ["ethereum", "arbitrum", "base"] as const;
export type SupportedChain = (typeof ALLOWED_CHAINS)[number];

// Rentang waktu tahun 2026 UTC (dalam detik Unix)
export const START_2026_SEC = 1767225600; // 2026-01-01T00:00:00Z
export const END_2026_SEC = 1798761599; // 2026-12-31T23:59:59Z

const publicMainnetClient = createPublicClient({
  chain: mainnet,
  transport: http("https://ethereum-rpc.publicnode.com"),
});

export interface WrappedBountyItem {
  bountyId: number;
  chain: SupportedChain;
  title: string;
  url: string;
  status: string;
  statusLabel: string;
  isCanceled: boolean;
  isMultiplayer: boolean;
  createdAt: number;
  amountEth: number;
  contributionEth: number;
  priceUsd: number;
  createdByUser: boolean;
  fundedByUser: boolean;
}

export interface WrappedClaimItem {
  claimId: number;
  bountyId: number;
  chain: SupportedChain;
  title: string;
  description: string;
  bountyTitle: string;
  bountyUrl: string;
  proofUri: string | null;
  resolvedMediaUrl: string | null;
  createdAt: number;
  isAccepted: boolean;
  claimStatus: string;
  rewardGrossEth: number;
  rewardNetEth: number;
  rewardUsd: number;
}

export interface MonthlyBucket {
  month: number; // 0..11
  label: string;
  bounties: number;
  claims: number;
  wins: number;
  totalActions: number;
}

export interface ChainBreakdownItem {
  chain: SupportedChain;
  label: string;
  bountiesCreated: number;
  bountiesFunded: number;
  claimsSubmitted: number;
  claimsWon: number;
  ethContributed: number;
  ethEarnedNet: number;
}

export interface WrappedData {
  query: string;
  address: string;
  ensName: string | null;
  displayName: string;
  farcasterHandle: string | null;
  twitterHandle: string | null;
  pfpUrl: string | null;
  profileUrl: string;
  poidhScore: number;
  isEmpty2026: boolean;
  stats: {
    bountiesCreated: number;
    bountiesFunded: number;
    bountiesBoostedOnly: number;
    claimsSubmitted: number;
    claimsWon: number;
    winRatePct: number;
    totalEthContributed: number;
    totalEthEarnedGross: number;
    totalEthEarnedNet: number;
    longestWinningStreak: number;
    favoriteBountyType: "Solo Bounties" | "Open Bounties" | "Balanced" | "None Yet";
    favoriteChain: SupportedChain | null;
  };
  busiestMonth: MonthlyBucket | null;
  monthlyActivity: MonthlyBucket[];
  chainBreakdown: ChainBreakdownItem[];
  bestProof: WrappedClaimItem | null;
  persona: {
    title: string;
    badge: string;
    tagline: string;
  };
  bounties2026: WrappedBountyItem[];
  claims2026: WrappedClaimItem[];
  generatedAt: string;
}

interface RawAccountBounty {
  bountyId?: number | string;
  chain?: string;
  currency?: string;
  title?: string;
  url?: string;
  status?: string;
  statusLabel?: string;
  isCanceled?: boolean;
  isMultiplayer?: boolean;
  createdAt?: number | string;
  amount?: string | number;
  priceUsd?: number | string;
  relationship?: {
    createdByProfile?: boolean;
    fundedByProfile?: boolean;
    contributionAmount?: string | number;
  };
}

interface RawAccountClaim {
  claimId?: number | string;
  chain?: string;
  title?: string;
  description?: string;
  proofUri?: string | null;
  createdAt?: number | string;
  isAccepted?: boolean;
  claimStatus?: string;
  bounty?: {
    bountyId?: number | string;
    chain?: string;
    title?: string;
    url?: string;
  };
}

interface RawBountyDetail {
  title?: string;
  amount?: string | number;
  priceUsd?: number | string;
  isCanceled?: boolean;
}

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const CHAIN_LABELS: Record<SupportedChain, string> = {
  base: "Base",
  arbitrum: "Arbitrum",
  ethereum: "Ethereum",
};

export function isSupportedChain(chain: unknown): chain is SupportedChain {
  return typeof chain === "string" && (ALLOWED_CHAINS as readonly string[]).includes(chain);
}

export function isIn2026(unixSec: unknown): boolean {
  const n = Number(unixSec);
  return Number.isFinite(n) && n >= START_2026_SEC && n <= END_2026_SEC;
}

export function shortAddr(addr: string): string {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

export function weiToEthNumber(weiStr: unknown): number {
  try {
    if (!weiStr) return 0;
    const val = BigInt(String(weiStr));
    return Number(formatEther(val));
  } catch {
    return 0;
  }
}

export function normalizeIpfsUrl(uri?: string | null): string | null {
  if (!uri || typeof uri !== "string") return null;
  const trimmed = uri.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("ipfs://")) {
    const hash = trimmed.replace("ipfs://", "").replace(/^ipfs\//, "");
    return `https://ipfs.io/ipfs/${hash}`;
  }
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return trimmed;
  }
  return null;
}

async function resolveProofMedia(rawUri?: string | null): Promise<string | null> {
  const url = normalizeIpfsUrl(rawUri);
  if (!url) return null;

  // Jika sudah jelas ekstensi gambar, langsung pakai
  if (/\.(png|jpe?g|gif|webp|avif|svg)(\?.*)?$/i.test(url)) {
    return url;
  }

  // Cek Content-Type cepat (atau metadata JSON) dengan timeout pendek
  try {
    const res = await fetch(url, {
      method: "GET",
      signal: AbortSignal.timeout(2500),
      headers: { Accept: "application/json, image/*" },
    });
    if (!res.ok) return url;
    const ct = res.headers.get("content-type") || "";
    if (ct.startsWith("image/")) {
      return url;
    }
    if (ct.includes("application/json") || ct.includes("text/plain")) {
      const json = await res.json().catch(() => null);
      if (json && typeof json === "object") {
        const candidate = json.image || json.image_url || json.animation_url;
        if (typeof candidate === "string") {
          return normalizeIpfsUrl(candidate) || url;
        }
      }
    }
    return url;
  } catch {
    return url;
  }
}

export async function resolveWalletInput(rawInput: string): Promise<{
  address: string;
  ensName: string | null;
}> {
  const cleaned = rawInput.trim();
  if (!cleaned) {
    throw new Error("Please enter a wallet address or ENS name.");
  }

  if (isAddress(cleaned)) {
    const checksummed = getAddress(cleaned);
    let ensName: string | null = null;
    try {
      ensName = await publicMainnetClient.getEnsName({ address: checksummed });
    } catch {
      ensName = null;
    }
    return { address: checksummed.toLowerCase(), ensName };
  }

  // Coba resolve sebagai ENS name (mis. vitalik.eth)
  if (cleaned.includes(".")) {
    try {
      const normalizedName = normalize(cleaned);
      const resolved = await publicMainnetClient.getEnsAddress({ name: normalizedName });
      if (!resolved) {
        throw new Error(`Could not resolve ENS name "${cleaned}".`);
      }
      return { address: resolved.toLowerCase(), ensName: cleaned.toLowerCase() };
    } catch (err: unknown) {
      if (err instanceof Error && err.message.startsWith("Could not resolve")) {
        throw err;
      }
      throw new Error(`Invalid wallet address or ENS name: "${cleaned}".`);
    }
  }

  throw new Error("Invalid format. Enter a 0x wallet address or an ENS name (e.g. name.eth).");
}

function computePersona(stats: WrappedData["stats"], isEmpty: boolean): WrappedData["persona"] {
  if (isEmpty) {
    return {
      title: "The Ghost Observer",
      badge: "0 PICS IN 2026",
      tagline: "Zero bounties, zero claims in 2026 — infinite room to make your first proof.",
    };
  }
  if (stats.claimsWon >= 5 && stats.winRatePct >= 40) {
    return {
      title: "The Proof Sniper",
      badge: "ELITE WINNER",
      tagline: "When you submit a pic, bounties close. Surgical execution all year.",
    };
  }
  if (stats.bountiesCreated >= 3 && stats.totalEthContributed > stats.totalEthEarnedNet) {
    return {
      title: "The Bounty Patron",
      badge: "ECOSYSTEM FUNDER",
      tagline: "Putting real ETH onchain to make the internet actually do things.",
    };
  }
  if (stats.bountiesBoostedOnly >= 2) {
    return {
      title: "The Open Booster",
      badge: "CROWD CATALYST",
      tagline: "Spotting good ideas and stacking ETH onto open multiplayer bounties.",
    };
  }
  if (stats.claimsSubmitted >= 5) {
    return {
      title: "The Proof Grinder",
      badge: "ALWAYS SHIPPING",
      tagline: "Camera ready, receipts onchain — you never missed a bounty shot in 2026.",
    };
  }
  if (stats.claimsWon >= 1) {
    return {
      title: "The Verified Winner",
      badge: "PICS DELIVERED",
      tagline: "Showed up, proved it onchain, and walked away with the ETH.",
    };
  }
  return {
    title: "The Onchain Explorer",
    badge: "POIDH PARTICIPANT",
    tagline: "Stepped into the poidh arena in 2026 and left an onchain mark.",
  };
}

export async function fetchWrapped2026(rawInput: string): Promise<WrappedData> {
  const { address, ensName } = await resolveWalletInput(rawInput);

  const accountUrl = `https://poidh.xyz/account/${address}/data`;
  const accRes = await fetch(accountUrl, {
    next: { revalidate: 300 },
    headers: { "User-Agent": "poidh-wrapped-2026/1.0" },
  });

  // Jika wallet belum pernah berinteraksi di poidh (404), tangani secara graceful
  const accData = accRes.ok ? await accRes.json().catch(() => null) : null;

  const profile = accData?.profile || {};
  const farcasterHandle: string | null = profile.farcasterHandle || null;
  const twitterHandle: string | null = profile.twitterHandle || null;
  const profileName: string | null = profile.name || null;
  const pfpUrl: string | null = profile.pfpUrl || null;
  const displayName =
    ensName ||
    profileName ||
    (farcasterHandle ? `@${farcasterHandle}` : null) ||
    (twitterHandle ? `@${twitterHandle}` : null) ||
    shortAddr(address);

  const rawBounties: RawAccountBounty[] = Array.isArray(accData?.bounties) ? accData.bounties : [];
  const rawClaims: RawAccountClaim[] = Array.isArray(accData?.claims) ? accData.claims : [];

  // 1. Filter Bounties 2026 (hanya ethereum, arbitrum, base & currency eth)
  const bounties2026: WrappedBountyItem[] = rawBounties
    .filter((b) => isSupportedChain(b?.chain) && b?.currency === "eth" && isIn2026(b?.createdAt))
    .map((b) => {
      const createdByUser = Boolean(b?.relationship?.createdByProfile);
      const fundedByUser = Boolean(b?.relationship?.fundedByProfile);
      const contributionEth = weiToEthNumber(b?.relationship?.contributionAmount);
      const amountEth = weiToEthNumber(b?.amount);
      return {
        bountyId: Number(b.bountyId),
        chain: b.chain as SupportedChain,
        title: String(b.title || `Bounty #${b.bountyId}`),
        url: String(b.url || `https://poidh.xyz/${b.chain}/bounty/${b.bountyId}`),
        status: String(b.status || "unknown"),
        statusLabel: String(b.statusLabel || b.status || "unknown"),
        isCanceled: Boolean(b.isCanceled),
        isMultiplayer: Boolean(b.isMultiplayer),
        createdAt: Number(b.createdAt),
        amountEth,
        contributionEth,
        priceUsd: Number(b.priceUsd || 0),
        createdByUser,
        fundedByUser,
      };
    })
    .sort((a, b) => b.createdAt - a.createdAt);

  // 2. Filter Claims 2026 (hanya ethereum, arbitrum, base)
  const filteredRawClaims = rawClaims.filter(
    (c) => isSupportedChain(c?.chain) && isIn2026(c?.createdAt)
  );

  // 3. Tarik detail bounty untuk setiap won claim (dan maksimal 6 claim tambahan untuk media preview)
  const bountyDetailsMap = new Map<string, RawBountyDetail>();
  const keysToFetch = new Set<string>();

  for (const c of filteredRawClaims) {
    const bChain = c?.bounty?.chain || c?.chain;
    const bId = c?.bounty?.bountyId;
    if (isSupportedChain(bChain) && bId) {
      const isWin = Boolean(c.isAccepted || c.claimStatus === "accepted");
      if (isWin || keysToFetch.size < 8) {
        keysToFetch.add(`${bChain}:${bId}`);
      }
    }
  }

  const keyList = Array.from(keysToFetch);
  const BATCH_SIZE = 6;
  for (let i = 0; i < keyList.length; i += BATCH_SIZE) {
    const batch = keyList.slice(i, i + BATCH_SIZE);
    await Promise.all(
      batch.map(async (key) => {
        const [chain, id] = key.split(":");
        try {
          const res = await fetch(`https://poidh.xyz/${chain}/bounty/${id}/data`, {
            next: { revalidate: 300 },
            headers: { "User-Agent": "poidh-wrapped-2026/1.0" },
          });
          if (res.ok) {
            const detail = await res.json();
            bountyDetailsMap.set(key, detail);
          }
        } catch {
          // Abaikan jika 1 bounty gagal di-fetch
        }
      })
    );
  }

  // Susun claims2026 beserta nilai reward ETH akurat
  const claims2026: WrappedClaimItem[] = await Promise.all(
    filteredRawClaims.map(async (c) => {
      const chain = c.chain as SupportedChain;
      const bountyId = Number(c?.bounty?.bountyId || 0);
      const bKey = `${chain}:${bountyId}`;
      const bountyDetail = bountyDetailsMap.get(bKey);
      const isAccepted = Boolean(c.isAccepted || c.claimStatus === "accepted");

      let rewardGrossWei = BigInt(0);
      let rewardUsd = 0;
      if (isAccepted && bountyDetail?.amount && !bountyDetail?.isCanceled) {
        try {
          rewardGrossWei = BigInt(String(bountyDetail.amount));
          rewardUsd = Number(bountyDetail.priceUsd || 0);
        } catch {
          rewardGrossWei = BigInt(0);
        }
      }

      // Fee protokol poidh 2.5% (97.5% masuk ke pemenang)
      const rewardNetWei = (rewardGrossWei * BigInt(975)) / BigInt(1000);
      const proofUri: string | null = c.proofUri || null;

      return {
        claimId: Number(c.claimId),
        bountyId,
        chain,
        title: String(c.title || `Claim #${c.claimId}`),
        description: String(c.description || ""),
        bountyTitle: String(c?.bounty?.title || bountyDetail?.title || `Bounty #${bountyId}`),
        bountyUrl: String(c?.bounty?.url || `https://poidh.xyz/${chain}/bounty/${bountyId}`),
        proofUri,
        resolvedMediaUrl: normalizeIpfsUrl(proofUri),
        createdAt: Number(c.createdAt),
        isAccepted,
        claimStatus: String(c.claimStatus || (isAccepted ? "accepted" : "submitted")),
        rewardGrossEth: Number(formatEther(rewardGrossWei)),
        rewardNetEth: Number(formatEther(rewardNetWei)),
        rewardUsd,
      };
    })
  );

  claims2026.sort((a, b) => b.createdAt - a.createdAt);

  // 4. Hitung statistik agregat 2026
  const bountiesCreated = bounties2026.filter((b) => b.createdByUser).length;
  const bountiesFunded = bounties2026.filter((b) => b.fundedByUser).length;
  const bountiesBoostedOnly = bounties2026.filter((b) => b.fundedByUser && !b.createdByUser).length;
  const totalEthContributed = bounties2026.reduce((sum, b) => sum + b.contributionEth, 0);

  const claimsSubmitted = claims2026.length;
  const wonClaims = claims2026.filter((c) => c.isAccepted);
  const claimsWon = wonClaims.length;
  const winRatePct = claimsSubmitted > 0 ? Math.round((claimsWon / claimsSubmitted) * 100) : 0;

  const totalEthEarnedGross = wonClaims.reduce((sum, c) => sum + c.rewardGrossEth, 0);
  const totalEthEarnedNet = wonClaims.reduce((sum, c) => sum + c.rewardNetEth, 0);

  // Longest winning streak (berdasarkan urutan kronologis 2026)
  let currentStreak = 0;
  let longestWinningStreak = 0;
  const chronoClaims = [...claims2026].sort((a, b) => a.createdAt - b.createdAt);
  for (const c of chronoClaims) {
    if (c.isAccepted) {
      currentStreak += 1;
      if (currentStreak > longestWinningStreak) longestWinningStreak = currentStreak;
    } else {
      currentStreak = 0;
    }
  }

  // Favorite bounty type (dari bounties yang diikuti/dibuat)
  const soloCount = bounties2026.filter((b) => !b.isMultiplayer).length;
  const openCount = bounties2026.filter((b) => b.isMultiplayer).length;
  let favoriteBountyType: WrappedData["stats"]["favoriteBountyType"] = "None Yet";
  if (soloCount + openCount > 0) {
    if (openCount > soloCount) favoriteBountyType = "Open Bounties";
    else if (soloCount > openCount) favoriteBountyType = "Solo Bounties";
    else favoriteBountyType = "Balanced";
  }

  // 5. Monthly activity Jan..Dec 2026
  const monthlyActivity: MonthlyBucket[] = MONTH_LABELS.map((label, month) => ({
    month,
    label,
    bounties: 0,
    claims: 0,
    wins: 0,
    totalActions: 0,
  }));

  for (const b of bounties2026) {
    const m = new Date(b.createdAt * 1000).getUTCMonth();
    if (monthlyActivity[m]) {
      monthlyActivity[m].bounties += 1;
      monthlyActivity[m].totalActions += 1;
    }
  }
  for (const c of claims2026) {
    const m = new Date(c.createdAt * 1000).getUTCMonth();
    if (monthlyActivity[m]) {
      monthlyActivity[m].claims += 1;
      if (c.isAccepted) monthlyActivity[m].wins += 1;
      monthlyActivity[m].totalActions += 1;
    }
  }

  const busiestMonth =
    monthlyActivity.some((m) => m.totalActions > 0)
      ? [...monthlyActivity].sort((a, b) => b.totalActions - a.totalActions || b.wins - a.wins)[0]
      : null;

  // 6. Chain breakdown (base, arbitrum, ethereum)
  const chainBreakdown: ChainBreakdownItem[] = ALLOWED_CHAINS.map((chain) => {
    const cb = bounties2026.filter((b) => b.chain === chain);
    const cc = claims2026.filter((c) => c.chain === chain);
    return {
      chain,
      label: CHAIN_LABELS[chain],
      bountiesCreated: cb.filter((b) => b.createdByUser).length,
      bountiesFunded: cb.filter((b) => b.fundedByUser).length,
      claimsSubmitted: cc.length,
      claimsWon: cc.filter((c) => c.isAccepted).length,
      ethContributed: cb.reduce((s, b) => s + b.contributionEth, 0),
      ethEarnedNet: cc.filter((c) => c.isAccepted).reduce((s, c) => s + c.rewardNetEth, 0),
    };
  });

  const sortedChains = [...chainBreakdown].sort(
    (a, b) =>
      b.bountiesFunded + b.claimsSubmitted - (a.bountiesFunded + a.claimsSubmitted)
  );
  const favoriteChain =
    sortedChains[0] && sortedChains[0].bountiesFunded + sortedChains[0].claimsSubmitted > 0
      ? sortedChains[0].chain
      : null;

  // 7. Best Proof Highlight ("Pic of the Year")
  const proofCandidate =
    [...wonClaims].sort((a, b) => b.rewardNetEth - a.rewardNetEth)[0] ||
    claims2026.find((c) => Boolean(c.proofUri)) ||
    null;

  let bestProof: WrappedClaimItem | null = null;
  if (proofCandidate) {
    const resolved = await resolveProofMedia(proofCandidate.proofUri);
    bestProof = { ...proofCandidate, resolvedMediaUrl: resolved };
  }

  const isEmpty2026 = bounties2026.length === 0 && claims2026.length === 0;

  const stats: WrappedData["stats"] = {
    bountiesCreated,
    bountiesFunded,
    bountiesBoostedOnly,
    claimsSubmitted,
    claimsWon,
    winRatePct,
    totalEthContributed,
    totalEthEarnedGross,
    totalEthEarnedNet,
    longestWinningStreak,
    favoriteBountyType,
    favoriteChain,
  };

  return {
    query: rawInput.trim(),
    address,
    ensName,
    displayName,
    farcasterHandle,
    twitterHandle,
    pfpUrl,
    profileUrl: `https://poidh.xyz/account/${address}`,
    poidhScore: Number(accData?.poidhScore || 0),
    isEmpty2026,
    stats,
    busiestMonth,
    monthlyActivity,
    chainBreakdown,
    bestProof,
    persona: computePersona(stats, isEmpty2026),
    bounties2026,
    claims2026,
    generatedAt: new Date().toISOString(),
  };
}
