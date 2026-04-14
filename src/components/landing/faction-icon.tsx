"use client";

import { SafeImage } from "./safe-image";
import { Ban, HelpCircle } from "lucide-react";

interface FactionIconProps {
  logo?: string | null;
  name: string;
  className?: string;
}

export function FactionIcon({ logo, name, className = "" }: FactionIconProps) {
  // None: circle with slash (no faction)
  if (name === "None") {
    return (
      <div
        className={`bg-slate-700 rounded-full flex items-center justify-center ${className}`}
      >
        <Ban className="w-4 h-4 text-slate-400" />
      </div>
    );
  }

  // Unknown: question mark
  if (name === "Unknown") {
    return (
      <div
        className={`bg-slate-700 rounded-full flex items-center justify-center ${className}`}
      >
        <HelpCircle className="w-4 h-4 text-slate-400" />
      </div>
    );
  }

  // Real faction: use image
  return (
    <SafeImage
      src={logo || "/default-faction.png"}
      alt={name}
      className={className}
      fallbackSrc="/default-faction.png"
    />
  );
}
