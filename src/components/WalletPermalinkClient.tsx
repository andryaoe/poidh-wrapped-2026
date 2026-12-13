"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, Search } from "lucide-react";
import { WrappedData } from "@/lib/poidh";
import { WrappedExperience } from "@/components/WrappedExperience";

export function WalletPermalinkClient({ data }: { data: WrappedData }) {
  const [storyOpen, setStoryOpen] = useState(true);

  return (
    <div className="space-y-5">
      <div className="poidh-card p-6 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="inline-block text-[11px] font-black uppercase bg-sky-100 border border-slate-900 px-2.5 py-0.5 rounded-full">
            2026 WRAPPED PERMALINK
          </span>
          <h1 className="text-2xl font-black">
            {data.displayName} — {data.persona.title}
          </h1>
          <p className="text-xs font-mono text-slate-600 break-all">{data.address}</p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setStoryOpen(true)}
            className="poidh-btn bg-[#EF4743] text-white font-black px-4 py-2.5 rounded-xl text-sm inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" /> Replay Story
          </button>
          <Link
            href="/"
            className="poidh-btn bg-[#6BAEE8] text-slate-900 font-black px-4 py-2.5 rounded-xl text-sm inline-flex items-center gap-1.5"
          >
            <Search className="w-4 h-4" /> Check Your Wallet
          </Link>
        </div>
      </div>

      {storyOpen && (
        <WrappedExperience data={data} onClose={() => setStoryOpen(false)} />
      )}
    </div>
  );
}
