"use client";

import { useState } from "react";
import { MoveHorizontal } from "lucide-react";

export function BeforeAfterSlider({
  beforeUrl,
  afterUrl,
  title,
}: {
  beforeUrl: string;
  afterUrl: string;
  title: string;
}) {
  const [position, setPosition] = useState(50);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-[#A0A0A0]">
        <span>Before &amp; After Darkroom Study</span>
        <span className="font-mono text-[#686868]">{position}%</span>
      </div>

      <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#292929] bg-[#121212] select-none">
        {/* After (Final) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={afterUrl}
          alt={`${title} — Final`}
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* Before (Original) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={beforeUrl}
            alt={`${title} — Original`}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Labels */}
        <span className="absolute left-3 top-3 bg-[#080808]/80 px-2.5 py-1 text-[10px] uppercase tracking-[0.2em] text-[#A0A0A0]">
          Original
        </span>
        <span className="absolute right-3 top-3 bg-[#080808]/80 px-2.5 py-1 text-[10px] uppercase tracking-[0.2em] text-white">
          Final
        </span>

        {/* Divider */}
        <div
          className="pointer-events-none absolute top-0 bottom-0 w-px bg-white/80"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-white/80 bg-[#080808]/90 text-white shadow-lg">
            <MoveHorizontal className="h-4 w-4" />
          </div>
        </div>

        <input
          type="range"
          min={0}
          max={100}
          value={position}
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-label="Compare before and after photograph"
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
    </div>
  );
}
