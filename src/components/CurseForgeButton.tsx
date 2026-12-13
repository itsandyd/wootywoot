"use client";

import { useState, type CSSProperties } from "react";
import { Download, ExternalLink } from "lucide-react";
import { siteConfig } from "@/site.config";

interface CurseForgeButtonProps {
  href: string;
  label?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const CONFETTI_SPECS = [
  { tx: "-44px", ty: "-34px", rot: "-45deg", color: "#ffcf5a" },
  { tx: "-22px", ty: "-46px", rot: "30deg", color: "#fff3d6" },
  { tx: "0px", ty: "-52px", rot: "60deg", color: "#a77bff" },
  { tx: "24px", ty: "-44px", rot: "-35deg", color: "#69ccf0" },
  { tx: "46px", ty: "-30px", rot: "45deg", color: "#ffcf5a" },
  { tx: "-36px", ty: "22px", rot: "20deg", color: "#69ccf0" },
  { tx: "38px", ty: "20px", rot: "-50deg", color: "#a77bff" },
  { tx: "12px", ty: "-34px", rot: "75deg", color: "#fff3d6" },
];

export function CurseForgeButton({
  href,
  label = "Download on CurseForge",
  size = "md",
  className = "",
}: CurseForgeButtonProps) {
  const [burstKey, setBurstKey] = useState(0);

  const padding =
    size === "sm"
      ? "px-3.5 py-1.5 text-sm"
      : size === "lg"
        ? "px-5 py-3 text-base"
        : "px-4 py-2.5 text-sm";

  function handleClick() {
    setBurstKey((prev) => prev + 1);
  }

  return (
    <span className="relative inline-flex">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        className={`wooty-btn-gold ${padding} ${className}`}
      >
        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{label}</span>
        <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
      </a>

      {burstKey > 0 && (
        <span
          key={burstKey}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 z-20"
        >
          <span className="wooty-cheer-badge absolute left-0 -top-6 whitespace-nowrap rounded-full border-2 border-outline bg-cream px-2.5 py-0.5 font-display text-xs font-bold text-[#1c1338] shadow-sm">
            {siteConfig.brand.cheer}
          </span>
          {CONFETTI_SPECS.map((dot, idx) => (
            <span
              key={idx}
              className="wooty-confetti-dot absolute h-2 w-2 rounded-xs border border-outline"
              style={
                {
                  backgroundColor: dot.color,
                  "--tx": dot.tx,
                  "--ty": dot.ty,
                  "--rot": dot.rot,
                } as CSSProperties
              }
            />
          ))}
        </span>
      )}
    </span>
  );
}
