"use client";

import { Sliders, Palette, Compass } from "lucide-react";
import { BACKGROUND_PRESETS } from "../../config/animationPresets";
import PreviewCanvas from "../preview/PreviewCanvas";
import PlaybackControls from "../preview/PlaybackControls";
import ExportPanel from "../export/ExportPanel";

export default function Workspace({
  logo,
  animationState,
  exportState,
  exportSectionRef,
}) {
  const {
    selectedPreset,
    speed,
    setSpeed,
    durationMs,
    setDurationMs,
    direction,
    setDirection,
    motionDirection,
    setMotionDirection,
    loop,
    setLoop,
    background,
    setBackground,
    isPlaying,
    progress,
    togglePlay,
    replay,
    seek,
  } = animationState;

  return (
    <main className="flex-1 min-w-0 p-4 lg:p-6 grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-6 items-start">
      {/* Center Stage: Preview + Playback Controls */}
      <div className="space-y-4 min-w-0">
        <PreviewCanvas
          logo={logo}
          selectedPreset={selectedPreset}
          progress={progress}
          direction={direction}
          background={background}
          motionDirection={motionDirection}
          aspectWidth={exportState.targetWidth}
          aspectHeight={exportState.targetHeight}
        />

        <PlaybackControls
          isPlaying={isPlaying}
          progress={progress}
          durationMs={durationMs}
          speed={speed}
          loop={loop}
          onTogglePlay={togglePlay}
          onReplay={replay}
          onSeek={seek}
          onToggleLoop={() => setLoop((l) => !l)}
        />

        {/* Selected Preset Summary Strip */}
        <div className="p-3.5 rounded-xl bg-[#111117] border border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-white">
                {selectedPreset?.name}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-medium uppercase bg-white/[0.06] text-zinc-300">
                {selectedPreset?.category}
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              {selectedPreset?.description}
            </p>
          </div>
          <div className="text-[11px] text-zinc-400 font-mono">
            Engine: Canvas 2D / Deterministic
          </div>
        </div>
      </div>

      {/* Right Inspector: Animation Settings + Background + Export */}
      <div className="space-y-5 bg-[#111117] border border-white/[0.08] rounded-2xl p-4">
        {/* Timing & Motion Settings */}
        <div className="space-y-3.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <Sliders className="w-3.5 h-3.5 text-violet-400" />
            <span>Animation Settings</span>
          </div>

          {/* Speed */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-zinc-300">Speed</span>
              <span className="font-mono text-violet-300">{speed.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={2.0}
              step={0.1}
              value={speed}
              onChange={(e) => setSpeed(parseFloat(e.target.value))}
              className="w-full accent-violet-500 h-1.5 bg-white/10 rounded-lg cursor-pointer"
            />
          </div>

          {/* Duration */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-zinc-300">Base Duration</span>
              <span className="font-mono text-cyan-300">{(durationMs / 1000).toFixed(1)}s</span>
            </div>
            <input
              type="range"
              min={1000}
              max={6000}
              step={200}
              value={durationMs}
              onChange={(e) => setDurationMs(parseInt(e.target.value, 10))}
              className="w-full accent-cyan-500 h-1.5 bg-white/10 rounded-lg cursor-pointer"
            />
          </div>

          {/* Playback Direction */}
          <div className="space-y-1.5">
            <span className="text-xs text-zinc-300 block">Playback Direction</span>
            <div className="grid grid-cols-3 gap-1.5">
              {["normal", "reverse", "alternate"].map((dir) => (
                <button
                  key={dir}
                  onClick={() => setDirection(dir)}
                  className={`py-1.5 rounded-lg text-[11px] font-medium capitalize border cursor-pointer transition ${
                    direction === dir
                      ? "bg-violet-500/20 border-violet-500/45 text-violet-200"
                      : "bg-white/[0.03] border-white/[0.07] text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {dir}
                </button>
              ))}
            </div>
          </div>

          {/* Slide Direction (for directional presets) */}
          {selectedPreset?.id === "slide" && (
            <div className="space-y-1.5">
              <div className="flex items-center gap-1 text-xs text-zinc-300">
                <Compass className="w-3.5 h-3.5 text-cyan-400" />
                <span>Slide Entry Direction</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {["left", "right", "up", "down"].map((md) => (
                  <button
                    key={md}
                    onClick={() => setMotionDirection(md)}
                    className={`py-1 rounded-lg text-[11px] font-medium capitalize border cursor-pointer ${
                      motionDirection === md
                        ? "bg-cyan-500/20 border-cyan-500/45 text-cyan-200"
                        : "bg-white/[0.03] border-white/[0.07] text-zinc-400"
                    }`}
                  >
                    {md}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="h-px bg-white/[0.08]" />

        {/* Background Controls */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              <Palette className="w-3.5 h-3.5 text-cyan-400" />
              <span>Background</span>
            </div>
            <label className="flex items-center gap-1.5 text-[11px] text-zinc-400 cursor-pointer">
              <span>Custom</span>
              <input
                type="color"
                value={background?.type === "solid" ? background.value : "#18181b"}
                onChange={(e) =>
                  setBackground({
                    id: "custom-solid",
                    label: "Custom Color",
                    type: "solid",
                    value: e.target.value,
                  })
                }
                className="w-5 h-5 rounded border border-white/20 bg-transparent cursor-pointer"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {BACKGROUND_PRESETS.map((bg) => {
              const active = background?.id === bg.id;
              return (
                <button
                  key={bg.id}
                  onClick={() => setBackground(bg)}
                  className={`p-1.5 rounded-lg border text-left transition cursor-pointer flex items-center gap-2 ${
                    active
                      ? "border-violet-500/60 bg-violet-500/15"
                      : "border-white/[0.07] bg-white/[0.025] hover:bg-white/[0.05]"
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded shrink-0 border border-white/20 ${
                      bg.type === "transparent" ? "checkerboard-bg" : ""
                    }`}
                    style={bg.type !== "transparent" ? { background: bg.value } : undefined}
                  />
                  <span className="text-[11px] text-zinc-200 truncate">{bg.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="h-px bg-white/[0.08]" />

        {/* Export Center */}
        <div ref={exportSectionRef}>
          <ExportPanel
            exportState={exportState}
            logo={logo}
            selectedPreset={selectedPreset}
            progress={progress}
            durationMs={durationMs}
            speed={speed}
            direction={direction}
            background={background}
            motionDirection={motionDirection}
          />
        </div>
      </div>
    </main>
  );
}
