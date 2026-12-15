"use client";

import { useRef, useState } from "react";
import { Upload, CheckCircle2, AlertCircle, Image as ImageIcon, Sparkles } from "lucide-react";
import { formatFileSize } from "../../utils/formatHelpers";

export default function LogoUploader({
  logo,
  isLoading,
  error,
  clearError,
  uploadFile,
  selectSampleLogo,
  sampleLogos,
  inputRef: externalRef,
}) {
  const internalRef = useRef(null);
  const fileInputRef = externalRef || internalRef;
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) uploadFile(file);
  };

  const handleChange = (e) => {
    const file = e.target?.files?.[0];
    if (file) uploadFile(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Logo Source
        </span>
        <span className="text-[11px] text-zinc-500">PNG, JPG, SVG, WebP, PDF</span>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative rounded-xl border border-dashed p-4 text-center cursor-pointer transition-all ${
          isDragging
            ? "border-violet-400 bg-violet-500/10"
            : "border-white/[0.14] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/[0.25]"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".png,.jpg,.jpeg,.svg,.webp,.pdf,image/png,image/jpeg,image/svg+xml,image/webp,application/pdf"
          className="hidden"
          onChange={handleChange}
        />

        <div className="flex flex-col items-center gap-1.5">
          <div className="w-9 h-9 rounded-lg bg-violet-500/15 border border-violet-500/25 flex items-center justify-center text-violet-300">
            <Upload className="w-4 h-4" />
          </div>
          <p className="text-xs font-medium text-zinc-200">
            {isLoading ? "Processing logo..." : "Drop logo here or click to browse"}
          </p>
          <p className="text-[11px] text-zinc-500">Max 15 MB • Auto transparency preserved</p>
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div className="flex items-start gap-2 p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p>{error}</p>
            <button
              onClick={clearError}
              className="mt-1 text-[11px] underline text-rose-200 hover:text-white cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Active logo metadata */}
      {logo && (
        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08]">
          <div className="w-10 h-10 rounded-lg checkerboard-bg border border-white/[0.1] flex items-center justify-center overflow-hidden shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logo.objectUrl}
              alt={logo.name}
              className="w-8 h-8 object-contain"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <p className="text-xs font-medium text-zinc-100 truncate">{logo.name}</p>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            </div>
            <p className="text-[11px] text-zinc-400">
              {logo.width} × {logo.height}px • {formatFileSize(logo.size)}
            </p>
          </div>
        </div>
      )}

      {/* Sample logos */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
          <Sparkles className="w-3 h-3 text-violet-400" />
          <span>Quick Sample Logos</span>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {sampleLogos.map((sample, idx) => (
            <button
              key={sample.id}
              onClick={() => selectSampleLogo(idx)}
              className={`px-2 py-1.5 rounded-lg text-[11px] font-medium border transition flex items-center justify-center gap-1 cursor-pointer ${
                logo?.name === `${sample.name}.svg`
                  ? "bg-violet-500/20 border-violet-500/40 text-violet-200"
                  : "bg-white/[0.03] border-white/[0.07] text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.06]"
              }`}
            >
              <ImageIcon className="w-3 h-3 shrink-0" />
              <span className="truncate">{sample.name.split(" ")[0]}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
