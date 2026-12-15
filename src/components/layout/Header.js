"use client";

import { Sparkles, Upload, Download, Layers } from "lucide-react";

export default function Header({ logo, selectedPreset, onQuickUpload, onOpenExport }) {
  return (
    <header className="h-14 border-b border-white/[0.08] bg-[#0d0d12]/90 backdrop-blur-md px-4 lg:px-6 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 via-indigo-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-violet-500/20">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-semibold tracking-tight text-white">
              Logo Animation Studio
            </h1>
            <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-violet-500/15 text-violet-300 border border-violet-500/25">
              100 Presets
            </span>
          </div>
          <p className="text-[11px] text-zinc-400 hidden sm:block">
            Preset-based motion graphics &amp; instant multi-format export
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        {logo && (
          <div className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/[0.07] text-xs text-zinc-300">
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            <span className="max-w-[140px] truncate">{logo.name}</span>
            <span className="text-zinc-500">•</span>
            <span className="text-zinc-400">{selectedPreset?.name}</span>
          </div>
        )}

        <button
          onClick={onQuickUpload}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.06] hover:bg-white/[0.11] text-zinc-200 border border-white/[0.08] transition cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Upload Logo</span>
        </button>

        <button
          onClick={onOpenExport}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-md shadow-violet-600/20 transition cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export</span>
        </button>
      </div>
    </header>
  );
}
