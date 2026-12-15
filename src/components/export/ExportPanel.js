"use client";

import { Image as ImageIcon, Film, Download, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { EXPORT_RESOLUTIONS } from "../../config/animationPresets";

export default function ExportPanel({
  exportState,
  logo,
  selectedPreset,
  progress,
  durationMs,
  speed,
  direction,
  background,
  motionDirection,
}) {
  const {
    resolutionId,
    setResolutionId,
    customWidth,
    setCustomWidth,
    customHeight,
    setCustomHeight,
    fps,
    setFps,
    isExporting,
    exportProgress,
    exportStatus,
    exportError,
    lastExport,
    runExport,
  } = exportState;

  const handleExport = (format) => {
    runExport({
      format,
      logo,
      preset: selectedPreset,
      progress,
      durationMs,
      speed,
      direction,
      background,
      motionDirection,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Export Center
        </span>
        <span className="text-[11px] text-zinc-500">Static &amp; Animated</span>
      </div>

      {/* Resolution Selector */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-zinc-300 block">Output Resolution</label>
        <div className="grid grid-cols-2 gap-1.5">
          {EXPORT_RESOLUTIONS.map((res) => (
            <button
              key={res.id}
              onClick={() => setResolutionId(res.id)}
              className={`p-2 rounded-lg border text-left transition cursor-pointer ${
                resolutionId === res.id
                  ? "bg-violet-500/15 border-violet-500/50 text-white"
                  : "bg-white/[0.03] border-white/[0.07] text-zinc-400 hover:bg-white/[0.06]"
              }`}
            >
              <div className="text-xs font-semibold">{res.label}</div>
              <div className="text-[10px] text-zinc-400">{res.sub}</div>
            </button>
          ))}
        </div>

        {resolutionId === "custom" && (
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div>
              <label className="text-[10px] text-zinc-400">Width (px)</label>
              <input
                type="number"
                min={128}
                max={3840}
                value={customWidth}
                onChange={(e) => setCustomWidth(e.target.value)}
                className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.1] text-xs text-zinc-100"
              />
            </div>
            <div>
              <label className="text-[10px] text-zinc-400">Height (px)</label>
              <input
                type="number"
                min={128}
                max={3840}
                value={customHeight}
                onChange={(e) => setCustomHeight(e.target.value)}
                className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.1] text-xs text-zinc-100"
              />
            </div>
          </div>
        )}
      </div>

      {/* Frame Rate for video */}
      <div className="flex items-center justify-between">
        <span className="text-xs text-zinc-300">Video Frame Rate</span>
        <div className="flex gap-1">
          {[24, 30, 60].map((rate) => (
            <button
              key={rate}
              onClick={() => setFps(rate)}
              className={`px-2 py-1 rounded text-[11px] font-medium border cursor-pointer ${
                fps === rate
                  ? "bg-cyan-500/20 border-cyan-500/40 text-cyan-200"
                  : "bg-white/[0.03] border-white/[0.08] text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {rate} fps
            </button>
          ))}
        </div>
      </div>

      {/* Static Image Exports */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-400">
          <ImageIcon className="w-3.5 h-3.5 text-emerald-400" />
          <span>Static Frame (Current Scrubber Position)</span>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          <button
            disabled={isExporting}
            onClick={() => handleExport("png")}
            className="py-2 px-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-xs font-medium text-zinc-100 flex items-center justify-center gap-1 disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-3 h-3" />
            <span>PNG</span>
          </button>
          <button
            disabled={isExporting}
            onClick={() => handleExport("jpg")}
            className="py-2 px-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-xs font-medium text-zinc-100 flex items-center justify-center gap-1 disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-3 h-3" />
            <span>JPG</span>
          </button>
          <button
            disabled={isExporting}
            onClick={() => handleExport("transparent-png")}
            className="py-2 px-2 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-[11px] font-medium text-emerald-200 flex items-center justify-center gap-1 disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-3 h-3" />
            <span>Alpha PNG</span>
          </button>
        </div>
      </div>

      {/* Animated Exports */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-400">
          <Film className="w-3.5 h-3.5 text-violet-400" />
          <span>Animated Video / Loop (FFmpeg.wasm)</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            disabled={isExporting}
            onClick={() => handleExport("mp4")}
            className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-xs font-semibold text-white shadow-lg shadow-violet-600/20 flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export MP4</span>
          </button>
          <button
            disabled={isExporting}
            onClick={() => handleExport("gif")}
            className="py-2.5 px-3 rounded-xl bg-cyan-600/25 hover:bg-cyan-600/35 border border-cyan-500/40 text-xs font-semibold text-cyan-100 flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export GIF</span>
          </button>
        </div>
      </div>

      {/* Progress & Status */}
      {isExporting && (
        <div className="p-3 rounded-xl bg-violet-500/10 border border-violet-500/25 space-y-2">
          <div className="flex items-center justify-between text-xs text-violet-200">
            <span className="flex items-center gap-1.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              {exportStatus || "Exporting..."}
            </span>
            <span className="font-mono">{exportProgress}%</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-200"
              style={{ width: `${exportProgress}%` }}
            />
          </div>
        </div>
      )}

      {!isExporting && exportError && (
        <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/25 text-xs text-rose-300 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{exportError}</span>
        </div>
      )}

      {!isExporting && lastExport && !exportError && (
        <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span className="truncate">Saved {lastExport.filename}</span>
        </div>
      )}
    </div>
  );
}
