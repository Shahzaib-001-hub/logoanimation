"use client";

import { Play, Pause, RotateCcw, Repeat } from "lucide-react";

export default function PlaybackControls({
  isPlaying,
  progress,
  durationMs,
  speed,
  loop,
  onTogglePlay,
  onReplay,
  onSeek,
  onToggleLoop,
}) {
  const effectiveDurationSec = durationMs / 1000 / speed;
  const currentSec = (progress * effectiveDurationSec).toFixed(2);
  const totalSec = effectiveDurationSec.toFixed(2);

  return (
    <div className="p-3.5 rounded-xl bg-[#111117] border border-white/[0.08] space-y-3">
      {/* Timeline Scrubber */}
      <div className="flex items-center gap-3">
        <span className="text-[11px] font-mono text-zinc-400 w-11 text-right">
          {currentSec}s
        </span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.002}
          value={progress}
          onChange={(e) => onSeek(parseFloat(e.target.value))}
          className="flex-1 accent-violet-500 h-1.5 bg-white/10 rounded-lg cursor-pointer"
        />
        <span className="text-[11px] font-mono text-zinc-500 w-11">
          {totalSec}s
        </span>
      </div>

      {/* Transport Buttons */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={onTogglePlay}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-violet-600 hover:bg-violet-500 text-white transition cursor-pointer"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-current" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Play</span>
              </>
            )}
          </button>

          <button
            onClick={onReplay}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.06] hover:bg-white/[0.11] text-zinc-200 border border-white/[0.08] transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Replay</span>
          </button>
        </div>

        <button
          onClick={onToggleLoop}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
            loop
              ? "bg-cyan-500/15 border-cyan-500/35 text-cyan-300"
              : "bg-white/[0.03] border-white/[0.07] text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <Repeat className="w-3.5 h-3.5" />
          <span>Loop {loop ? "On" : "Off"}</span>
        </button>
      </div>
    </div>
  );
}
