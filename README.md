# poidh Wrapped 2026

Spotify Wrapped–style 2026 year in review for **poidh** (*"pics or it didn't happen"*).

Built for the **[Build poidh Wrapped 2026](https://poidh.xyz/base/bounty/1592)** bounty on Base.

## Features
- **100% Read-Only & Free:** No sign-up, no wallet connection, no signing, never moves funds.
- **Wallet or ENS Input:** Resolves ENS names via public Ethereum Mainnet RPC (`viem`).
- **2026 Multi-Chain Coverage:** Covers **Ethereum Mainnet**, **Arbitrum**, and **Base**, strictly filtered to 2026 UTC timestamps (`1767225600`–`1798761599`).
- **Interactive Story-Style Slides + Audio Synth:** Swipeable/step-by-step Spotify Wrapped–inspired cards with Web Audio API lookahead-scheduled synth groove and SFX.
- **Full Onchain Receipts:** Direct links to every 2026 bounty and claim on `poidh.xyz`, plus "Pic of the Year" Best Proof highlight.
- **Shareable PNG Cards & Dynamic OG:** Generates 1200×675 PNG cards (`/api/card`) sized for X and Farcaster, plus dynamic per-wallet Open Graph previews on `/w/[query]`.
- **Compare Two Wallets & Global 2026 Pulse:** Side-by-side wallet duel (`/api/compare`) and live 2026 open bounties overview (`/api/global`).
- **Graceful Empty State:** Custom Ghost Observer experience for wallets with 0 activity in 2026.

## How Data Is Pulled & Counted
1. Account activity is fetched from `https://poidh.xyz/account/[address]/data`.
2. Bounties and claims are filtered to `chain ∈ {ethereum, arbitrum, base}` and `createdAt` within 2026 UTC (`2026-01-01T00:00:00Z` to `2026-12-31T23:59:59Z`).
3. For won claims, bounty details are fetched from `https://poidh.xyz/[chain]/bounty/[id]/data` to retrieve exact ETH pool amounts, excluding canceled bounties and computing net payout (`97.5%` after poidh's `2.5%` protocol fee) alongside gross pool value.
4. Global open bounties snapshot is pulled from `https://poidh.xyz/bounties/data` with cursor pagination filtered to 2026 on Ethereum Mainnet, Arbitrum, and Base.

## Tech Stack
- Next.js 15 (App Router) + TypeScript + Tailwind CSS
- `viem` (read-only ENS resolution)
- `next/og` (`ImageResponse` for `/api/og` and `/api/card`)
- Web Audio API (built-in synth & SFX)
