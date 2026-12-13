"use client";

import React, { useEffect, useState } from "react";
import { ExternalLink, Globe, Loader2 } from "lucide-react";
import type { Global2026Data } from "@/lib/global";

function fmtEth(n: number): string {
  if (!n) return "0 ETH";
  if (n < 0.0001) return `${n.toFixed(6)} ETH`;
  return `${Number(n.toFixed(4))} ETH`;
}

export function Global2026Section() {
  const [data, setData] = useState<Global2026Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/global")
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Failed to load global stats");
        return j as Global2026Data;
      })
      .then((j) => {
        if (active) setData(j);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="poidh-card p-8 bg-white flex items-center justify-center gap-3 font-extrabold">
        <Loader2 className="w-5 h-5 animate-spin text-[#EF4743]" />
        Scanning live 2026 poidh bounties across Mainnet, Arbitrum & Base...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="poidh-card p-6 bg-white text-red-600 font-bold">
        {error || "Unable to load global 2026 snapshot."}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="poidh-card p-6 bg-white space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-[#EF4743]" />
            <h2 className="text-xl font-black">All of poidh — 2026 Live Bounties Pulse</h2>
          </div>
          <span className="text-xs font-bold bg-sky-100 border border-slate-900 px-3 py-1 rounded-full">
            Source: poidh.xyz/bounties/data
          </span>
        </div>

        <p className="text-xs sm:text-sm font-medium text-slate-600">
          Real-time snapshot of active 2026 bounties currently open across Ethereum Mainnet, Arbitrum, and Base.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="poidh-card-sm p-4 bg-[#FFFDF7]">
            <p className="text-[11px] font-black text-slate-500 uppercase">2026 Open Bounties</p>
            <p className="text-3xl font-black mt-1">{data.totalBounties2026}</p>
          </div>
          <div className="poidh-card-sm p-4 bg-[#FFFDF7]">
            <p className="text-[11px] font-black text-slate-500 uppercase">Total ETH Escrowed</p>
            <p className="text-2xl sm:text-3xl font-black text-emerald-700 mt-1">
              {fmtEth(data.totalEthVolumeActiveAndCompleted)}
            </p>
          </div>
          <div className="poidh-card-sm p-4 bg-[#FFFDF7]">
            <p className="text-[11px] font-black text-slate-500 uppercase">Unique Issuers</p>
            <p className="text-3xl font-black mt-1">{data.uniqueIssuers}</p>
          </div>
          <div className="poidh-card-sm p-4 bg-[#FFFDF7]">
            <p className="text-[11px] font-black text-slate-500 uppercase">Peak Month</p>
            <p className="text-2xl font-black text-[#EF4743] mt-1">
              {data.busiestMonth ? `${data.busiestMonth.label} (${data.busiestMonth.bounties})` : "—"}
            </p>
          </div>
        </div>

        {/* Chain Breakdown */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {data.chainStats.map((c) => (
            <div key={c.chain} className="p-4 rounded-xl border-2 border-slate-900 bg-slate-50">
              <p className="text-xs font-black uppercase text-slate-500">{c.label}</p>
              <p className="text-xl font-black mt-1">{c.bounties} bounties</p>
              <p className="text-xs font-bold text-slate-700">{fmtEth(c.ethVolume)} in pools</p>
            </div>
          ))}
        </div>
      </div>

      {/* Biggest Live 2026 Bounties */}
      <div className="poidh-card p-6 bg-white space-y-4">
        <h3 className="text-lg font-black">Biggest Open 2026 Bounties</h3>
        <div className="space-y-2.5">
          {data.topBounties.map((b) => (
            <a
              key={`${b.chain}-${b.id}`}
              href={b.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 p-3.5 rounded-xl border-2 border-slate-900 bg-[#FFFDF7] hover:bg-sky-50 transition"
            >
              <div className="space-y-0.5 min-w-0">
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-200 border border-slate-900">
                  {b.chain} #{b.id}
                </span>
                <p className="font-black text-sm sm:text-base truncate">{b.title}</p>
              </div>
              <div className="text-right shrink-0 flex items-center gap-2">
                <span className="font-black text-sm text-[#EF4743]">{fmtEth(b.amountEth)}</span>
                <ExternalLink className="w-4 h-4 text-slate-600" />
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
