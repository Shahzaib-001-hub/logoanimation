"use client";

import { useState, useCallback } from "react";
import { EXPORT_RESOLUTIONS } from "../config/animationPresets";
import { exportStaticImage, exportAnimatedVideo } from "../engine/exportEngine";

export function useExport() {
  const [resolutionId, setResolutionId] = useState("square");
  const [customWidth, setCustomWidth] = useState(1280);
  const [customHeight, setCustomHeight] = useState(720);
  const [fps, setFps] = useState(30);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportStatus, setExportStatus] = useState("");
  const [exportError, setExportError] = useState(null);
  const [lastExport, setLastExport] = useState(null);

  const selectedResolution =
    EXPORT_RESOLUTIONS.find((r) => r.id === resolutionId) || EXPORT_RESOLUTIONS[0];

  const targetWidth =
    resolutionId === "custom" ? Math.max(128, Math.min(3840, Number(customWidth) || 1280)) : selectedResolution.width;
  const targetHeight =
    resolutionId === "custom" ? Math.max(128, Math.min(3840, Number(customHeight) || 720)) : selectedResolution.height;

  const runExport = useCallback(
    async ({
      format,
      logo,
      preset,
      progress,
      durationMs,
      speed,
      direction,
      background,
      motionDirection,
    }) => {
      if (!logo?.normalizedCanvas) {
        setExportError("Please upload or select a logo first.");
        return;
      }

      setIsExporting(true);
      setExportProgress(5);
      setExportError(null);
      setExportStatus(`Preparing ${format.toUpperCase()}...`);

      try {
        let result;
        if (format === "png" || format === "jpg" || format === "transparent-png") {
          result = await exportStaticImage({
            format,
            width: targetWidth,
            height: targetHeight,
            logoSource: logo.normalizedCanvas,
            presetId: preset.id,
            progress,
            direction,
            background,
            motionDirection,
            fileName: logo.name,
          });
          setExportProgress(100);
          setExportStatus(`Downloaded ${result.filename}`);
        } else {
          result = await exportAnimatedVideo({
            format,
            width: targetWidth,
            height: targetHeight,
            durationMs,
            speed,
            fps,
            logoSource: logo.normalizedCanvas,
            presetId: preset.id,
            direction,
            background,
            motionDirection,
            fileName: logo.name,
            onProgress: setExportProgress,
            onStatus: setExportStatus,
          });
          setExportStatus(`Downloaded ${result.filename}`);
        }
        setLastExport(result);
      } catch (err) {
        setExportError(err.message || "Export failed.");
        setExportStatus("");
      } finally {
        setIsExporting(false);
      }
    },
    [targetWidth, targetHeight, fps]
  );

  return {
    resolutionId,
    setResolutionId,
    customWidth,
    setCustomWidth,
    customHeight,
    setCustomHeight,
    targetWidth,
    targetHeight,
    fps,
    setFps,
    isExporting,
    exportProgress,
    exportStatus,
    exportError,
    lastExport,
    runExport,
  };
}
