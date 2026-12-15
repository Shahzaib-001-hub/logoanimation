"use client";

import { useEffect, useRef } from "react";
import { renderPresetAtTime } from "../../engine/animationEngine";

export default function PreviewCanvas({
  logo,
  selectedPreset,
  progress,
  direction,
  background,
  motionDirection,
  aspectWidth,
  aspectHeight,
}) {
  const canvasRef = useRef(null);

  // Optimized preview resolution (max 900px on longest side for smooth 60fps)
  const ratio = aspectWidth / Math.max(1, aspectHeight);
  const previewW = ratio >= 1 ? 800 : Math.round(800 * ratio);
  const previewH = ratio >= 1 ? Math.round(800 / ratio) : 800;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    renderPresetAtTime({
      ctx,
      width: previewW,
      height: previewH,
      logoSource: logo?.normalizedCanvas || null,
      presetId: selectedPreset?.id || "fade",
      rawProgress: progress,
      direction,
      background,
      motionDirection,
    });
  }, [
    logo,
    selectedPreset,
    progress,
    direction,
    background,
    motionDirection,
    previewW,
    previewH,
  ]);

  const isTransparent = !background || background.type === "transparent";

  return (
    <div className="w-full flex items-center justify-center p-4 lg:p-6 min-h-[360px] lg:min-h-[460px] bg-[#0b0b10] rounded-2xl border border-white/[0.08] relative overflow-hidden">
      {/* Subtle studio stage radial glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(124,58,237,0.08),transparent_65%)]" />

      <div
        className={`relative rounded-xl overflow-hidden shadow-2xl border border-white/[0.12] flex items-center justify-center ${
          isTransparent ? "checkerboard-bg" : ""
        }`}
        style={{
          aspectRatio: `${aspectWidth} / ${aspectHeight}`,
          maxHeight: "420px",
          maxWidth: "100%",
          width: ratio >= 1 ? "min(100%, 560px)" : "auto",
          height: ratio < 1 ? "min(420px, 65vh)" : "auto",
        }}
      >
        <canvas
          ref={canvasRef}
          width={previewW}
          height={previewH}
          className="w-full h-full block"
        />

        {/* Preset badge overlay */}
        <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/10 text-[11px] font-medium text-zinc-200 flex items-center gap-1.5 pointer-events-none">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: selectedPreset?.accent || "#8b5cf6" }}
          />
          <span>{selectedPreset?.name}</span>
          <span className="text-zinc-500">•</span>
          <span className="text-zinc-400">
            {aspectWidth}×{aspectHeight}
          </span>
        </div>
      </div>
    </div>
  );
}
