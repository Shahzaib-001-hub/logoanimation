import { renderPresetAtTime } from "./animationEngine";
import { sanitizeFilename } from "../utils/formatHelpers";

let ffmpegInstance = null;

function loadScriptOnce(src) {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") {
      reject(new Error("FFmpeg can only run in the browser."));
      return;
    }
    if (window.FFmpegWASM?.FFmpeg) {
      resolve();
      return;
    }
    const existing = document.querySelector(`script[data-ffmpeg-src="${src}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("Failed to load FFmpeg script.")));
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.dataset.ffmpegSrc = src;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(script);
  });
}

async function toBlobURL(url, mimeType) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url} (${response.status})`);
  }
  const buf = await response.arrayBuffer();
  const blob = new Blob([buf], { type: mimeType });
  return URL.createObjectURL(blob);
}

async function getFFmpeg(onStatus) {
  if (ffmpegInstance) return ffmpegInstance;

  onStatus?.("Loading FFmpeg.wasm encoder...");
  await loadScriptOnce("/ffmpeg/ffmpeg.js");

  const FFmpegCtor = window.FFmpegWASM?.FFmpeg;
  if (!FFmpegCtor) {
    throw new Error("FFmpegWASM failed to initialize in browser.");
  }

  const ffmpeg = new FFmpegCtor();
  const baseURL = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd";

  await ffmpeg.load({
    coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, "text/javascript"),
    wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, "application/wasm"),
  });

  ffmpegInstance = ffmpeg;
  return ffmpegInstance;
}

export function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Exports a static frame as PNG, JPG, or Transparent PNG.
 */
export async function exportStaticImage({
  format, // "png" | "jpg" | "transparent-png"
  width,
  height,
  logoSource,
  presetId,
  progress = 1,
  direction = "normal",
  background,
  motionDirection = "left",
  fileName = "logo",
}) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  let effectiveBg = background;
  if (format === "transparent-png") {
    effectiveBg = { type: "transparent", value: "transparent" };
  } else if (format === "jpg" && (!background || background.type === "transparent")) {
    // JPG has no alpha channel; default to solid dark studio background
    effectiveBg = { type: "solid", value: "#09090d" };
  }

  renderPresetAtTime({
    ctx,
    width,
    height,
    logoSource,
    presetId,
    rawProgress: progress,
    direction,
    background: effectiveBg,
    motionDirection,
  });

  const mime = format === "jpg" ? "image/jpeg" : "image/png";
  const ext = format === "jpg" ? "jpg" : "png";
  const quality = format === "jpg" ? 0.95 : 1;

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Canvas failed to generate image blob."));
          return;
        }
        const outName = `${sanitizeFilename(fileName)}-${presetId}-${width}x${height}.${ext}`;
        triggerDownload(blob, outName);
        resolve({ filename: outName, size: blob.size });
      },
      mime,
      quality
    );
  });
}

/**
 * Exports an animated MP4 or GIF using offscreen frame rendering + FFmpeg.wasm.
 */
export async function exportAnimatedVideo({
  format, // "mp4" | "gif"
  width,
  height,
  durationMs,
  speed = 1,
  fps = 30,
  logoSource,
  presetId,
  direction = "normal",
  background,
  motionDirection = "left",
  fileName = "logo",
  onProgress,
  onStatus,
}) {
  const effectiveDurationSec = Math.max(0.5, durationMs / 1000 / speed);
  const effectiveFps = format === "gif" ? Math.min(fps, 20) : fps;
  const totalFrames = Math.max(12, Math.round(effectiveDurationSec * effectiveFps));

  // Ensure even dimensions for H.264 MP4 encoding
  const outW = width % 2 === 0 ? width : width - 1;
  const outH = height % 2 === 0 ? height : height - 1;

  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext("2d");

  const effectiveBg =
    format === "mp4" && (!background || background.type === "transparent")
      ? { type: "solid", value: "#09090d" }
      : background;

  const ffmpeg = await getFFmpeg(onStatus);

  onStatus?.(`Rendering ${totalFrames} frames...`);
  const frameNames = [];

  for (let i = 0; i < totalFrames; i++) {
    const rawProgress = i / Math.max(1, totalFrames - 1);
    renderPresetAtTime({
      ctx,
      width: outW,
      height: outH,
      logoSource,
      presetId,
      rawProgress,
      direction,
      background: effectiveBg,
      motionDirection,
    });

    const blob = await new Promise((res) => canvas.toBlob(res, "image/png"));
    const buf = new Uint8Array(await blob.arrayBuffer());
    const name = `frame_${String(i).padStart(4, "0")}.png`;
    await ffmpeg.writeFile(name, buf);
    frameNames.push(name);
    onProgress?.(Math.round(((i + 1) / totalFrames) * 65));
  }

  onStatus?.(`Encoding ${format.toUpperCase()}...`);
  const outFile = `output.${format}`;

  if (format === "mp4") {
    await ffmpeg.exec([
      "-framerate",
      String(effectiveFps),
      "-i",
      "frame_%04d.png",
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-preset",
      "fast",
      "-crf",
      "18",
      outFile,
    ]);
  } else {
    // High-quality palette-generated GIF
    await ffmpeg.exec([
      "-framerate",
      String(effectiveFps),
      "-i",
      "frame_%04d.png",
      "-vf",
      "split[s0][s1];[s0]palettegen=reserve_transparent=on:transparency_color=ffffff[p];[s1][p]paletteuse",
      outFile,
    ]);
  }

  onProgress?.(95);
  const data = await ffmpeg.readFile(outFile);
  const mime = format === "mp4" ? "video/mp4" : "image/gif";
  const outBlob = new Blob([data.buffer], { type: mime });
  const outName = `${sanitizeFilename(fileName)}-${presetId}-${outW}x${outH}.${format}`;
  triggerDownload(outBlob, outName);

  // Clean up virtual FS files to release memory
  for (const name of frameNames) {
    try {
      await ffmpeg.deleteFile(name);
    } catch {}
  }
  try {
    await ffmpeg.deleteFile(outFile);
  } catch {}

  onProgress?.(100);
  return { filename: outName, size: outBlob.size };
}
