import { EASINGS, seededRandom } from "./timelineManager";
import { renderAdvancedPreset } from "./advancedRenderers";

/**
 * Draws the configured background onto the target 2D canvas context.
 */
export function drawBackground(ctx, width, height, background) {
  ctx.clearRect(0, 0, width, height);
  if (!background || background.type === "transparent") {
    return;
  }

  if (background.type === "solid") {
    ctx.fillStyle = background.value || "#09090d";
    ctx.fillRect(0, 0, width, height);
    return;
  }

  if (background.type === "gradient" && Array.isArray(background.colors)) {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    const colors = background.colors;
    colors.forEach((col, idx) => {
      grad.addColorStop(idx / Math.max(colors.length - 1, 1), col);
    });
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }
}

/**
 * Computes fitted logo rectangle centered in the canvas with comfortable padding.
 */
export function getLogoDrawRect(logoWidth, logoHeight, canvasWidth, canvasHeight, paddingRatio = 0.22) {
  const maxW = canvasWidth * (1 - paddingRatio * 2);
  const maxH = canvasHeight * (1 - paddingRatio * 2);
  const scale = Math.min(maxW / logoWidth, maxH / logoHeight);
  const drawW = logoWidth * scale;
  const drawH = logoHeight * scale;
  const x = (canvasWidth - drawW) / 2;
  const y = (canvasHeight - drawH) / 2;
  return { x, y, width: drawW, height: drawH, cx: canvasWidth / 2, cy: canvasHeight / 2 };
}

// Reusable scratch canvas cache to avoid GC pressure during 60fps playback
const scratchCache = new Map();
function getScratchCanvas(key, w, h) {
  let entry = scratchCache.get(key);
  if (!entry || entry.width !== w || entry.height !== h) {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    entry = { canvas: c, ctx: c.getContext("2d"), width: w, height: h };
    scratchCache.set(key, entry);
  } else {
    entry.ctx.clearRect(0, 0, entry.canvas.width, entry.canvas.height);
  }
  return entry;
}

/**
 * Renders a single deterministic animation frame for any of the 30 presets.
 */
