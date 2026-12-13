import React from "react";

export function PoidhLogo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const textSize =
    size === "lg" ? "text-5xl sm:text-6xl" : size === "sm" ? "text-2xl" : "text-3xl sm:text-4xl";
  const dotSize =
    size === "lg"
      ? "w-3.5 h-3.5 -top-0.5 left-[0.04em]"
      : size === "sm"
      ? "w-2 h-2 top-0 left-[0.04em]"
      : "w-2.5 h-2.5 top-0 left-[0.04em]";

  return (
    <span
      className={`inline-flex items-baseline font-black tracking-tight select-none ${textSize}`}
      style={{
        color: "#EF4743",
        WebkitTextStroke: size === "lg" ? "2px #FFFFFF" : "1.5px #FFFFFF",
        paintOrder: "stroke fill",
        textShadow: "3px 3px 0px #111827",
      }}
    >
      <span>po</span>
      <span className="relative inline-block">
        <span style={{ color: "#EF4743" }}>ı</span>
        <span
          className={`absolute rounded-full bg-[#EF4743] ring-2 ring-white animate-pulse ${dotSize}`}
          aria-hidden="true"
        />
      </span>
      <span>dh</span>
    </span>
  );
}
