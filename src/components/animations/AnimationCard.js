"use client";

import { Play } from "lucide-react";

export default function AnimationCard({ preset, isSelected, onSelect }) {
  return (
    <button
      onClick={() => onSelect(preset.id)}
      className={`group text-left p-2.5 rounded-xl border transition-all cursor-pointer relative overflow-hidden ${
        isSelected
          ? "bg-violet-500/15 border-violet-500/60 shadow-md shadow-violet-500/10"
          : "bg-white/[0.025] border-white/[0.07] hover:bg-white/[0.05] hover:border-white/[0.16]"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: preset.accent }}
            />
            <span className="text-xs font-semibold text-zinc-100 truncate">
              {preset.name}
            </span>
          </div>
          <p className="text-[11px] text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
            {preset.description}
          </p>
        </div>

        <div
          className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 transition ${
            isSelected
              ? "bg-violet-500 text-white"
              : "bg-white/[0.06] text-zinc-400 group-hover:text-white group-hover:bg-white/[0.12]"
          }`}
        >
          <Play className="w-3 h-3 fill-current" />
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between text-[10px] text-zinc-500">
        <span className="uppercase tracking-wider">{preset.category}</span>
        <span className="px-1.5 py-0.5 rounded bg-white/[0.05] text-zinc-300">
          {(preset.duration / 1000).toFixed(1)}s • {preset.badge}
        </span>
      </div>
    </button>
  );
}
