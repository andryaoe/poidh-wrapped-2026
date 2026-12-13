"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  Copy,
  Download,
  ExternalLink,
  Flame,
  Receipt,
  Search,
  SkipForward,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { BOUNTY_TARGET_URL, shortAddr, WrappedData } from "@/lib/poidh";
import { PoidhLogo } from "@/components/PoidhLogo";
import { soundEngine } from "@/lib/sound";

function fmtEth(n: number): string {
  if (!n) return "0 ETH";
  if (n < 0.0001) return `${n.toFixed(6)} ETH`;
  return `${Number(n.toFixed(4))} ETH`;
}

function fmtDate(unixSec: number): string {
  return new Date(unixSec * 1000).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

const CHAIN_BADGE: Record<string, string> = {
  base: "bg-blue-100 text-blue-900 border-blue-900",
  arbitrum: "bg-sky-100 text-sky-900 border-sky-900",
  ethereum: "bg-slate-200 text-slate-900 border-slate-900",
};

export function WrappedExperience({
  data,
  onClose,
}: {
  data: WrappedData;
  onClose?: () => void;
}) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [showReceipts, setShowReceipts] = useState(false);
  const [copied, setCopied] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [pfpFailed, setPfpFailed] = useState(false);
  const [muted, setMuted] = useState(false);

  const slides = useMemo(() => {
    if (data.isEmpty2026) {
      return ["identity", "ghost", "summary"] as const;
    }
    return ["identity", "bounties", "claims", "rhythm", "proof", "summary"] as const;
  }, [data.isEmpty2026]);

  const currentSlide = slides[slideIdx] || slides[0];
  const isLastSlide = slideIdx === slides.length - 1;
  const maxMonthActions = Math.max(1, ...data.monthlyActivity.map((m) => m.totalActions));

  const sharePath = `/w/${encodeURIComponent(data.ensName || data.address)}`;
  const cardDownloadUrl = `/api/card?q=${encodeURIComponent(data.ensName || data.address)}`;

  // Reset slide & image error states whenever wallet data changes
  useEffect(() => {
    setSlideIdx(0);
    setShowReceipts(false);
    setImgFailed(false);
    setPfpFailed(false);
  }, [data.address]);

  // Start ambient synth loop when story opens & stop on unmount
  useEffect(() => {
    setMuted(soundEngine.isMuted());
    soundEngine.startAmbientLoop();
    soundEngine.playRevealChime();

    const handleFirstTouch = () => {
      soundEngine.unlock();
      soundEngine.startAmbientLoop();
    };
    window.addEventListener("pointerdown", handleFirstTouch, { passive: true });
    window.addEventListener("touchstart", handleFirstTouch, { passive: true });

    return () => {
      window.removeEventListener("pointerdown", handleFirstTouch);
      window.removeEventListener("touchstart", handleFirstTouch);
      soundEngine.stopAmbientLoop();
    };
  }, []);

  function goToSlide(nextIdx: number) {
    const clamped = Math.max(0, Math.min(slides.length - 1, nextIdx));
    if (clamped === slideIdx) return;
    soundEngine.startAmbientLoop();
    if (clamped === slides.length - 1 || slides[clamped] === "proof") {
      soundEngine.playRevealChime();
    } else {
      soundEngine.playSlideSfx();
    }
    setSlideIdx(clamped);
  }

  // Keyboard navigation (Left/Right/Esc)
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (showReceipts) {
        if (e.key === "Escape") setShowReceipts(false);
        return;
      }
      if (e.key === "ArrowRight") goToSlide(slideIdx + 1);
      if (e.key === "ArrowLeft") goToSlide(slideIdx - 1);
      if (e.key === "Escape" && onClose) onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [slides.length, showReceipts, onClose]);

  function getAbsoluteShareUrl(): string {
    if (typeof window !== "undefined") {
      return `${window.location.origin}${sharePath}`;
    }
    return sharePath;
  }

  function handleCopyLink() {
    navigator.clipboard?.writeText(getAbsoluteShareUrl());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleShareX() {
    const shareUrl = getAbsoluteShareUrl();
    const text = data.isEmpty2026
      ? `Checked my 2026 @poidhxyz Wrapped — 0 pics in 2026 (${data.persona.title}). Check yours:`
      : `My 2026 @poidhxyz Wrapped is in! ${data.stats.claimsWon} claims won, ${data.stats.bountiesFunded} bounties funded & ${fmtEth(data.stats.totalEthEarnedNet)} earned across Mainnet, Arbitrum & Base.`;
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  function handleShareFarcaster() {
    const shareUrl = getAbsoluteShareUrl();
    const text = data.isEmpty2026
      ? `Checked my 2026 poidh Wrapped — Ghost Observer (${data.displayName}). Try yours:`
      : `My 2026 poidh Wrapped: ${data.persona.title} • ${data.stats.claimsWon}/${data.stats.claimsSubmitted} claims won • ${fmtEth(data.stats.totalEthEarnedNet)} earned!`;
    window.open(
      `https://warpcast.com/~/compose?text=${encodeURIComponent(text)}&embeds[]=${encodeURIComponent(shareUrl)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  function buildSummaryNarrative(): string {
    if (data.isEmpty2026) {
      return `In 2026, ${data.displayName} watched from the sidelines with 0 bounties and 0 claims across Mainnet, Arbitrum, and Base. Next chapter: put your first proof onchain.`;
    }
    const parts: string[] = [];
    if (data.stats.bountiesFunded > 0) {
      parts.push(
        `backed ${data.stats.bountiesFunded} ${data.stats.bountiesFunded === 1 ? "bounty" : "bounties"} with ${fmtEth(data.stats.totalEthContributed)}`
      );
    }
    if (data.stats.claimsSubmitted > 0) {
      parts.push(
        `submitted ${data.stats.claimsSubmitted} ${data.stats.claimsSubmitted === 1 ? "proof" : "proofs"} and won ${data.stats.claimsWon} (${fmtEth(data.stats.totalEthEarnedNet)} net earned)`
      );
    }
    const peakPart = data.busiestMonth ? `peaking in ${data.busiestMonth.label}` : "leaving an onchain mark";
    const chainPart = data.stats.favoriteChain
      ? `with ${data.stats.favoriteChain.toUpperCase()} as home turf`
      : "across poidh";
    return `In 2026, ${data.displayName} ${parts.join(" & ")}, ${peakPart} ${chainPart}.`;
  }

  // Background theme per slide
  const slideThemeClass: Record<string, string> = {
    identity: "bg-[#6BAEE8] bg-grid-light text-slate-900",
    bounties: "bg-[#EF4743] bg-halftone text-white",
    claims: "bg-[#0F172A] bg-grid-light text-white",
    rhythm: "bg-[#FFFDF7] bg-halftone text-slate-900",
    proof: "bg-[#6BAEE8] bg-halftone text-slate-900",
    ghost: "bg-[#1E293B] bg-grid-light text-white",
    summary: "bg-[#6BAEE8] bg-grid-light text-slate-900",
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center sm:p-4">
      {/* Centered Story Frame (Fullscreen on mobile, artistic 9:16-ish stage on desktop) */}
      <div
        className={`relative w-full h-full sm:h-[92vh] sm:max-h-[820px] sm:max-w-[480px] sm:rounded-[2rem] sm:border-4 sm:border-slate-900 sm:shadow-[0_24px_80px_rgba(0,0,0,0.6)] flex flex-col justify-between overflow-hidden transition-colors duration-300 ${
          slideThemeClass[currentSlide] || "bg-[#6BAEE8]"
        }`}
      >
        {/* TOP HUD: Progress Bars + Controls */}
        <div className="relative z-20 px-4 pt-4 pb-2 space-y-3 bg-gradient-to-b from-black/25 to-transparent">
          {/* Progress Segments */}
          <div className="flex gap-1.5">
            {slides.map((s, idx) => (
              <button
                key={s}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => goToSlide(idx)}
                className="flex-1 h-1.5 rounded-full bg-white/35 overflow-hidden"
              >
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    idx < slideIdx
                      ? "w-full bg-white"
                      : idx === slideIdx
                      ? "w-full bg-[#EF4743] ring-1 ring-white"
                      : "w-0"
                  }`}
                />
              </button>
            ))}
          </div>

          {/* Header Bar */}
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-1.5 bg-white/95 text-slate-900 px-2.5 py-0.5 rounded-full border-2 border-slate-900 shadow-[2px_2px_0px_#111827] shrink-0">
              <PoidhLogo size="sm" />
              <span className="text-[10px] font-black tracking-tight">&apos;26</span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                aria-label={muted ? "Unmute sound" : "Mute sound"}
                onClick={() => {
                  soundEngine.unlock();
                  const nowMuted = soundEngine.toggleMute();
                  setMuted(nowMuted);
                  if (!nowMuted) soundEngine.startAmbientLoop();
                }}
                className="bg-white/95 hover:bg-white text-slate-900 p-1.5 rounded-full border-2 border-slate-900"
              >
                {muted ? <VolumeX className="w-3.5 h-3.5 text-slate-500" /> : <Volume2 className="w-3.5 h-3.5 text-[#EF4743]" />}
              </button>
              {!isLastSlide && (
                <button
                  type="button"
                  onClick={() => goToSlide(slides.length - 1)}
                  className="inline-flex items-center gap-1 bg-white/90 hover:bg-white text-slate-900 text-[10px] font-black px-2 py-1.5 rounded-full border-2 border-slate-900"
                >
                  Skip <SkipForward className="w-3 h-3" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowReceipts(true)}
                className="inline-flex items-center gap-1 bg-slate-900 text-white text-[10px] font-black px-2 py-1.5 rounded-full border-2 border-white/40"
              >
                <Receipt className="w-3 h-3" /> Links
              </button>
              <Link
                href="/"
                aria-label="Search another wallet"
                onClick={() => soundEngine.stopAmbientLoop()}
                className="inline-flex items-center gap-1 bg-[#FFFDF7] hover:bg-white text-slate-900 text-[10px] font-black px-2 py-1.5 rounded-full border-2 border-slate-900"
              >
                <Search className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Search</span>
              </Link>
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close wrapped"
                  className="bg-white/95 hover:bg-white text-slate-900 p-1.5 rounded-full border-2 border-slate-900"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* CENTER ARTISTIC SLIDE BODY */}
        <div
          key={currentSlide}
          className="relative z-10 flex-1 overflow-y-auto px-5 py-3 flex flex-col justify-center animate-story-in"
        >
          {/* SLIDE 1: IDENTITY + CAMERA VIEWFINDER */}
          {currentSlide === "identity" && (
            <div className="relative flex flex-col items-center text-center space-y-5 my-auto">
              {/* Viewfinder Corner Brackets */}
              <div className="relative w-full bg-[#FFFDF7] border-3 border-slate-900 rounded-3xl p-6 shadow-[8px_8px_0px_#111827]">
                <span className="absolute top-3 left-3 w-4 h-4 border-t-4 border-l-4 border-[#EF4743]" />
                <span className="absolute top-3 right-3 w-4 h-4 border-t-4 border-r-4 border-[#EF4743]" />
                <span className="absolute bottom-3 left-3 w-4 h-4 border-b-4 border-l-4 border-[#EF4743]" />
                <span className="absolute bottom-3 right-3 w-4 h-4 border-b-4 border-r-4 border-[#EF4743]" />

                <div className="inline-flex items-center gap-2 bg-slate-900 text-white text-[11px] font-black px-3 py-1 rounded-full mb-4">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#EF4743] animate-pulse" />
                  REC • 2026 CASTING CALL
                </div>

                <div className="flex justify-center mb-4">
                  {data.pfpUrl && !pfpFailed ? (
                    <img
                      src={data.pfpUrl}
                      alt={data.displayName}
                      onError={() => setPfpFailed(true)}
                      className="w-28 h-28 rounded-3xl border-3 border-slate-900 object-cover shadow-[5px_5px_0px_#111827] -rotate-2"
                    />
                  ) : (
                    <div className="w-28 h-28 rounded-3xl border-3 border-slate-900 bg-[#EF4743] text-white flex items-center justify-center text-5xl font-black shadow-[5px_5px_0px_#111827] -rotate-2">
                      {(data.displayName.replace(/^@/, "")[0] || "P").toUpperCase()}
                    </div>
                  )}
                </div>

                <h2 className="text-3xl font-black tracking-tight text-slate-900 break-all">
                  {data.displayName}
                </h2>
                <p className="text-xs font-mono text-slate-500 mt-1">{shortAddr(data.address)}</p>

                <div className="flex flex-wrap justify-center gap-2 mt-3">
                  <span className="text-xs font-black bg-sky-100 border-2 border-slate-900 px-3 py-0.5 rounded-full">
                    poidh Score: {data.poidhScore}
                  </span>
                  {data.farcasterHandle && (
                    <span className="text-xs font-black bg-purple-100 border-2 border-slate-900 px-3 py-0.5 rounded-full">
                      FC @{data.farcasterHandle}
                    </span>
                  )}
                </div>
              </div>

              {/* Persona Sticker */}
              <div className="w-full bg-slate-900 text-white rounded-2xl p-5 border-2 border-white/30 shadow-[6px_6px_0px_#EF4743] rotate-1">
                <span className="inline-block bg-[#EF4743] text-white text-[10px] font-black px-2.5 py-0.5 rounded-full tracking-wider">
                  {data.persona.badge}
                </span>
                <h3 className="text-2xl sm:text-3xl font-black mt-1.5">{data.persona.title}</h3>
                <p className="text-xs sm:text-sm text-slate-300 font-medium mt-1">
                  {data.persona.tagline}
                </p>
              </div>
            </div>
          )}

          {/* EMPTY STATE ARTISTIC SLIDE */}
          {currentSlide === "ghost" && (
            <div className="flex flex-col items-center text-center space-y-6 my-auto">
              {/* Custom SVG Ghost + Camera */}
              <div className="w-40 h-40 rounded-full bg-sky-400/20 border-2 border-dashed border-sky-300 flex items-center justify-center">
                <svg viewBox="0 0 120 120" className="w-28 h-28">
                  <path
                    d="M30 96V54C30 35 43 22 60 22C77 22 90 35 90 54V96L79 88L69 96L60 88L51 96L41 88L30 96Z"
                    fill="#FFFDF7"
                    stroke="#111827"
                    strokeWidth="4"
                  />
                  <circle cx="49" cy="52" r="4.5" fill="#111827" />
                  <circle cx="71" cy="52" r="4.5" fill="#111827" />
                  <rect x="44" y="64" width="32" height="20" rx="5" fill="#6BAEE8" stroke="#111827" strokeWidth="3" />
                  <circle cx="60" cy="74" r="5" fill="#EF4743" stroke="#111827" strokeWidth="2.5" />
                </svg>
              </div>
              <div className="space-y-2">
                <span className="inline-block bg-[#EF4743] text-white text-xs font-black px-3 py-1 rounded-full">
                  0 PICS • 0 BOUNTIES IN 2026
                </span>
                <h3 className="text-3xl font-black">Ghost Mode Activated</h3>
                <p className="text-sm text-slate-300 font-medium max-w-xs mx-auto">
                  No 2026 activity on Mainnet, Arbitrum, or Base yet. Your camera roll is still waiting for its first proof!
                </p>
              </div>
              <a
                href={BOUNTY_TARGET_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="poidh-btn bg-[#FFFDF7] text-slate-900 font-black px-5 py-2.5 rounded-xl text-sm inline-flex items-center gap-2"
              >
                Explore Bounty #1592 <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          )}

          {/* SLIDE 2: BOUNTIES & CAPITAL (BOLD CORAL POSTER) */}
          {currentSlide === "bounties" && (
            <div className="flex flex-col justify-center space-y-5 my-auto">
              <div className="flex items-center justify-between">
                <span className="bg-slate-900 text-white text-xs font-black px-3 py-1 rounded-full">
                  CHAPTER 01 • THE BACKER
                </span>
                {/* Decorative Coin Rings SVG */}
                <svg viewBox="0 0 64 40" className="w-14 h-9">
                  <circle cx="22" cy="20" r="14" fill="#FFFDF7" stroke="#111827" strokeWidth="3" />
                  <circle cx="40" cy="20" r="14" fill="#6BAEE8" stroke="#111827" strokeWidth="3" />
                  <text x="36" y="25" fontSize="14" fontWeight="900" fill="#111827">Ξ</text>
                </svg>
              </div>

              <div className="bg-[#FFFDF7] text-slate-900 border-3 border-slate-900 rounded-3xl p-6 shadow-[8px_8px_0px_#111827] space-y-2">
                <p className="text-xs font-black uppercase tracking-wider text-slate-500">
                  Bounties You Funded in 2026
                </p>
                <div className="flex items-baseline gap-3">
                  <span className="text-7xl font-black leading-none text-[#EF4743]">
                    {data.stats.bountiesFunded}
                  </span>
                  <span className="text-lg font-black text-slate-800">
                    ({data.stats.bountiesCreated} created)
                  </span>
                </div>
                <p className="text-sm font-bold text-slate-600 pt-1">
                  {data.stats.bountiesBoostedOnly > 0
                    ? `Including ${data.stats.bountiesBoostedOnly} open multiplayer boosts.`
                    : `Preferred format: ${data.stats.favoriteBountyType}.`}
                </p>
              </div>

              <div className="bg-slate-900 text-white rounded-3xl p-6 border-2 border-white/20 shadow-[6px_6px_0px_#FFFDF7]">
                <p className="text-xs font-black uppercase text-sky-300">Total ETH Put Onchain</p>
                <p className="text-4xl font-black mt-1">{fmtEth(data.stats.totalEthContributed)}</p>
                <p className="text-xs text-slate-300 font-semibold mt-2">
                  Real ETH escrowed across Ethereum, Arbitrum & Base.
                </p>
              </div>
            </div>
          )}

          {/* SLIDE 3: CLAIMS & STREAK (MIDNIGHT TARGET POSTER) */}
          {currentSlide === "claims" && (
            <div className="flex flex-col justify-center space-y-5 my-auto">
              <div className="flex items-center justify-between">
                <span className="bg-[#EF4743] text-white text-xs font-black px-3 py-1 rounded-full">
                  CHAPTER 02 • PROOF & PAYOUT
                </span>
                {/* Target Bullseye SVG */}
                <svg viewBox="0 0 48 48" className="w-11 h-11">
                  <circle cx="24" cy="24" r="20" fill="#6BAEE8" stroke="#FFFFFF" strokeWidth="2.5" />
                  <circle cx="24" cy="24" r="12" fill="#FFFFFF" />
                  <circle cx="24" cy="24" r="5" fill="#EF4743" />
                </svg>
              </div>

              <div className="bg-white/10 backdrop-blur border-2 border-white/25 rounded-3xl p-6 space-y-4">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-xs font-black uppercase text-sky-300">Claims Won</p>
                    <p className="text-6xl font-black leading-none mt-1">
                      {data.stats.claimsWon}
                      <span className="text-2xl text-slate-400 font-bold">
                        {" "}
                        / {data.stats.claimsSubmitted}
                      </span>
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block bg-[#6BAEE8] text-slate-900 font-black text-xl px-3.5 py-1.5 rounded-2xl border-2 border-white">
                      {data.stats.winRatePct}% WIN
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-4 bg-slate-800 rounded-full overflow-hidden border border-white/30">
                  <div
                    className="h-full bg-gradient-to-r from-[#EF4743] to-[#6BAEE8]"
                    style={{ width: `${Math.max(6, data.stats.winRatePct)}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#EF4743] text-white rounded-2xl p-4 border-2 border-white/30">
                  <p className="text-[11px] font-black uppercase opacity-90">ETH Earned (Net)</p>
                  <p className="text-2xl font-black mt-1">{fmtEth(data.stats.totalEthEarnedNet)}</p>
                  <p className="text-[10px] font-bold opacity-85 mt-1">After 2.5% fee</p>
                </div>
                <div className="bg-[#FFFDF7] text-slate-900 rounded-2xl p-4 border-2 border-white">
                  <p className="text-[11px] font-black uppercase text-slate-500">Win Streak</p>
                  <p className="text-3xl font-black mt-1 flex items-center gap-1">
                    {data.stats.longestWinningStreak}
                    <Flame className="w-6 h-6 text-[#EF4743]" />
                  </p>
                  <p className="text-[10px] font-bold text-slate-500 mt-1">Consecutive wins</p>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 4: BUSIEST MONTH & CHAINS (EDITORIAL WAVE POSTER) */}
          {currentSlide === "rhythm" && (
            <div className="flex flex-col justify-center space-y-5 my-auto">
              <div className="space-y-1">
                <span className="bg-slate-900 text-white text-xs font-black px-3 py-1 rounded-full">
                  CHAPTER 03 • YOUR 2026 TEMPO
                </span>
                <h3 className="text-3xl font-black pt-2">
                  {data.busiestMonth
                    ? `${data.busiestMonth.label} was your loudest month.`
                    : "Steady across 2026."}
                </h3>
                {data.busiestMonth && (
                  <p className="text-xs font-bold text-slate-600">
                    {data.busiestMonth.totalActions} onchain actions ({data.busiestMonth.bounties} bounties,{" "}
                    {data.busiestMonth.claims} claims)
                  </p>
                )}
              </div>

              {/* Equalizer Style Monthly Bars */}
              <div className="bg-white border-3 border-slate-900 rounded-3xl p-4 shadow-[6px_6px_0px_#111827]">
                <div className="grid grid-cols-12 gap-1 items-end h-36 pt-3">
                  {data.monthlyActivity.map((m) => {
                    const pct = Math.round((m.totalActions / maxMonthActions) * 100);
                    const isPeak = data.busiestMonth?.month === m.month && m.totalActions > 0;
                    return (
                      <div key={m.label} className="flex flex-col items-center justify-end h-full gap-1">
                        <span className="text-[9px] font-black text-slate-700">
                          {m.totalActions > 0 ? m.totalActions : ""}
                        </span>
                        <div className="w-full flex items-end justify-center h-24">
                          <div
                            style={{ height: `${Math.max(m.totalActions > 0 ? 18 : 6, pct)}%` }}
                            className={`w-full rounded-full border-2 border-slate-900 ${
                              isPeak
                                ? "bg-[#EF4743]"
                                : m.totalActions > 0
                                ? "bg-[#6BAEE8]"
                                : "bg-slate-200 border-slate-300"
                            }`}
                          />
                        </div>
                        <span className="text-[9px] font-black text-slate-700">{m.label[0]}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Chain Stickers */}
              <div className="grid grid-cols-3 gap-2">
                {data.chainBreakdown.map((c) => {
                  const isTop = data.stats.favoriteChain === c.chain;
                  return (
                    <div
                      key={c.chain}
                      className={`rounded-2xl p-3 border-2 border-slate-900 ${
                        isTop ? "bg-[#6BAEE8] shadow-[4px_4px_0px_#111827]" : "bg-white"
                      }`}
                    >
                      <p className="text-[11px] font-black uppercase">
                        {c.label} {isTop ? "★" : ""}
                      </p>
                      <p className="text-lg font-black mt-0.5">
                        {c.bountiesFunded + c.claimsSubmitted}
                      </p>
                      <p className="text-[10px] font-bold text-slate-700">actions</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SLIDE 5: PIC OF THE YEAR (POLAROID ARTWORK) */}
          {currentSlide === "proof" && (
            <div className="flex flex-col items-center justify-center space-y-4 my-auto">
              <span className="bg-[#EF4743] text-white text-xs font-black px-3 py-1 rounded-full border-2 border-slate-900">
                CHAPTER 04 • PIC OF THE YEAR
              </span>

              {data.bestProof ? (
                <div className="relative w-full max-w-[330px] bg-white border-3 border-slate-900 rounded-2xl p-4 pb-5 shadow-[10px_10px_0px_#111827] -rotate-1">
                  {/* Decorative Tape */}
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-20 h-6 bg-amber-200/90 border border-slate-900 rotate-2" />

                  <div className="relative aspect-square w-full bg-slate-100 border-2 border-slate-900 rounded-xl overflow-hidden flex items-center justify-center">
                    {data.bestProof.resolvedMediaUrl && !imgFailed ? (
                      <img
                        src={data.bestProof.resolvedMediaUrl}
                        alt={data.bestProof.title}
                        onError={() => setImgFailed(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="p-6 text-center space-y-2">
                        <Camera className="w-10 h-10 mx-auto text-slate-400" />
                        <p className="text-xs font-bold text-slate-500">IPFS Proof Attached</p>
                      </div>
                    )}

                    <span className="absolute bottom-2.5 right-2.5 bg-[#EF4743] text-white text-[10px] font-black px-2.5 py-1 rounded-full border-2 border-slate-900 rotate-3">
                      {data.bestProof.isAccepted ? "PICS OR IT HAPPENED ✓" : "TOP SHOT"}
                    </span>
                  </div>

                  <div className="pt-3 space-y-1">
                    <h3 className="font-black text-lg leading-tight line-clamp-2">
                      {data.bestProof.title}
                    </h3>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs font-extrabold text-emerald-700">
                        {data.bestProof.isAccepted
                          ? `+${fmtEth(data.bestProof.rewardNetEth)}`
                          : data.bestProof.chain.toUpperCase()}
                      </span>
                      <a
                        href={data.bestProof.bountyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-black underline inline-flex items-center gap-1"
                      >
                        View Bounty <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-[#FFFDF7] border-3 border-slate-900 rounded-3xl p-6 text-center shadow-[6px_6px_0px_#111827] space-y-3">
                  <Trophy className="w-10 h-10 mx-auto text-[#EF4743]" />
                  <h3 className="text-xl font-black">Patron Mode Only!</h3>
                  <p className="text-sm font-semibold text-slate-600">
                    No claim pics submitted in 2026 — this wallet spent the year funding bounties for others to prove.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* SLIDE 6: FINAL SUMMARY + NARRATIVE + SHARE */}
          {currentSlide === "summary" && (
            <div className="flex flex-col justify-center space-y-4 my-auto">
              <div className="bg-[#FFFDF7] border-3 border-slate-900 rounded-2xl p-4 shadow-[6px_6px_0px_#111827] space-y-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase bg-slate-900 text-white px-2.5 py-0.5 rounded-full">
                  <Sparkles className="w-3 h-3 text-[#EF4743]" /> YOUR 2026 RECAP
                </span>
                <p className="text-sm font-extrabold text-slate-900 leading-snug">
                  {buildSummaryNarrative()}
                </p>
              </div>

              {/* Shareable Card Poster Preview */}
              <div className="border-3 border-slate-900 rounded-2xl overflow-hidden shadow-[6px_6px_0px_#111827] bg-white">
                <img
                  src={cardDownloadUrl}
                  alt={`poidh Wrapped 2026 card for ${data.displayName}`}
                  className="w-full h-auto block"
                />
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={cardDownloadUrl}
                  download={`poidh-wrapped-2026-${data.address.slice(0, 8)}.png`}
                  className="poidh-btn bg-[#EF4743] text-white font-black py-2.5 px-3 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm"
                >
                  <Download className="w-4 h-4" /> Save PNG
                </a>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="poidh-btn bg-white text-slate-900 font-black py-2.5 px-3 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  {copied ? "Copied!" : "Copy Link"}
                </button>
                <button
                  type="button"
                  onClick={handleShareX}
                  className="poidh-btn bg-slate-900 text-white font-black py-2.5 px-3 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm"
                >
                  Post on X <ExternalLink className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleShareFarcaster}
                  className="poidh-btn bg-purple-600 text-white font-black py-2.5 px-3 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm"
                >
                  Cast Farcaster <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowReceipts(true)}
                className="w-full py-2 text-xs font-black underline text-slate-900"
              >
                Inspect All {data.bounties2026.length} Bounties & {data.claims2026.length} Claims on poidh.xyz →
              </button>
            </div>
          )}
        </div>

        {/* BOTTOM NAVIGATION FOOTER */}
        <div className="relative z-20 px-5 pb-5 pt-2 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={slideIdx === 0}
            onClick={() => goToSlide(slideIdx - 1)}
            className="poidh-btn bg-white text-slate-900 disabled:opacity-35 disabled:cursor-not-allowed px-4 py-2.5 rounded-xl text-xs font-black inline-flex items-center gap-1"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>

          <span className="text-xs font-black bg-black/25 text-white px-3 py-1 rounded-full backdrop-blur-sm">
            {slideIdx + 1} / {slides.length}
          </span>

          {!isLastSlide ? (
            <button
              type="button"
              onClick={() => goToSlide(slideIdx + 1)}
              className="poidh-btn bg-[#FFFDF7] text-slate-900 px-4 py-2.5 rounded-xl text-xs font-black inline-flex items-center gap-1"
            >
              Next <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => goToSlide(0)}
              className="poidh-btn bg-slate-900 text-white px-4 py-2.5 rounded-xl text-xs font-black"
            >
              Replay ↺
            </button>
          )}
        </div>

        {/* SLIDE-UP RECEIPTS DRAWER (Full list of clickable poidh.xyz links) */}
        {showReceipts && (
          <div className="absolute inset-0 z-30 bg-[#FFFDF7] text-slate-900 flex flex-col animate-story-in">
            <div className="flex items-center justify-between px-5 py-4 border-b-2 border-slate-900 bg-[#6BAEE8]">
              <h3 className="font-black text-base text-slate-900">
                2026 Onchain Receipts ({data.bounties2026.length + data.claims2026.length})
              </h3>
              <button
                type="button"
                onClick={() => setShowReceipts(false)}
                className="bg-white p-1.5 rounded-full border-2 border-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              <div>
                <h4 className="text-xs font-black uppercase text-slate-500 mb-2">
                  2026 Bounties Created / Funded ({data.bounties2026.length})
                </h4>
                {data.bounties2026.length === 0 ? (
                  <p className="text-xs font-semibold text-slate-500">None in 2026.</p>
                ) : (
                  <div className="space-y-2">
                    {data.bounties2026.map((b) => (
                      <a
                        key={`${b.chain}-${b.bountyId}`}
                        href={b.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block p-3 rounded-xl border-2 border-slate-900 bg-white hover:bg-sky-50"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${CHAIN_BADGE[b.chain]}`}
                          >
                            {b.chain}
                          </span>
                          <span className="text-[11px] font-bold text-slate-500">
                            {fmtDate(b.createdAt)}
                          </span>
                        </div>
                        <p className="font-black text-sm mt-1 flex items-center justify-between gap-2">
                          <span className="truncate">{b.title}</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        </p>
                        <p className="text-xs font-semibold text-slate-600 mt-0.5">
                          {fmtEth(b.contributionEth)} contributed • {b.statusLabel}
                        </p>
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h4 className="text-xs font-black uppercase text-slate-500 mb-2">
                  2026 Claims Submitted ({data.claims2026.length})
                </h4>
                {data.claims2026.length === 0 ? (
                  <p className="text-xs font-semibold text-slate-500">None in 2026.</p>
                ) : (
                  <div className="space-y-2">
                    {data.claims2026.map((c) => (
                      <a
                        key={`${c.chain}-${c.claimId}`}
                        href={c.bountyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block p-3 rounded-xl border-2 border-slate-900 bg-white hover:bg-sky-50"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${
                              c.isAccepted
                                ? "bg-emerald-200 border-slate-900"
                                : "bg-slate-200 border-slate-900"
                            }`}
                          >
                            {c.chain.toUpperCase()} • {c.isAccepted ? "WON ✓" : c.claimStatus}
                          </span>
                          <span className="text-[11px] font-bold text-slate-500">
                            {fmtDate(c.createdAt)}
                          </span>
                        </div>
                        <p className="font-black text-sm mt-1 flex items-center justify-between gap-2">
                          <span className="truncate">{c.title}</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        </p>
                        <p className="text-xs font-semibold text-slate-600 mt-0.5 truncate">
                          {c.bountyTitle} {c.isAccepted ? `• +${fmtEth(c.rewardNetEth)}` : ""}
                        </p>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
