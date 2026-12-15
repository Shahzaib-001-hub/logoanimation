import { EASINGS, seededRandom } from "./timelineManager";

// Helper: draw masked specular sweep across logo silhouette
function drawLogoSweep({ ctx, logoSource, x, y, dw, dh, p, colorStops, angleOffset = 0.35, getScratchCanvas, key }) {
  const scratch = getScratchCanvas(key, dw, dh);
  scratch.ctx.drawImage(logoSource, 0, 0, dw, dh);
  scratch.ctx.globalCompositeOperation = "source-in";

  const sweepX = -dw * 0.4 + dw * 1.8 * p;
  const grad = scratch.ctx.createLinearGradient(sweepX - 75, 0, sweepX + 75, dh * angleOffset);
  colorStops.forEach(([stop, color]) => grad.addColorStop(stop, color));

  scratch.ctx.fillStyle = grad;
  scratch.ctx.fillRect(0, 0, dw, dh);
  scratch.ctx.globalCompositeOperation = "source-over";
  ctx.drawImage(scratch.canvas, x, y);
}

// Helper: draw 4-point diamond/star sparkle
function drawStarSparkle(ctx, sx, sy, radius, color) {
  if (radius <= 0.5) return;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    ctx.lineTo(Math.cos(angle + Math.PI / 4) * radius * 0.22, Math.sin(angle + Math.PI / 4) * radius * 0.22);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function renderAdvancedPreset({
  ctx,
  width,
  height,
  logoSource,
  presetId,
  p,
  rect,
  getScratchCanvas,
}) {
  const { x, y, width: dw, height: dh, cx, cy } = rect;

  switch (presetId) {
    // =====================================================
    // 7. CINEMATIC & VFX (10)
    // =====================================================
    case "cinematic-particle-explosion": {
      const e = EASINGS.power3Out(p);
      const logoAlpha = Math.max(0, (p - 0.22) / 0.78);
      ctx.globalAlpha = EASINGS.power2Out(logoAlpha);
      ctx.save();
      ctx.translate(cx, cy);
      const s = 0.75 + 0.25 * e;
      ctx.scale(s, s);
      ctx.drawImage(logoSource, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();

      // Shockwave ring
      if (p < 0.7) {
        const rp = p / 0.7;
        ctx.strokeStyle = `rgba(251, 146, 60, ${(1 - rp) * 0.7})`;
        ctx.lineWidth = 5 * (1 - rp) + 1;
        ctx.beginPath();
        ctx.arc(cx, cy, rp * Math.max(width, height) * 0.45, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 100 explosion particles
      for (let i = 0; i < 100; i++) {
        const ang = seededRandom(i * 3 + 1) * Math.PI * 2;
        const speed = 0.3 + seededRandom(i * 3 + 2) * 0.7;
        const dist = EASINGS.power2Out(p) * Math.max(width, height) * 0.55 * speed;
        const px = cx + Math.cos(ang) * dist;
        const py = cy + Math.sin(ang) * dist;
        const alpha = (1 - p) * 0.9;
        ctx.fillStyle = i % 3 === 0 ? `rgba(254, 240, 138, ${alpha})` : `rgba(249, 115, 22, ${alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, (1 - p * 0.7) * (2 + seededRandom(i * 7) * 4), 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }

    case "volumetric-smoke-reveal": {
      const logoAlpha = EASINGS.power2Out(Math.max(0, (p - 0.18) / 0.82));
      ctx.globalAlpha = logoAlpha;
      ctx.drawImage(logoSource, x, y, dw, dh);

      for (let i = 0; i < 32; i++) {
        const ang = seededRandom(i * 5) * Math.PI * 2;
        const spread = p * Math.max(dw, dh) * (0.45 + seededRandom(i * 7) * 0.65);
        const px = cx + Math.cos(ang) * spread;
        const py = cy + Math.sin(ang) * spread - p * 45;
        const rad = (0.2 + seededRandom(i * 11) * 0.25) * Math.max(dw, dh) * (0.6 + p * 0.9);
        const alpha = Math.sin(p * Math.PI) * 0.28;
        const grad = ctx.createRadialGradient(px, py, 0, px, py, rad);
        grad.addColorStop(0, `rgba(226, 232, 240, ${alpha})`);
        grad.addColorStop(0.55, `rgba(148, 163, 184, ${alpha * 0.45})`);
        grad.addColorStop(1, "rgba(71, 85, 105, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }

    case "fire-ignition-reveal": {
      const e = EASINGS.power3Out(Math.max(0, (p - 0.15) / 0.85));
      ctx.save();
      ctx.globalAlpha = e;
      ctx.shadowColor = `rgba(239, 68, 68, ${(1 - p * 0.5) * 0.95})`;
      ctx.shadowBlur = 40 * (1 - p * 0.4);
      ctx.drawImage(logoSource, x, y, dw, dh);
      ctx.restore();

      for (let i = 0; i < 55; i++) {
        const life = (p * 1.5 - seededRandom(i * 3) * 0.5);
        if (life > 0 && life < 1) {
          const ex = x + seededRandom(i * 9) * dw + Math.sin(life * 10 + i) * 18;
          const ey = y + dh - life * dh * 1.35;
          const rad = (1 - life) * (8 + seededRandom(i * 13) * 14);
          const alpha = Math.sin(life * Math.PI) * 0.9;
          const grad = ctx.createRadialGradient(ex, ey, 0, ex, ey, rad);
          grad.addColorStop(0, `rgba(254, 249, 195, ${alpha})`);
          grad.addColorStop(0.45, `rgba(249, 115, 22, ${alpha * 0.85})`);
          grad.addColorStop(1, "rgba(185, 28, 28, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(ex, ey, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      return true;
    }

    case "liquid-metal-reveal":
    case "liquid-chrome-flow": {
      const settle = EASINGS.power3Out(p);
      const slices = 34;
      const sliceH = dh / slices;
      const srcH = logoSource.height / slices;
      ctx.globalAlpha = Math.min(1, p * 1.8);

      for (let i = 0; i < slices; i++) {
        const wave = Math.sin(p * 11 + i * 0.38) * (1 - settle) * dw * 0.16;
        const scaleX = 1 + Math.cos(p * 9 + i * 0.25) * (1 - settle) * 0.2;
        const w = dw * scaleX;
        ctx.drawImage(logoSource, 0, i * srcH, logoSource.width, srcH, cx - w / 2 + wave, y + i * sliceH, w, sliceH + 0.8);
      }

      drawLogoSweep({
        ctx,
        logoSource,
        x,
        y,
        dw,
        dh,
        p,
        getScratchCanvas,
        key: "liq-metal",
        colorStops: [
          [0, "rgba(255,255,255,0)"],
          [0.5, "rgba(226,232,240,0.75)"],
          [1, "rgba(255,255,255,0)"],
        ],
      });
      return true;
    }

    case "molten-gold-reveal": {
      const e = EASINGS.power2InOut(p);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y + dh * (1 - e), dw, dh * e);
      ctx.clip();
      ctx.drawImage(logoSource, x, y, dw, dh);
      ctx.restore();

      drawLogoSweep({
        ctx,
        logoSource,
        x,
        y,
        dw,
        dh,
        p,
        getScratchCanvas,
        key: "molten-gold",
        colorStops: [
          [0, "rgba(245,158,11,0)"],
          [0.45, "rgba(251,191,36,0.85)"],
          [0.55, "rgba(254,240,138,0.95)"],
          [1, "rgba(217,119,6,0)"],
        ],
      });
      return true;
    }

    case "energy-beam-reveal": {
      const e = EASINGS.power3Out(p);
      ctx.globalAlpha = Math.max(0, (p - 0.2) / 0.8);
      ctx.drawImage(logoSource, x, y, dw, dh);

      const beamAlpha = Math.sin(p * Math.PI);
      const offset = (1 - e) * width * 0.5;
      ctx.globalCompositeOperation = "screen";
      [cx - offset, cx + offset].forEach((bx) => {
        const g = ctx.createLinearGradient(bx - 16, 0, bx + 16, 0);
        g.addColorStop(0, "rgba(56,189,248,0)");
        g.addColorStop(0.5, `rgba(186,230,253,${beamAlpha})`);
        g.addColorStop(1, "rgba(56,189,248,0)");
        ctx.fillStyle = g;
        ctx.fillRect(bx - 16, 0, 32, height);
      });
      ctx.globalCompositeOperation = "source-over";
      return true;
    }

    case "lightning-strike-reveal": {
      const e = EASINGS.power2Out(Math.max(0, (p - 0.15) / 0.85));
      ctx.globalAlpha = e;
      ctx.drawImage(logoSource, x, y, dw, dh);

      if (p < 0.75) {
        const boltAlpha = Math.sin((p / 0.75) * Math.PI);
        ctx.strokeStyle = `rgba(165, 243, 252, ${boltAlpha})`;
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 18;
        ctx.lineWidth = 3;
        for (let b = 0; b < 3; b++) {
          ctx.beginPath();
          let lx = cx + (seededRandom(b * 10 + Math.floor(p * 18)) - 0.5) * dw * 0.7;
          let ly = 0;
          ctx.moveTo(lx, ly);
          for (let seg = 1; seg <= 8; seg++) {
            lx += (seededRandom(seg * 7 + b + Math.floor(p * 20)) - 0.5) * 70;
            ly = (seg / 8) * (cy + dh * 0.25);
            ctx.lineTo(lx, ly);
          }
          ctx.stroke();
        }
      }
      return true;
    }

    case "plasma-explosion": {
      const e = EASINGS.elasticOut(p);
      ctx.globalAlpha = Math.min(1, p * 2.5);
      ctx.translate(cx, cy);
      ctx.scale(0.3 + 0.7 * e, 0.3 + 0.7 * e);
      ctx.drawImage(logoSource, -dw / 2, -dh / 2, dw, dh);
      ctx.setTransform(1, 0, 0, 1, 0, 0);

      if (p < 0.85) {
        const rp = p / 0.85;
        const grad = ctx.createRadialGradient(cx, cy, rp * dw * 0.2, cx, cy, rp * Math.max(width, height) * 0.5);
        grad.addColorStop(0, "rgba(192,132,252,0)");
        grad.addColorStop(0.6, `rgba(168,85,247,${(1 - rp) * 0.55})`);
        grad.addColorStop(0.85, `rgba(34,211,238,${(1 - rp) * 0.4})`);
        grad.addColorStop(1, "rgba(34,211,238,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, rp * Math.max(width, height) * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }

    case "ash-dissolve-reveal": {
      const e = EASINGS.power2Out(p);
      ctx.globalAlpha = e;
      ctx.drawImage(logoSource, x, y, dw, dh);

      for (let i = 0; i < 65; i++) {
        const startX = x + seededRandom(i * 3) * dw + (1 - e) * 140;
        const startY = y + seededRandom(i * 5) * dh - (1 - e) * 90;
        const alpha = (1 - e) * 0.85;
        ctx.fillStyle = i % 4 === 0 ? `rgba(251,146,60,${alpha})` : `rgba(161,161,170,${alpha})`;
        ctx.fillRect(startX, startY, 3, 3);
      }
      return true;
    }

    case "cinematic-light-sweep": {
      ctx.globalAlpha = EASINGS.power2Out(Math.min(1, p * 1.4));
      ctx.drawImage(logoSource, x, y, dw, dh);
      drawLogoSweep({
        ctx,
        logoSource,
        x,
        y,
        dw,
        dh,
        p,
        getScratchCanvas,
        key: "cin-sweep",
        colorStops: [
          [0, "rgba(255,255,255,0)"],
          [0.5, "rgba(255,255,255,0.85)"],
          [1, "rgba(255,255,255,0)"],
        ],
      });
      return true;
    }

    // =====================================================
    // 8. 3D & PREMIUM (10)
    // =====================================================
    case "3d-extrusion-reveal": {
      const e = EASINGS.power3Out(p);
      const layers = 10;
      const depth = (1 - e) * 28;
      for (let l = layers; l >= 1; l--) {
        ctx.globalAlpha = 0.08 * e;
        ctx.drawImage(logoSource, x - (depth * l) / layers, y + (depth * l) / layers, dw, dh);
      }
      ctx.globalAlpha = e;
      ctx.drawImage(logoSource, x, y, dw, dh);
      return true;
    }

    case "chrome-reflection":
    case "silver-chrome-reveal": {
      ctx.globalAlpha = EASINGS.power2Out(p);
      ctx.drawImage(logoSource, x, y, dw, dh);
      drawLogoSweep({
        ctx,
        logoSource,
        x,
        y,
        dw,
        dh,
        p,
        getScratchCanvas,
        key: "chrome",
        colorStops: [
          [0, "rgba(255,255,255,0)"],
          [0.4, "rgba(203,213,225,0.5)"],
          [0.5, "rgba(255,255,255,0.95)"],
          [0.6, "rgba(148,163,184,0.5)"],
          [1, "rgba(255,255,255,0)"],
        ],
      });
      return true;
    }

    case "glass-morph-reveal": {
      const e = EASINGS.power3Out(p);
      ctx.globalAlpha = Math.min(1, p * 1.6);
      ctx.filter = `blur(${((1 - e) * 18).toFixed(1)}px)`;
      ctx.drawImage(logoSource, x, y, dw, dh);
      ctx.filter = "none";

      // Glass card sheen
      if (p < 0.95) {
        ctx.strokeStyle = `rgba(255,255,255,${(1 - e) * 0.45})`;
        ctx.lineWidth = 2;
        ctx.strokeRect(x - 16, y - 16, dw + 32, dh + 32);
      }
      return true;
    }

    case "holographic-reveal": {
      const e = EASINGS.power2Out(p);
      ctx.globalAlpha = e * 0.9;
      ctx.drawImage(logoSource, x, y, dw, dh);
      drawLogoSweep({
        ctx,
        logoSource,
        x,
        y,
        dw,
        dh,
        p,
        getScratchCanvas,
        key: "holo",
        colorStops: [
          [0, "rgba(34,211,238,0)"],
          [0.35, "rgba(45,212,191,0.55)"],
          [0.5, "rgba(192,132,252,0.7)"],
          [0.65, "rgba(56,189,248,0.55)"],
          [1, "rgba(34,211,238,0)"],
        ],
      });
      return true;
    }

    case "metallic-assembly": {
      const e = EASINGS.power3Out(p);
      const bands = 5;
      const bw = dw / bands;
      const sw = logoSource.width / bands;
      for (let i = 0; i < bands; i++) {
        const dir = i % 2 === 0 ? -1 : 1;
        const offsetY = (1 - e) * height * 0.45 * dir;
        ctx.globalAlpha = Math.min(1, p * 2);
        ctx.drawImage(logoSource, i * sw, 0, sw, logoSource.height, x + i * bw, y + offsetY, bw + 0.5, dh);
      }
      return true;
    }

    case "3d-logo-rotation": {
      const e = EASINGS.power3Out(p);
      const angle = (1 - e) * Math.PI * 2;
      const sx = Math.cos(angle);
      ctx.globalAlpha = Math.min(1, p * 2);
      ctx.translate(cx, cy);
      ctx.scale(Math.abs(sx) < 0.05 ? 0.05 : sx, 0.85 + 0.15 * e);
      ctx.drawImage(logoSource, -dw / 2, -dh / 2, dw, dh);
      return true;
    }

    case "3d-shatter-rebuild": {
      const e = EASINGS.power3Out(p);
      const grid = 5;
      const tw = dw / grid;
      const th = dh / grid;
      const sw = logoSource.width / grid;
      const sh = logoSource.height / grid;
      for (let gx = 0; gx < grid; gx++) {
        for (let gy = 0; gy < grid; gy++) {
          const idx = gx * grid + gy;
          const rx = (seededRandom(idx * 3 + 1) - 0.5) * width;
          const ry = (seededRandom(idx * 3 + 2) - 0.5) * height;
          const s = 1 + (1 - e) * (seededRandom(idx * 3 + 3) * 1.4);
          ctx.save();
          ctx.globalAlpha = Math.min(1, p * 1.8);
          ctx.translate(x + gx * tw + tw / 2 + rx * (1 - e), y + gy * th + th / 2 + ry * (1 - e));
          ctx.scale(s, s);
          ctx.rotate((1 - e) * (seededRandom(idx) - 0.5) * 4);
          ctx.drawImage(logoSource, gx * sw, gy * sh, sw, sh, -tw / 2, -th / 2, tw + 0.6, th + 0.6);
          ctx.restore();
        }
      }
      return true;
    }

    case "3d-cube-transition": {
      const e = EASINGS.power3Out(p);
      const angle = (1 - e) * (Math.PI / 2);
      const scaleX = Math.max(0.03, Math.cos(angle));
      const shiftX = Math.sin(angle) * dw * 0.35;
      ctx.globalAlpha = Math.min(1, p * 2.5);
      ctx.translate(cx + shiftX, cy);
      ctx.scale(scaleX, 1);
      ctx.drawImage(logoSource, -dw / 2, -dh / 2, dw, dh);
      return true;
    }

    case "floating-3d-logo": {
      const e = EASINGS.power2Out(Math.min(1, p * 2));
      const floatY = Math.sin(p * Math.PI * 3) * 14 * (1 - p * 0.25);
      const tilt = Math.cos(p * Math.PI * 2) * 0.08 * (1 - p * 0.5);
      ctx.globalAlpha = e;
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.beginPath();
      ctx.ellipse(cx, y + dh + 24, dw * 0.34, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.translate(cx, cy + floatY);
      ctx.transform(1, tilt, -tilt * 0.5, 1, 0, 0);
      ctx.drawImage(logoSource, -dw / 2, -dh / 2, dw, dh);
      return true;
    }

    // =====================================================
    // 9. DIGITAL & FUTURISTIC (10)
    // =====================================================
    case "hologram-scan": {
      const e = EASINGS.power2InOut(p);
      const scanY = y + dh * e;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, dw, dh * e);
      ctx.clip();
      ctx.globalAlpha = 0.88;
      ctx.drawImage(logoSource, x, y, dw, dh);
      ctx.restore();

      if (p < 0.98) {
        ctx.fillStyle = "rgba(34, 211, 238, 0.85)";
        ctx.shadowColor = "#22d3ee";
        ctx.shadowBlur = 14;
        ctx.fillRect(x - 20, scanY - 2, dw + 40, 4);
      }
      return true;
    }

    case "cyber-glitch": {
      const settle = EASINGS.power3Out(p);
      const slices = 16;
      const sh = dh / slices;
      const srcH = logoSource.height / slices;
      ctx.globalAlpha = Math.min(1, p * 2.5);
      for (let i = 0; i < slices; i++) {
        const r = seededRandom(Math.floor(p * 30) * 19 + i * 11) - 0.5;
        const ox = Math.abs(r) > 0.18 ? r * width * 0.18 * (1 - settle) : 0;
        ctx.drawImage(logoSource, 0, i * srcH, logoSource.width, srcH, x + ox, y + i * sh, dw, sh + 0.5);
      }
      return true;
    }

    case "digital-pixel-assembly": {
      const e = EASINGS.power2Out(p);
      const grid = 10;
      const tw = dw / grid;
      const th = dh / grid;
      const sw = logoSource.width / grid;
      const sh = logoSource.height / grid;
      for (let gx = 0; gx < grid; gx++) {
        for (let gy = 0; gy < grid; gy++) {
          const threshold = seededRandom(gx * 17 + gy * 31) * 0.7;
          if (e > threshold) {
            const cellP = Math.min(1, (e - threshold) / 0.3);
            ctx.globalAlpha = cellP;
            ctx.drawImage(logoSource, gx * sw, gy * sh, sw, sh, x + gx * tw, y + gy * th, tw + 0.4, th + 0.4);
          }
        }
      }
      return true;
    }

    case "rgb-chromatic-split": {
      const e = EASINGS.power3Out(p);
      const split = (1 - e) * 32;
      ctx.globalAlpha = 0.55 * (1 - e * 0.5);
      ctx.drawImage(logoSource, x - split, y, dw, dh);
      ctx.drawImage(logoSource, x + split, y, dw, dh);
      ctx.globalAlpha = e;
      ctx.drawImage(logoSource, x, y, dw, dh);
      return true;
    }

    case "data-stream-reveal":
    case "matrix-code-reveal": {
      const e = EASINGS.power2Out(p);
      ctx.globalAlpha = Math.max(0, (p - 0.25) / 0.75);
      ctx.drawImage(logoSource, x, y, dw, dh);

      const cols = 22;
      ctx.font = "bold 12px monospace";
      for (let c = 0; c < cols; c++) {
        const cxPos = x + (c / cols) * dw;
        const streamY = ((p * 2.2 + seededRandom(c * 7)) % 1) * height;
        const alpha = (1 - e * 0.85) * 0.8;
        ctx.fillStyle = presetId === "matrix-code-reveal" ? `rgba(34,197,94,${alpha})` : `rgba(16,185,129,${alpha})`;
        const char = String.fromCharCode(48 + Math.floor(seededRandom(c + Math.floor(p * 20)) * 42));
        ctx.fillText(char, cxPos, streamY);
      }
      return true;
    }

    case "laser-scan-reveal": {
      const e = EASINGS.power2InOut(p);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, dw * e, dh);
      ctx.clip();
      ctx.drawImage(logoSource, x, y, dw, dh);
      ctx.restore();
      if (p < 0.98) {
        const lx = x + dw * e;
        ctx.strokeStyle = "#ef4444";
        ctx.shadowColor = "#ef4444";
        ctx.shadowBlur = 16;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(lx, y - 30);
        ctx.lineTo(lx, y + dh + 30);
        ctx.stroke();
      }
      return true;
    }

    case "cybernetic-wireframe": {
      const e = EASINGS.power2InOut(p);
      ctx.strokeStyle = `rgba(6, 182, 212, ${(1 - e * 0.7) * 0.6})`;
      ctx.lineWidth = 1;
      const step = 28;
      for (let gx = x; gx <= x + dw; gx += step) {
        ctx.beginPath();
        ctx.moveTo(gx, y);
        ctx.lineTo(gx, y + dh * Math.min(1, p * 1.5));
        ctx.stroke();
      }
      ctx.globalAlpha = Math.max(0, (p - 0.3) / 0.7);
      ctx.drawImage(logoSource, x, y, dw, dh);
      return true;
    }

    case "digital-disintegration": {
      const e = EASINGS.power3Out(p);
      const cols = 14;
      const cw = dw / cols;
      const sw = logoSource.width / cols;
      for (let i = 0; i < cols; i++) {
        const colP = Math.max(0, Math.min(1, e * 1.4 - i * 0.03));
        ctx.globalAlpha = colP;
        ctx.drawImage(logoSource, i * sw, 0, sw, logoSource.height, x + i * cw + (1 - colP) * 60, y, cw + 0.5, dh);
      }
      return true;
    }

    case "futuristic-hud-reveal": {
      const e = EASINGS.power3Out(p);
      ctx.globalAlpha = e;
      ctx.drawImage(logoSource, x, y, dw, dh);

      const ringAlpha = Math.sin(p * Math.PI) * 0.85;
      ctx.strokeStyle = `rgba(56, 189, 248, ${ringAlpha})`;
      ctx.lineWidth = 2;
      for (let r = 0; r < 2; r++) {
        const rad = Math.max(dw, dh) * (0.55 + r * 0.14);
        const start = p * Math.PI * (r === 0 ? 3 : -2);
        ctx.beginPath();
        ctx.arc(cx, cy, rad, start, start + Math.PI * 1.2);
        ctx.stroke();
      }
      return true;
    }

    // =====================================================
    // 10. PARTICLE & PHYSICS (10)
    // =====================================================
    case "particle-swarm-formation":
    case "magnetic-particle-attraction":
    case "dust-reassembly":
    case "sand-disintegration": {
      const e = EASINGS.power3Out(p);
      const logoAlpha = Math.max(0, (p - 0.32) / 0.68);
      ctx.globalAlpha = EASINGS.power2Out(logoAlpha);
      ctx.drawImage(logoSource, x, y, dw, dh);

      const color =
        presetId === "sand-disintegration"
          ? "251, 191, 36"
          : presetId === "magnetic-particle-attraction"
          ? "96, 165, 250"
          : presetId === "dust-reassembly"
          ? "212, 212, 216"
          : "192, 132, 252";

      for (let i = 0; i < 95; i++) {
        const ang = seededRandom(i * 4 + 1) * Math.PI * 2;
        const dist = (0.35 + seededRandom(i * 4 + 2) * 0.55) * Math.max(width, height) * 0.5;
        const tx = x + seededRandom(i * 4 + 3) * dw;
        const ty = y + seededRandom(i * 4 + 4) * dh;
        const sx = cx + Math.cos(ang) * dist;
        const sy = cy + Math.sin(ang) * dist;
        const px = sx + (tx - sx) * e;
        const py = sy + (ty - sy) * e;
        const alpha = (1 - logoAlpha * 0.88) * Math.min(1, p * 3);
        ctx.fillStyle = `rgba(${color}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, 2 + seededRandom(i * 9) * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }

    case "particle-orbit":
    case "particle-tornado": {
      const e = EASINGS.power3Out(p);
      const logoAlpha = Math.max(0, (p - 0.35) / 0.65);
      ctx.globalAlpha = logoAlpha;
      ctx.drawImage(logoSource, x, y, dw, dh);

      for (let i = 0; i < 75; i++) {
        const baseAng = seededRandom(i * 5) * Math.PI * 2;
        const spin = baseAng + p * Math.PI * 4 * (presetId === "particle-tornado" ? 1.5 : 1);
        const rad = (1 - e) * Math.max(width, height) * (0.2 + seededRandom(i * 7) * 0.35);
        const px = cx + Math.cos(spin) * rad;
        const py = cy + Math.sin(spin) * rad * (presetId === "particle-tornado" ? 0.55 : 0.85);
        const alpha = (1 - logoAlpha) * 0.9;
        ctx.fillStyle = `rgba(45, 212, 191, ${alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }

    case "glass-shatter": {
      const e = EASINGS.power3Out(p);
      const grid = 6;
      const tw = dw / grid;
      const th = dh / grid;
      const sw = logoSource.width / grid;
      const sh = logoSource.height / grid;
      for (let gx = 0; gx < grid; gx++) {
        for (let gy = 0; gy < grid; gy++) {
          const idx = gx * grid + gy;
          const rx = (seededRandom(idx * 3 + 1) - 0.5) * width * 0.85;
          const ry = (seededRandom(idx * 3 + 2) - 0.5) * height * 0.85;
          ctx.save();
          ctx.globalAlpha = Math.min(1, p * 2);
          ctx.translate(x + gx * tw + tw / 2 + rx * (1 - e), y + gy * th + th / 2 + ry * (1 - e));
          ctx.rotate((1 - e) * (seededRandom(idx) - 0.5) * 3);
          ctx.drawImage(logoSource, gx * sw, gy * sh, sw, sh, -tw / 2, -th / 2, tw + 0.5, th + 0.5);
          ctx.restore();
        }
      }
      return true;
    }

    case "gravity-drop-reveal": {
      const e = EASINGS.bounceOut(p);
      const curY = -dh - height * 0.2 + (y + dh + height * 0.2) * e;
      ctx.globalAlpha = Math.min(1, p * 3);
      ctx.drawImage(logoSource, x, curY, dw, dh);
      return true;
    }

    case "fluid-simulation-reveal":
    case "wave-particle-formation": {
      const settle = EASINGS.power3Out(p);
      const slices = 30;
      const sh = dh / slices;
      const srcH = logoSource.height / slices;
      ctx.globalAlpha = Math.min(1, p * 2);
      for (let i = 0; i < slices; i++) {
        const ox = Math.sin(p * 12 + i * 0.4) * (1 - settle) * width * 0.09;
        ctx.drawImage(logoSource, 0, i * srcH, logoSource.width, srcH, x + ox, y + i * sh, dw, sh + 0.6);
      }
      return true;
    }

    // =====================================================
    // 11. ARTISTIC & CREATIVE (10)
    // =====================================================
    case "ink-splash-reveal":
    case "water-ripple-reveal": {
      const e = EASINGS.power3Out(p);
      const maxR = Math.hypot(dw, dh) * 0.6;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, maxR * e, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(logoSource, x, y, dw, dh);
      ctx.restore();

      if (presetId === "water-ripple-reveal" && p < 0.9) {
        ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - p) * 0.65})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy, maxR * e * 1.08, 0, Math.PI * 2);
        ctx.stroke();
      }
      return true;
    }

    case "paint-stroke-reveal":
    case "ribbon-unfold-reveal": {
      const bands = 6;
      const bh = dh / bands;
      const sh = logoSource.height / bands;
      for (let i = 0; i < bands; i++) {
        const bp = Math.max(0, Math.min(1, p * 1.5 - i * 0.08));
        const bw = dw * EASINGS.power2Out(bp);
        ctx.save();
        ctx.beginPath();
        ctx.rect(i % 2 === 0 ? x : x + dw - bw, y + i * bh, bw, bh + 1);
        ctx.clip();
        ctx.drawImage(logoSource, 0, i * sh, logoSource.width, sh, x, y + i * bh, dw, bh + 0.5);
        ctx.restore();
      }
      return true;
    }

    case "liquid-morph":
    case "magnetic-liquid-reveal": {
      const e = EASINGS.elasticOut(p);
      ctx.globalAlpha = Math.min(1, p * 2.5);
      ctx.translate(cx, cy);
      ctx.scale(0.45 + 0.55 * e, 1.55 - 0.55 * e);
      ctx.drawImage(logoSource, -dw / 2, -dh / 2, dw, dh);
      return true;
    }

    case "origami-folding": {
      const e = EASINGS.power3Out(p);
      ctx.globalAlpha = Math.min(1, p * 2);
      ctx.translate(cx, cy);
      ctx.scale(1, Math.max(0.05, e));
      ctx.drawImage(logoSource, -dw / 2, -dh / 2, dw, dh);
      return true;
    }

    case "paper-cut-reveal": {
      const e = EASINGS.power3Out(p);
      ctx.save();
      ctx.globalAlpha = e;
      ctx.shadowColor = "rgba(0,0,0,0.45)";
      ctx.shadowBlur = 20 * e;
      ctx.shadowOffsetY = 10 * e;
      ctx.translate(cx, cy);
      const s = 0.85 + 0.15 * e;
      ctx.scale(s, s);
      ctx.drawImage(logoSource, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();
      return true;
    }

    case "sketch-drawing-reveal": {
      const wireP = Math.min(1, p / 0.55);
      const fillP = Math.max(0, (p - 0.45) / 0.55);
      const scratch = getScratchCanvas("sketch", width, height);
      scratch.ctx.filter = "grayscale(100%) contrast(180%) brightness(140%)";
      scratch.ctx.drawImage(logoSource, x, y, dw, dh);
      scratch.ctx.filter = "none";

      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, dw * wireP, dh);
      ctx.clip();
      ctx.globalAlpha = 0.55 * (1 - fillP * 0.4);
      ctx.drawImage(scratch.canvas, 0, 0);
      ctx.restore();

      if (fillP > 0) {
        ctx.globalAlpha = EASINGS.power2Out(fillP);
        ctx.drawImage(logoSource, x, y, dw, dh);
      }
      return true;
    }

    case "neon-tube-formation": {
      const flicker = p < 0.5 ? (Math.sin(p * 45) > 0 ? 0.9 : 0.25) : 1;
      ctx.globalAlpha = Math.min(1, p * 2) * flicker;
      ctx.shadowColor = "#ec4899";
      ctx.shadowBlur = 28 * (1 - p * 0.3);
      ctx.drawImage(logoSource, x, y, dw, dh);
      return true;
    }

    // =====================================================
    // 12. LUXURY BRAND (10)
    // =====================================================
    case "gold-dust-reveal":
    case "diamond-sparkle": {
      const e = EASINGS.power2Out(p);
      ctx.globalAlpha = e;
      ctx.drawImage(logoSource, x, y, dw, dh);

      const isGold = presetId === "gold-dust-reveal";
      for (let i = 0; i < 18; i++) {
        const gp = p * 1.4 - i * 0.05;
        if (gp > 0 && gp < 1) {
          const sx = x + seededRandom(i * 11 + 3) * dw;
          const sy = y + seededRandom(i * 17 + 7) * dh;
          const rad = Math.sin(gp * Math.PI) * (isGold ? 7 : 13);
          drawStarSparkle(
            ctx,
            sx,
            sy,
            rad,
            isGold ? "rgba(253, 224, 71, 0.9)" : "rgba(224, 242, 254, 0.95)"
          );
        }
      }
      return true;
    }

    case "luxury-foil-reveal":
    case "elegant-light-reflection":
    case "golden-ribbon-reveal": {
      ctx.globalAlpha = EASINGS.power2Out(p);
      ctx.drawImage(logoSource, x, y, dw, dh);
      drawLogoSweep({
        ctx,
        logoSource,
        x,
        y,
        dw,
        dh,
        p,
        getScratchCanvas,
        key: "lux-foil",
        colorStops: [
          [0, "rgba(251,191,36,0)"],
          [0.5, "rgba(254,240,138,0.85)"],
          [1, "rgba(251,191,36,0)"],
        ],
      });
      return true;
    }

    case "black-marble-reveal":
    case "premium-emboss-reveal": {
      const e = EASINGS.power3Out(p);
      ctx.globalAlpha = e;
      ctx.shadowColor = "rgba(255,255,255,0.22)";
      ctx.shadowBlur = 6;
      ctx.shadowOffsetX = -2 * (1 - e);
      ctx.shadowOffsetY = -2 * (1 - e);
      ctx.drawImage(logoSource, x, y, dw, dh);
      return true;
    }

    case "royal-glow-reveal":
    case "luxury-spotlight-reveal": {
      const e = EASINGS.power2Out(p);
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(dw, dh) * 0.75);
      grad.addColorStop(0, `rgba(192, 132, 252, ${Math.sin(p * Math.PI) * 0.35})`);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = e;
      ctx.drawImage(logoSource, x, y, dw, dh);
      return true;
    }

    // =====================================================
    // 13. ADVANCED TRANSITIONS (10)
    // =====================================================
    case "morphing-shape-reveal": {
      const e = EASINGS.power3Out(p);
      const r = Math.hypot(dw, dh) * 0.56 * e;
      ctx.beginPath();
      ctx.roundRect(cx - r, cy - r, r * 2, r * 2, Math.max(0, (1 - e) * r));
      ctx.clip();
      ctx.drawImage(logoSource, x, y, dw, dh);
      return true;
    }

    case "kaleidoscope-reveal": {
      const e = EASINGS.power3Out(p);
      if (p < 0.75) {
        const copies = 6;
        const kp = p / 0.75;
        ctx.globalAlpha = (1 - kp) * 0.5;
        for (let i = 0; i < copies; i++) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate((i * Math.PI * 2) / copies + (1 - kp) * 2);
          ctx.scale(0.5 + 0.5 * kp, 0.5 + 0.5 * kp);
          ctx.drawImage(logoSource, -dw / 2, -dh / 2, dw, dh);
          ctx.restore();
        }
      }
      ctx.globalAlpha = e;
      ctx.drawImage(logoSource, x, y, dw, dh);
      return true;
    }

    case "infinite-zoom-reveal": {
      const e = EASINGS.power3Out(p);
      for (let echo = 3; echo >= 1; echo--) {
        const es = 0.25 + (e * 0.75) * (1 - echo * 0.15);
        ctx.save();
        ctx.globalAlpha = (1 - e) * 0.22;
        ctx.translate(cx, cy);
        ctx.scale(es, es);
        ctx.drawImage(logoSource, -dw / 2, -dh / 2, dw, dh);
        ctx.restore();
      }
      ctx.globalAlpha = e;
      ctx.translate(cx, cy);
      ctx.scale(0.2 + 0.8 * e, 0.2 + 0.8 * e);
      ctx.drawImage(logoSource, -dw / 2, -dh / 2, dw, dh);
      return true;
    }

    case "optical-distortion":
    case "liquid-warp": {
      const e = EASINGS.elasticOut(p);
      ctx.globalAlpha = Math.min(1, p * 2.2);
      ctx.translate(cx, cy);
      ctx.scale(1.4 - 0.4 * e, 0.6 + 0.4 * e);
      ctx.drawImage(logoSource, -dw / 2, -dh / 2, dw, dh);
      return true;
    }

    case "magnetic-split-merge": {
      const e = EASINGS.power3Out(p);
      const gap = (1 - e) * width * 0.35;
      const halfW = dw / 2;
      const halfSrc = logoSource.width / 2;
      ctx.globalAlpha = Math.min(1, p * 2.2);
      ctx.drawImage(logoSource, 0, 0, halfSrc, logoSource.height, x - gap, y, halfW + 0.5, dh);
      ctx.drawImage(logoSource, halfSrc, 0, halfSrc, logoSource.height, x + halfW + gap, y, halfW + 0.5, dh);
      return true;
    }

    case "fractal-assembly": {
      const e = EASINGS.power3Out(p);
      const q = 4;
      const tw = dw / q;
      const th = dh / q;
      const sw = logoSource.width / q;
      const sh = logoSource.height / q;
      for (let gx = 0; gx < q; gx++) {
        for (let gy = 0; gy < q; gy++) {
          const s = 0.2 + 0.8 * e;
          ctx.save();
          ctx.globalAlpha = e;
          ctx.translate(x + gx * tw + tw / 2, y + gy * th + th / 2);
          ctx.scale(s, s);
          ctx.drawImage(logoSource, gx * sw, gy * sh, sw, sh, -tw / 2, -th / 2, tw + 0.5, th + 0.5);
          ctx.restore();
        }
      }
      return true;
    }

    case "portal-reveal": {
      const e = EASINGS.power3Out(p);
      const r = Math.hypot(dw, dh) * 0.55 * e;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(logoSource, x, y, dw, dh);
      ctx.restore();

      if (p < 0.95) {
        ctx.strokeStyle = `rgba(249, 115, 22, ${Math.sin(p * Math.PI) * 0.9})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, r, p * 6, p * 6 + Math.PI * 1.5);
        ctx.stroke();
      }
      return true;
    }

    case "time-freeze-reveal": {
      const e = EASINGS.power4Out(p);
      ctx.filter = `blur(${((1 - e) * 20).toFixed(1)}px)`;
      ctx.globalAlpha = Math.min(1, p * 2.5);
      const s = 1.35 - 0.35 * e;
      ctx.translate(cx, cy);
      ctx.scale(s, s);
      ctx.drawImage(logoSource, -dw / 2, -dh / 2, dw, dh);
      ctx.filter = "none";
      return true;
    }

    case "reverse-explosion-reveal": {
      const e = EASINGS.power3Out(p);
      const grid = 6;
      const tw = dw / grid;
      const th = dh / grid;
      const sw = logoSource.width / grid;
      const sh = logoSource.height / grid;
      for (let gx = 0; gx < grid; gx++) {
        for (let gy = 0; gy < grid; gy++) {
          const dx = (gx - grid / 2 + 0.5) * width * 0.25 * (1 - e);
          const dy = (gy - grid / 2 + 0.5) * height * 0.25 * (1 - e);
          ctx.globalAlpha = Math.min(1, p * 2);
          ctx.drawImage(logoSource, gx * sw, gy * sh, sw, sh, x + gx * tw + dx, y + gy * th + dy, tw + 0.6, th + 0.6);
        }
      }
      return true;
    }

    default:
      return false;
  }
}
