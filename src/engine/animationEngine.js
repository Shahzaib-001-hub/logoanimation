import { renderAnimationFrame } from "./canvasRenderer";
import { applyDirection } from "./timelineManager";

/**
 * High-level animation engine that decouples preset rendering from React UI.
 */
export function renderPresetAtTime({
  ctx,
  width,
  height,
  logoSource,
  presetId,
  rawProgress,
  direction,
  background,
  motionDirection,
}) {
  const progress = applyDirection(rawProgress, direction);
  renderAnimationFrame({
    ctx,
    width,
    height,
    logoSource,
    presetId,
    progress,
    background,
    motionDirection,
  });
}
