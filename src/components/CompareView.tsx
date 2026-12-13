"use client";

import React, { useState } from "react";
import { ExternalLink, Loader2, Swords, Trophy } from "lucide-react";
import { shortAddr, WrappedData } from "@/lib/poidh";

function fmtEth(n: number): string {
  if (!n) return "0 ETH";
  if (n < 0.0001) return `${n.toFixed(6)} ETH`;
  return `${Number(n.toFixed(4))} ETH`;
}

export function CompareView() {
  const [walletA, setWalletA] = useState("0x4123282cf01ff00d31ce2834863dd266a2fe6806");
  const [walletB, setWalletB] = useState("0x10fc964ef70c8467cd8c53e9ed9347422adf96a8");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ left: WrappedData; right: WrappedData } | null>(null);

  async function handleCompare(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/compare?a=${encodeURIComponent(walletA.trim())}&b=${encodeURIComponent(walletB.trim())}`
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to compare wallets.");
      setResult(json);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to compare.");
    } finally {
      setLoading(false);
    }
  }

  const rows = result
    ? [
        {
          label: "Bounties Created",
          aVal: result.left.stats.bountiesCreated,
          bVal: result.right.stats.bountiesCreated,
          aText: String(result.left.stats.bountiesCreated),
          bText: String(result.right.stats.bountiesCreated),
        },
        {
          label: "Bounties Funded",
          aVal: result.left.stats.bountiesFunded,
          bVal: result.right.stats.bountiesFunded,
          aText: String(result.left.stats.bountiesFunded),
          bText: String(result.right.stats.bountiesFunded),
        },
        {
          label: "Claims Submitted",
          aVal: result.left.stats.claimsSubmitted,
          bVal: result.right.stats.claimsSubmitted,
          aText: String(result.left.stats.claimsSubmitted),
          bText: String(result.right.stats.claimsSubmitted),
        },
        {
          label: "Claims Won",
          aVal: result.left.stats.claimsWon,
          bVal: result.right.stats.claimsWon,
          aText: String(result.left.stats.claimsWon),
          bText: String(result.right.stats.claimsWon),
        },
        {
          label: "Win Rate",
          aVal: result.left.stats.winRatePct,
          bVal: result.right.stats.winRatePct,
          aText: `${result.left.stats.winRatePct}%`,
          bText: `${result.right.stats.winRatePct}%`,
        },
        {
          label: "ETH Contributed",
          aVal: result.left.stats.totalEthContributed,
          bVal: result.right.stats.totalEthContributed,
          aText: fmtEth(result.left.stats.totalEthContributed),
          bText: fmtEth(result.right.stats.totalEthContributed),
        },
        {
          label: "ETH Earned (Net)",
          aVal: result.left.stats.totalEthEarnedNet,
          bVal: result.right.stats.totalEthEarnedNet,
          aText: fmtEth(result.left.stats.totalEthEarnedNet),
          bText: fmtEth(result.right.stats.totalEthEarnedNet),
        },
        {
          label: "Best Win Streak",
          aVal: result.left.stats.longestWinningStreak,
          bVal: result.right.stats.longestWinningStreak,
          aText: `${result.left.stats.longestWinningStreak}W`,
          bText: `${result.right.stats.longestWinningStreak}W`,
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <form onSubmit={handleCompare} className="poidh-card p-5 sm:p-6 bg-white space-y-4">
        <div className="flex items-center gap-2">
          <Swords className="w-5 h-5 text-[#EF4743]" />
          <h2 className="text-xl font-black">Head-to-Head 2026 Duel</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-black uppercase text-slate-600 mb-1">
              Wallet A (0x or ENS)
            </label>
            <input
              type="text"
              value={walletA}
              onChange={(e) => setWalletA(e.target.value)}
              placeholder="0x... or alice.eth"
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-900 font-mono text-sm bg-[#FFFDF7] focus:outline-none focus:ring-2 focus:ring-[#EF4743]"
            />
          </div>
          <div>
            <label className="block text-xs font-black uppercase text-slate-600 mb-1">
              Wallet B (0x or ENS)
            </label>
            <input
              type="text"
              value={walletB}
              onChange={(e) => setWalletB(e.target.value)}
              placeholder="0x... or bob.eth"
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-900 font-mono text-sm bg-[#FFFDF7] focus:outline-none focus:ring-2 focus:ring-[#EF4743]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="poidh-btn bg-[#EF4743] text-white font-black px-5 py-2.5 rounded-xl inline-flex items-center gap-2 text-sm disabled:opacity-60"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Swords className="w-4 h-4" />}
          {loading ? "Comparing 2026 Receipts..." : "Compare Both Wallets"}
        </button>

        {error && (
          <p className="text-sm font-bold text-red-600 bg-red-50 border border-red-300 rounded-xl p-3">
            {error}
          </p>
        )}
      </form>

      {result && (
        <div className="poidh-card p-5 sm:p-6 bg-white space-y-5">
          {/* Header Identity */}
          <div className="grid grid-cols-2 gap-4 pb-4 border-b-2 border-slate-200">
            {[result.left, result.right].map((w, idx) => (
              <div key={w.address + idx} className="space-y-1">
                <span className="inline-block text-[11px] font-black bg-slate-900 text-white px-2.5 py-0.5 rounded-full">
                  {idx === 0 ? "CHALLENGER A" : "CHALLENGER B"}
                </span>
                <h3 className="text-lg sm:text-xl font-black break-all">{w.displayName}</h3>
                <p className="text-xs font-mono text-slate-500">{shortAddr(w.address)}</p>
                <p className="text-xs font-extrabold text-[#EF4743]">{w.persona.title}</p>
                <a
                  href={w.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold underline inline-flex items-center gap-1"
                >
                  Profile <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>

          {/* Comparison Rows */}
          <div className="space-y-2.5">
            {rows.map((r) => {
              const aWins = r.aVal > r.bVal;
              const bWins = r.bVal > r.aVal;
              return (
                <div
                  key={r.label}
                  className="grid grid-cols-3 items-center gap-2 p-3 rounded-xl border-2 border-slate-900 bg-[#FFFDF7] text-xs sm:text-sm"
                >
                  <div
                    className={`font-black flex items-center gap-1 ${
                      aWins ? "text-emerald-700" : "text-slate-800"
                    }`}
                  >
                    {aWins && <Trophy className="w-3.5 h-3.5 shrink-0 text-[#EF4743]" />}
                    <span>{r.aText}</span>
                  </div>
                  <div className="text-center font-extrabold text-slate-500 uppercase text-[11px]">
                    {r.label}
                  </div>
                  <div
                    className={`font-black flex items-center justify-end gap-1 ${
                      bWins ? "text-emerald-700" : "text-slate-800"
                    }`}
                  >
                    <span>{r.bText}</span>
                    {bWins && <Trophy className="w-3.5 h-3.5 shrink-0 text-[#EF4743]" />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