export function renderAnimationFrame({
  ctx,
  width,
  height,
  logoSource,
  presetId,
  progress,
  background,
  motionDirection = "left",
}) {
  drawBackground(ctx, width, height, background);
  if (!logoSource) return;

  const p = Math.min(Math.max(progress, 0), 1);
  const rect = getLogoDrawRect(logoSource.width, logoSource.height, width, height);
  const { x, y, width: dw, height: dh, cx, cy } = rect;

  ctx.save();

  switch (presetId) {
    // ========================
    // 1. PROFESSIONAL
    // ========================
    case "fade": {
      const e = EASINGS.power2Out(p);
      const s = 0.94 + 0.06 * e;
      ctx.globalAlpha = e;
      ctx.translate(cx, cy);
      ctx.scale(s, s);
      ctx.drawImage(logoSource, -dw / 2, -dh / 2, dw, dh);
      break;
    }

    case "zoom": {
      const e = EASINGS.power3Out(p);
      const s = 0.25 + 0.75 * e;
      ctx.globalAlpha = Math.min(1, p * 1.6);
      ctx.translate(cx, cy);
      ctx.scale(s, s);
      ctx.drawImage(logoSource, -dw / 2, -dh / 2, dw, dh);
      break;
    }

    case "slide": {
      const e = EASINGS.power3Out(p);
      const dist = Math.max(width, height) * 0.38 * (1 - e);
      let dx = 0;
      let dy = 0;
      if (motionDirection === "left") dx = -dist;
      else if (motionDirection === "right") dx = dist;
      else if (motionDirection === "up") dy = -dist;
      else dy = dist;

      ctx.globalAlpha = Math.min(1, p * 1.8);
      ctx.drawImage(logoSource, x + dx, y + dy, dw, dh);
      break;
    }

    case "clean-reveal": {
      const e = EASINGS.power2InOut(p);
      const revealW = dw * e;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y - 10, revealW, dh + 20);
      ctx.clip();
      ctx.drawImage(logoSource, x, y, dw, dh);
      ctx.restore();

      if (p > 0.02 && p < 0.98) {
        const edgeX = x + revealW;
        const grad = ctx.createLinearGradient(edgeX - 18, 0, edgeX + 4, 0);
        grad.addColorStop(0, "rgba(255,255,255,0)");
        grad.addColorStop(0.8, "rgba(255,255,255,0.65)");
        grad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(edgeX - 18, y - 8, 22, dh + 16);
      }
      break;
    }

    case "line-draw": {
      // Phase 1 (0..0.6): silhouette/wireframe sweep; Phase 2 (0.5..1): full color fill
      const wireP = Math.min(1, p / 0.6);
      const fillP = Math.max(0, (p - 0.45) / 0.55);
      const scratch = getScratchCanvas("line-draw", width, height);
      const sctx = scratch.ctx;

      // Draw tinted silhouette outline
      sctx.save();
      sctx.filter = "contrast(200%) brightness(160%) grayscale(100%)";
      sctx.drawImage(logoSource, x, y, dw, dh);
      sctx.restore();

      if (wireP < 1) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, dw * EASINGS.power2InOut(wireP), dh);
        ctx.clip();
        ctx.globalAlpha = 0.65 * (1 - fillP * 0.5);
        ctx.drawImage(scratch.canvas, 0, 0);
        ctx.restore();
      }

      if (fillP > 0) {
        ctx.globalAlpha = EASINGS.power2Out(fillP);
        ctx.drawImage(logoSource, x, y, dw, dh);
      }
      break;
    }

    // ========================
    // 2. MODERN
    // ========================
    case "glitch": {
      const settle = EASINGS.power3Out(p);
      const intensity = (1 - settle) * 1.2;
      const slices = 12;
      const sliceH = dh / slices;
      const srcSliceH = logoSource.height / slices;

      ctx.globalAlpha = Math.min(1, p * 2.2);

      for (let i = 0; i < slices; i++) {
        const rand = seededRandom(Math.floor(p * 24) * 31 + i * 7) - 0.5;
        const offsetX = Math.abs(rand) > 0.22 ? rand * width * 0.14 * intensity : 0;
        const sy = i * srcSliceH;
        const dy = y + i * sliceH;

        ctx.drawImage(logoSource, 0, sy, logoSource.width, srcSliceH, x + offsetX, dy, dw, sliceH + 0.5);
      }

      if (intensity > 0.15) {
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = 0.35 * intensity;
        ctx.drawImage(logoSource, x - 12 * intensity, y, dw, dh);
        ctx.drawImage(logoSource, x + 12 * intensity, y, dw, dh);
      }
      break;
    }

    case "neon": {
      const e = EASINGS.power2Out(p);
      const pulse = Math.sin(p * Math.PI * 3) * 0.5 + 0.5;
      ctx.globalAlpha = Math.min(1, p * 1.5);
      ctx.shadowColor = p < 0.6 ? "#22d3ee" : "#c084fc";
      ctx.shadowBlur = (10 + 38 * pulse) * (1 - p * 0.35);
      ctx.drawImage(logoSource, x, y, dw, dh);

      // Double bloom pass
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 14 * (1 - p * 0.5);
      ctx.globalAlpha = e;
      ctx.drawImage(logoSource, x, y, dw, dh);
      break;
    }

    case "rgb-split": {
      const e = EASINGS.power3Out(p);
      const split = (1 - e) * Math.max(width, height) * 0.045;
      const scratchR = getScratchCanvas("rgb-r", dw, dh);
      const scratchB = getScratchCanvas("rgb-b", dw, dh);

      // Tint red channel
      scratchR.ctx.drawImage(logoSource, 0, 0, dw, dh);
      scratchR.ctx.globalCompositeOperation = "source-atop";
      scratchR.ctx.fillStyle = "rgba(255, 40, 90, 0.85)";
      scratchR.ctx.fillRect(0, 0, dw, dh);
      scratchR.ctx.globalCompositeOperation = "source-over";

      // Tint cyan/blue channel
      scratchB.ctx.drawImage(logoSource, 0, 0, dw, dh);
      scratchB.ctx.globalCompositeOperation = "source-atop";
      scratchB.ctx.fillStyle = "rgba(0, 230, 255, 0.85)";
      scratchB.ctx.fillRect(0, 0, dw, dh);
      scratchB.ctx.globalCompositeOperation = "source-over";

      ctx.globalAlpha = Math.min(1, p * 1.8) * (1 - e * 0.65);
      ctx.drawImage(scratchR.canvas, x - split, y - split * 0.3);
      ctx.drawImage(scratchB.canvas, x + split, y + split * 0.3);

      ctx.globalAlpha = e;
      ctx.drawImage(logoSource, x, y, dw, dh);
      break;
    }

    case "morph": {
      const e = EASINGS.elasticOut(p);
      const sx = 0.4 + 0.6 * e;
      const sy = 1.65 - 0.65 * e;
      ctx.globalAlpha = Math.min(1, p * 2.5);
      ctx.translate(cx, cy);
      ctx.scale(sx, sy);
      ctx.drawImage(logoSource, -dw / 2, -dh / 2, dw, dh);
      break;
    }

    case "blur-reveal": {
      const e = EASINGS.power3Out(p);
      const blurPx = (1 - e) * 32;
      ctx.globalAlpha = Math.min(1, p * 1.6);
      ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
      const s = 1.12 - 0.12 * e;
      ctx.translate(cx, cy);
      ctx.scale(s, s);
      ctx.drawImage(logoSource, -dw / 2, -dh / 2, dw, dh);
      ctx.filter = "none";
      break;
    }

    // ========================
    // 3. CINEMATIC
    // ========================
    case "golden-reveal": {
      const e = EASINGS.power2Out(p);
      ctx.globalAlpha = e;
      ctx.drawImage(logoSource, x, y, dw, dh);

      // Diagonal golden shimmer sweep
      const sweepX = x - dw * 0.4 + dw * 1.8 * p;
      const scratch = getScratchCanvas("gold", dw, dh);
      scratch.ctx.drawImage(logoSource, 0, 0, dw, dh);
      scratch.ctx.globalCompositeOperation = "source-in";
      const grad = scratch.ctx.createLinearGradient(sweepX - x - 60, 0, sweepX - x + 60, dh);
      grad.addColorStop(0, "rgba(251, 191, 36, 0)");
      grad.addColorStop(0.5, "rgba(253, 224, 71, 0.85)");
      grad.addColorStop(1, "rgba(245, 158, 11, 0)");
      scratch.ctx.fillStyle = grad;
      scratch.ctx.fillRect(0, 0, dw, dh);
      scratch.ctx.globalCompositeOperation = "source-over";

      ctx.drawImage(scratch.canvas, x, y);

      // Specular glints
      for (let i = 0; i < 8; i++) {
        const gp = (p * 1.5 - i * 0.1);
        if (gp > 0 && gp < 1) {
          const gx = x + seededRandom(i + 10) * dw;
          const gy = y + seededRandom(i + 50) * dh;
          const r = Math.sin(gp * Math.PI) * 10;
          ctx.fillStyle = `rgba(254, 240, 138, ${Math.sin(gp * Math.PI) * 0.9})`;
          ctx.beginPath();
          ctx.arc(gx, gy, r * 0.35, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }

    case "smoke": {
      const logoAlpha = EASINGS.power2Out(Math.max(0, (p - 0.15) / 0.85));
      ctx.globalAlpha = logoAlpha;
      ctx.drawImage(logoSource, x, y, dw, dh);

      // Volumetric smoke puffs parting outward
      const puffs = 24;
      for (let i = 0; i < puffs; i++) {
        const angle = seededRandom(i * 3) * Math.PI * 2;
        const speed = 0.4 + seededRandom(i * 7) * 0.8;
        const spread = p * Math.max(dw, dh) * 0.85 * speed;
        const px = cx + Math.cos(angle) * spread;
        const py = cy + Math.sin(angle) * spread - p * 35;
        const radius = (0.18 + seededRandom(i * 11) * 0.22) * Math.max(dw, dh) * (0.7 + p * 0.8);
        const alpha = Math.sin(p * Math.PI) * 0.32 * (1 - p * 0.4);

        const grad = ctx.createRadialGradient(px, py, 0, px, py, radius);
        grad.addColorStop(0, `rgba(203, 213, 225, ${alpha})`);
        grad.addColorStop(0.5, `rgba(148, 163, 184, ${alpha * 0.5})`);
        grad.addColorStop(1, "rgba(100, 116, 139, 0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case "fire": {
      const logoAlpha = EASINGS.power3Out(Math.max(0, (p - 0.12) / 0.88));
      ctx.save();
      ctx.globalAlpha = logoAlpha;
      ctx.shadowColor = `rgba(249, 115, 22, ${(1 - p * 0.6) * 0.9})`;
      ctx.shadowBlur = 34 * (1 - p * 0.5);
      ctx.drawImage(logoSource, x, y, dw, dh);
      ctx.restore();

      // Blazing rising embers & flame tongues
      const embers = 42;
      for (let i = 0; i < embers; i++) {
        const life = (p * 1.4 - seededRandom(i * 5) * 0.45);
        if (life > 0 && life < 1) {
          const ex = x + seededRandom(i * 13) * dw + Math.sin(life * 8 + i) * 16;
          const ey = y + dh * 0.85 - life * dh * 1.15;
          const size = (1 - life) * (6 + seededRandom(i * 19) * 12);
          const alpha = Math.sin(life * Math.PI) * 0.85;

          const grad = ctx.createRadialGradient(ex, ey, 0, ex, ey, size);
          grad.addColorStop(0, `rgba(254, 240, 138, ${alpha})`);
          grad.addColorStop(0.4, `rgba(249, 115, 22, ${alpha * 0.85})`);
          grad.addColorStop(1, "rgba(220, 38, 38, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(ex, ey, size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }

    case "light-streak": {
      const e = EASINGS.power2Out(p);
      ctx.globalAlpha = Math.min(1, p * 1.5);
      ctx.drawImage(logoSource, x, y, dw, dh);

      // Anamorphic lens flare sweeping across
      const flareX = width * (-0.2 + 1.4 * p);
      const flareAlpha = Math.sin(p * Math.PI) * 0.9;
      const grad = ctx.createLinearGradient(flareX - width * 0.35, cy, flareX + width * 0.35, cy);
      grad.addColorStop(0, "rgba(56, 189, 248, 0)");
      grad.addColorStop(0.45, `rgba(56, 189, 248, ${flareAlpha * 0.4})`);
      grad.addColorStop(0.5, `rgba(255, 255, 255, ${flareAlpha})`);
      grad.addColorStop(0.55, `rgba(192, 132, 252, ${flareAlpha * 0.4})`);
      grad.addColorStop(1, "rgba(56, 189, 248, 0)");

      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = grad;
      ctx.fillRect(0, cy - 6, width, 12);

      // Core flare orb
      const orb = ctx.createRadialGradient(flareX, cy, 0, flareX, cy, Math.max(dw, dh) * 0.35);
      orb.addColorStop(0, `rgba(255, 255, 255, ${flareAlpha * 0.85})`);
      orb.addColorStop(0.3, `rgba(56, 189, 248, ${flareAlpha * 0.35})`);
      orb.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = orb;
      ctx.beginPath();
      ctx.arc(flareX, cy, Math.max(dw, dh) * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = e;
      break;
    }

    case "shatter": {
      const e = EASINGS.power3Out(p);
      const grid = 6;
      const tileW = dw / grid;
      const tileH = dh / grid;
      const srcW = logoSource.width / grid;
      const srcH = logoSource.height / grid;

      for (let gx = 0; gx < grid; gx++) {
        for (let gy = 0; gy < grid; gy++) {
          const idx = gx * grid + gy;
          const rx = (seededRandom(idx * 3 + 1) - 0.5) * width * 0.9;
          const ry = (seededRandom(idx * 3 + 2) - 0.5) * height * 0.9;
          const rot = (seededRandom(idx * 3 + 3) - 0.5) * Math.PI * 2.5;

          const curX = x + gx * tileW + tileW / 2 + rx * (1 - e);
          const curY = y + gy * tileH + tileH / 2 + ry * (1 - e);
          const curRot = rot * (1 - e);

          ctx.save();
          ctx.globalAlpha = Math.min(1, p * 1.8);
          ctx.translate(curX, curY);
          ctx.rotate(curRot);
          ctx.drawImage(
            logoSource,
            gx * srcW,
            gy * srcH,
            srcW,
            srcH,
            -tileW / 2,
            -tileH / 2,
            tileW + 0.6,
            tileH + 0.6
          );
          ctx.restore();
        }
      }
      break;
    }

    // ========================
    // 4. MOTION
    // ========================
    case "spin": {
      const e = EASINGS.backOut(p);
      const angle = (1 - EASINGS.power3Out(p)) * Math.PI * 2;
      const scale = 0.35 + 0.65 * Math.min(1.08, e);
      ctx.globalAlpha = Math.min(1, p * 2);
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.scale(scale, scale);
      ctx.drawImage(logoSource, -dw / 2, -dh / 2, dw, dh);
      break;
    }

    case "bounce": {
      const e = EASINGS.bounceOut(p);
      const startY = -dh - height * 0.25;
      const curY = startY + (y - startY) * e;
      ctx.globalAlpha = Math.min(1, p * 3);
      ctx.drawImage(logoSource, x, curY, dw, dh);
      break;
    }

    case "elastic": {
      const e = EASINGS.elasticOut(p);
      const scale = 0.2 + 0.8 * e;
      ctx.globalAlpha = Math.min(1, p * 3);
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);
      ctx.drawImage(logoSource, -dw / 2, -dh / 2, dw, dh);
      break;
    }

    case "wave": {
      const settle = EASINGS.power2Out(p);
      const slices = 28;
      const sliceH = dh / slices;
      const srcH = logoSource.height / slices;
      ctx.globalAlpha = Math.min(1, p * 2);

      for (let i = 0; i < slices; i++) {
        const wave = Math.sin(p * Math.PI * 5 + i * 0.45) * (1 - settle) * width * 0.08;
        ctx.drawImage(
          logoSource,
          0,
          i * srcH,
          logoSource.width,
          srcH,
          x + wave,
          y + i * sliceH,
          dw,
          sliceH + 0.6
        );
      }
      break;
    }

    case "liquid": {
      const settle = EASINGS.power3Out(p);
      const slices = 32;
      const sliceH = dh / slices;
      const srcH = logoSource.height / slices;
      ctx.globalAlpha = Math.min(1, p * 1.8);

      for (let i = 0; i < slices; i++) {
        const wobbleX = Math.sin(p * 12 + i * 0.35) * (1 - settle) * dw * 0.14;
        const stretchW = 1 + Math.cos(p * 10 + i * 0.25) * (1 - settle) * 0.22;
        const w = dw * stretchW;
        ctx.drawImage(
          logoSource,
          0,
          i * srcH,
          logoSource.width,
          srcH,
          cx - w / 2 + wobbleX,
          y + i * sliceH,
          w,
          sliceH + 0.8
        );
      }
      break;
    }

    // ========================
    // 5. MINIMAL
    // ========================
    case "scale": {
      const e = EASINGS.power3Out(p);
      const s = 0.7 + 0.3 * e;
      ctx.globalAlpha = e;
      ctx.translate(cx, cy);
      ctx.scale(s, s);
      ctx.drawImage(logoSource, -dw / 2, -dh / 2, dw, dh);
      break;
    }

    case "opacity": {
      ctx.globalAlpha = EASINGS.sineInOut(p);
      ctx.drawImage(logoSource, x, y, dw, dh);
      break;
    }

    case "mask-reveal": {
      const e = EASINGS.power3Out(p);
      const maxR = Math.hypot(dw, dh) * 0.56;
      ctx.beginPath();
      ctx.arc(cx, cy, maxR * e, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(logoSource, x, y, dw, dh);
      break;
    }

    case "outline": {
      const e = EASINGS.power2InOut(p);
      ctx.save();
      ctx.globalAlpha = 0.4 + 0.6 * e;
      ctx.strokeStyle = "rgba(255,255,255,0.65)";
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 10 * (1 - e), y - 10 * (1 - e), dw + 20 * (1 - e), dh + 20 * (1 - e));
      ctx.restore();

      ctx.globalAlpha = Math.max(0, (p - 0.2) / 0.8);
      ctx.drawImage(logoSource, x, y, dw, dh);
      break;
    }

    case "floating": {
      const e = EASINGS.power2Out(Math.min(1, p * 2));
      const floatY = Math.sin(p * Math.PI * 2.5) * 14 * (1 - p * 0.35);
      ctx.globalAlpha = e;

      // Soft ground shadow
      ctx.save();
      const shadowScale = 1 - floatY / 120;
      ctx.fillStyle = "rgba(0,0,0,0.28)";
      ctx.beginPath();
      ctx.ellipse(cx, y + dh + 22, dw * 0.32 * shadowScale, 8 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.drawImage(logoSource, x, y + floatY, dw, dh);
      break;
    }

    // ========================
    // 6. CREATIVE
    // ========================
    case "particle": {
      const e = EASINGS.power3Out(p);
      const logoAlpha = Math.max(0, (p - 0.38) / 0.62);
      ctx.globalAlpha = EASINGS.power2Out(logoAlpha);
      ctx.drawImage(logoSource, x, y, dw, dh);

      const count = 85;
      for (let i = 0; i < count; i++) {
        const angle = seededRandom(i * 4 + 1) * Math.PI * 2;
        const dist = (0.35 + seededRandom(i * 4 + 2) * 0.55) * Math.max(width, height) * 0.5;
        const targetX = x + seededRandom(i * 4 + 3) * dw;
        const targetY = y + seededRandom(i * 4 + 4) * dh;
        const startX = cx + Math.cos(angle) * dist;
        const startY = cy + Math.sin(angle) * dist;

        const px = startX + (targetX - startX) * e;
        const py = startY + (targetY - startY) * e;
        const size = (2 + seededRandom(i * 9) * 3.5) * (1 - logoAlpha * 0.75);
        const alpha = (1 - logoAlpha * 0.9) * Math.min(1, p * 3);

        ctx.fillStyle = i % 2 === 0 ? `rgba(192, 132, 252, ${alpha})` : `rgba(56, 189, 248, ${alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, size, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case "pixel-reveal": {
      const e = EASINGS.power2Out(p);
      const blockSize = Math.max(1, Math.round((1 - e) * 32) + 1);
      const tinyW = Math.max(2, Math.round(dw / blockSize));
      const tinyH = Math.max(2, Math.round(dh / blockSize));
      const scratch = getScratchCanvas("pixel", tinyW, tinyH);
      scratch.ctx.drawImage(logoSource, 0, 0, tinyW, tinyH);

      ctx.globalAlpha = Math.min(1, p * 2.2);
      ctx.imageSmoothingEnabled = blockSize <= 2;
      ctx.drawImage(scratch.canvas, 0, 0, tinyW, tinyH, x, y, dw, dh);
      ctx.imageSmoothingEnabled = true;
      break;
    }

    case "3d-flip": {
      const e = EASINGS.power3Out(p);
      const angle = (1 - e) * Math.PI;
      const scaleX = Math.max(0.04, Math.abs(Math.cos(angle)));
      ctx.globalAlpha = Math.min(1, p * 2.2);
      ctx.translate(cx, cy);
      ctx.scale(scaleX, 1);
      ctx.drawImage(logoSource, -dw / 2, -dh / 2, dw, dh);
      break;
    }

    case "flash": {
      const logoP = EASINGS.power2Out(Math.min(1, p / 0.7));
      ctx.globalAlpha = logoP;
      ctx.drawImage(logoSource, x, y, dw, dh);

      if (p < 0.55) {
        const flashIntensity = Math.sin((p / 0.55) * Math.PI);
        ctx.fillStyle = `rgba(255, 255, 255, ${flashIntensity * 0.75})`;
        ctx.fillRect(0, 0, width, height);
      }
      break;
    }

    case "energy-reveal": {
      const e = EASINGS.power3Out(p);
      ctx.globalAlpha = e;
      const s = 0.8 + 0.2 * e;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(s, s);
      ctx.drawImage(logoSource, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();

      // Orbital plasma rings
      for (let r = 0; r < 3; r++) {
        const rp = Math.max(0, Math.min(1, p * 1.3 - r * 0.12));
        const radius = Math.max(dw, dh) * (0.65 - rp * 0.22 + r * 0.08);
        const alpha = Math.sin(rp * Math.PI) * 0.75;
        ctx.strokeStyle = r === 0 ? `rgba(236, 72, 153, ${alpha})` : `rgba(56, 189, 248, ${alpha})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, rp * Math.PI * 2, rp * Math.PI * 2 + Math.PI * 1.3);
        ctx.stroke();
      }
      break;
    }

    default: {
      const handled = renderAdvancedPreset({
        ctx,
        width,
        height,
        logoSource,
        presetId,
        p,
        rect,
        getScratchCanvas,
      });
      if (!handled) {
        ctx.globalAlpha = p;
        ctx.drawImage(logoSource, x, y, dw, dh);
      }
      break;
    }
  }

  ctx.restore();
}
