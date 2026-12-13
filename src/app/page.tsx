"use client";

import React, { useState } from "react";
import { ExternalLink, Globe, Loader2, Search, ShieldCheck, Sparkles, Swords } from "lucide-react";
import { PoidhLogo } from "@/components/PoidhLogo";
import { WrappedExperience } from "@/components/WrappedExperience";
import { CompareView } from "@/components/CompareView";
import { Global2026Section } from "@/components/Global2026Section";
import { BOUNTY_TARGET_URL, WrappedData } from "@/lib/poidh";

const SAMPLE_WALLETS = [
  { label: "@geesmike", value: "0x4123282cf01ff00d31ce2834863dd266a2fe6806" },
  { label: "@kenny", value: "0x10fc964ef70c8467cd8c53e9ed9347422adf96a8" },
  { label: "vitalik.eth (0 activity)", value: "vitalik.eth" },
];

export default function HomePage() {
  const [tab, setTab] = useState<"wrap" | "compare" | "global">("wrap");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wrapped, setWrapped] = useState<WrappedData | null>(null);
  const [storyOpen, setStoryOpen] = useState(false);

  async function runLookup(target: string) {
    const cleaned = target.trim();
    if (!cleaned) return;
    setTab("wrap");
    setQuery(cleaned);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/wrapped?q=${encodeURIComponent(cleaned)}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load wallet.");
      setWrapped(json);
      setStoryOpen(true);
    } catch (err: unknown) {
      setWrapped(null);
      setStoryOpen(false);
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    runLookup(query);
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navbar */}
      <header className="w-full max-w-5xl mx-auto px-4 pt-5 pb-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <PoidhLogo size="sm" />
          <span className="font-black text-white text-lg sm:text-xl drop-shadow-[2px_2px_0px_#111827]">
            WRAPPED 2026
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 bg-white/95 border-2 border-slate-900 rounded-full px-3 py-1 text-xs font-extrabold">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            Read-Only • No Wallet Connect
          </span>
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

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-6 space-y-6">
        {/* Hero Search Card */}
        <section className="poidh-card p-6 sm:p-8 bg-white space-y-5">
          <div className="space-y-2 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="inline-flex items-center gap-1.5 bg-slate-900 text-white text-[11px] font-black px-3 py-1 rounded-full">
                <span className="w-2 h-2 rounded-full bg-[#EF4743] animate-pulse" />
                ETHEREUM • ARBITRUM • BASE
              </span>
              <span className="text-xs font-black text-slate-600">2026 ACTIVITY ONLY</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900">
              Your 2026 <span className="text-[#EF4743]">poidh</span> Year in Review
            </h1>
            <p className="text-sm sm:text-base font-semibold text-slate-600 max-w-2xl">
              Enter any wallet address or ENS name to launch your interactive 2026 Wrapped story — bounties, winning proofs, ETH receipts & share card.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Paste 0x wallet address or ENS (e.g. vitalik.eth)"
                className="w-full pl-11 pr-4 py-3.5 rounded-xl border-2 border-slate-900 bg-[#FFFDF7] font-mono text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-[#EF4743]"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="poidh-btn bg-[#EF4743] text-white font-black px-6 py-3.5 rounded-xl inline-flex items-center justify-center gap-2 text-sm sm:text-base disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
              {loading ? "Unwrapping..." : "Unwrap 2026"}
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-extrabold text-slate-500">Try sample:</span>
            {SAMPLE_WALLETS.map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => runLookup(s.value)}
                className="px-3 py-1 rounded-full bg-sky-50 hover:bg-sky-100 border-2 border-slate-900 font-bold transition"
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* Mode Tabs */}
          <div className="flex flex-wrap gap-2 pt-2 border-t-2 border-slate-100">
            <button
              type="button"
              onClick={() => setTab("wrap")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black border-2 border-slate-900 inline-flex items-center gap-1.5 transition ${
                tab === "wrap" ? "bg-[#6BAEE8] text-slate-900" : "bg-white hover:bg-slate-50"
              }`}
            >
              <Sparkles className="w-4 h-4" /> My 2026 Wrap
            </button>
            <button
              type="button"
              onClick={() => setTab("compare")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black border-2 border-slate-900 inline-flex items-center gap-1.5 transition ${
                tab === "compare" ? "bg-[#6BAEE8] text-slate-900" : "bg-white hover:bg-slate-50"
              }`}
            >
              <Swords className="w-4 h-4" /> Compare 2 Wallets
            </button>
            <button
              type="button"
              onClick={() => setTab("global")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black border-2 border-slate-900 inline-flex items-center gap-1.5 transition ${
                tab === "global" ? "bg-[#6BAEE8] text-slate-900" : "bg-white hover:bg-slate-50"
              }`}
            >
              <Globe className="w-4 h-4" /> poidh 2026 Global
            </button>
          </div>
        </section>

        {tab === "wrap" && (
          <>
            {error && (
              <div className="poidh-card p-5 bg-red-50 text-red-800 font-bold">{error}</div>
            )}
            {wrapped && !storyOpen && (
              <div className="poidh-card p-5 bg-[#FFFDF7] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-black text-slate-500 uppercase">Ready to replay</p>
                  <p className="text-lg font-black">
                    {wrapped.displayName} — {wrapped.persona.title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStoryOpen(true)}
                  className="poidh-btn bg-[#EF4743] text-white font-black px-5 py-2.5 rounded-xl text-sm inline-flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" /> Open Story Wrapped
                </button>
              </div>
            )}
          </>
        )}

        {tab === "compare" && <CompareView />}

        {tab === "global" && <Global2026Section />}

        {/* Methodology Box */}
        <section className="poidh-card p-5 sm:p-6 bg-[#FFFDF7] space-y-2">
          <h2 className="text-base font-black">How We Pull & Count Your 2026 Data</h2>
          <p className="text-xs sm:text-sm font-medium text-slate-700 leading-relaxed">
            100% read-only and free. ENS names resolve via public Ethereum mainnet RPC (no wallet connection or signing). Activity is fetched from{" "}
            <code className="bg-slate-200 px-1.5 py-0.5 rounded font-mono text-xs">
              poidh.xyz/account/[address]/data
            </code>{" "}
            and{" "}
            <code className="bg-slate-200 px-1.5 py-0.5 rounded font-mono text-xs">
              poidh.xyz/[chain]/bounty/[id]/data
            </code>
            , filtered strictly to 2026 UTC across Ethereum Mainnet, Arbitrum, and Base. ETH earned reflects net payout after poidh&apos;s 2.5% protocol fee, excluding canceled bounties.
          </p>
        </section>
      </main>

      <footer className="w-full max-w-5xl mx-auto px-4 py-6 flex flex-wrap items-center justify-between gap-3 text-xs font-extrabold text-slate-900">
        <span>
          Built for the{" "}
          <a
            href={BOUNTY_TARGET_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline text-white drop-shadow-[1px_1px_0px_#111827]"
          >
            Build poidh Wrapped 2026 Bounty (#1592)
          </a>
        </span>
        <span>pics or it didn&apos;t happen • open-source</span>
      </footer>

      {/* FULLSCREEN STORY PLAYER MODAL */}
      {wrapped && storyOpen && (
        <WrappedExperience data={wrapped} onClose={() => setStoryOpen(false)} />
      )}
    </div>
  );
}
