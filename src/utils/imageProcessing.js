import { MAX_IMAGE_DIMENSION } from "./fileValidation";

export const SAMPLE_LOGOS = [
  {
    id: "nexus",
    name: "Nexus Prism",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="512" height="512">
      <defs>
        <linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#8b5cf6"/>
          <stop offset="50%" stop-color="#06b6d4"/>
          <stop offset="100%" stop-color="#3b82f6"/>
        </linearGradient>
        <linearGradient id="g2" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#ec4899"/>
          <stop offset="100%" stop-color="#8b5cf6"/>
        </linearGradient>
      </defs>
      <polygon points="120,22 212,75 212,165 120,218 28,165 28,75" fill="none" stroke="url(#g1)" stroke-width="14" stroke-linejoin="round"/>
      <polygon points="120,56 176,88 176,152 120,184 64,152 64,88" fill="url(#g2)" opacity="0.9"/>
      <polygon points="120,56 176,88 120,120 64,88" fill="#ffffff" opacity="0.28"/>
      <circle cx="120" cy="120" r="18" fill="#ffffff"/>
    </svg>`,
  },
  {
    id: "apex",
    name: "Apex Wave",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="512" height="512">
      <defs>
        <linearGradient id="ag1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f59e0b"/>
          <stop offset="100%" stop-color="#ef4444"/>
        </linearGradient>
      </defs>
      <circle cx="120" cy="120" r="94" fill="url(#ag1)"/>
      <path d="M55 150 L105 68 L138 122 L158 92 L188 150 Z" fill="#ffffff"/>
      <path d="M52 164 Q120 192 188 164" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: "vortex",
    name: "Vortex Labs",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="512" height="512">
      <defs>
        <linearGradient id="vg1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#10b981"/>
          <stop offset="100%" stop-color="#06b6d4"/>
        </linearGradient>
      </defs>
      <rect x="36" y="36" width="168" height="168" rx="42" fill="url(#vg1)"/>
      <path d="M78 82 L120 166 L162 82" fill="none" stroke="#09090d" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="120" cy="82" r="12" fill="#ffffff"/>
    </svg>`,
  },
];

export function loadImageFromUrl(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to decode image."));
    img.src = url;
  });
}

export async function processLogoFile(file) {
  const isSvg = file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg");
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

  if (isPdf) {
    // Attempt lightweight PDF vector/embedded preview or inform user cleanly
    throw new Error(
      "PDF detected: browser-native vector PDF conversion requires a rasterized SVG or PNG/WebP export. Please export page 1 as SVG or PNG and re-upload."
    );
  }

  let objectUrl = "";
  if (isSvg) {
    const text = await file.text();
    // Ensure SVG has explicit width/height for consistent high-DPI canvas rasterization
    const parser = new DOMParser();
    const doc = parser.parseFromString(text, "image/svg+xml");
    const svgEl = doc.querySelector("svg");
    if (!svgEl) {
      throw new Error("Invalid SVG file.");
    }
    if (!svgEl.getAttribute("width")) svgEl.setAttribute("width", "1024");
    if (!svgEl.getAttribute("height")) svgEl.setAttribute("height", "1024");
    const serialized = new XMLSerializer().serializeToString(svgEl);
    const blob = new Blob([serialized], { type: "image/svg+xml;charset=utf-8" });
    objectUrl = URL.createObjectURL(blob);
  } else {
    objectUrl = URL.createObjectURL(file);
  }

  const img = await loadImageFromUrl(objectUrl);

  let width = img.naturalWidth || img.width || 512;
  let height = img.naturalHeight || img.height || 512;

  if (width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION) {
    const ratio = Math.min(MAX_IMAGE_DIMENSION / width, MAX_IMAGE_DIMENSION / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }

  // Normalize onto an offscreen canvas to guarantee crisp rendering & fast pixel sampling
  const offscreen = document.createElement("canvas");
  offscreen.width = width;
  offscreen.height = height;
  const ctx = offscreen.getContext("2d");
  ctx.drawImage(img, 0, 0, width, height);

  return {
    name: file.name,
    type: file.type || (isSvg ? "image/svg+xml" : "image/png"),
    size: file.size,
    width,
    height,
    objectUrl,
    image: img,
    normalizedCanvas: offscreen,
  };
}

export async function loadSampleLogo(sample) {
  const blob = new Blob([sample.svg], { type: "image/svg+xml;charset=utf-8" });
  const objectUrl = URL.createObjectURL(blob);
  const img = await loadImageFromUrl(objectUrl);

  const offscreen = document.createElement("canvas");
  offscreen.width = 512;
  offscreen.height = 512;
  const ctx = offscreen.getContext("2d");
  ctx.drawImage(img, 0, 0, 512, 512);

  return {
    name: `${sample.name}.svg`,
    type: "image/svg+xml",
    size: sample.svg.length,
    width: 512,
    height: 512,
    objectUrl,
    image: img,
    normalizedCanvas: offscreen,
    isSample: true,
  };
}
