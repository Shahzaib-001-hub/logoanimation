"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { animationPresets, BACKGROUND_PRESETS } from "../config/animationPresets";

export function useAnimation() {
  const [selectedPresetId, setSelectedPresetId] = useState("zoom");
  const [speed, setSpeed] = useState(1);
  const [durationMs, setDurationMs] = useState(2400);
  const [direction, setDirection] = useState("normal"); // normal | reverse | alternate
  const [motionDirection, setMotionDirection] = useState("left"); // left | right | up | down
  const [loop, setLoop] = useState(true);
  const [background, setBackground] = useState(BACKGROUND_PRESETS[0]); // transparent by default

  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);

  const rafRef = useRef(null);
  const lastTimeRef = useRef(null);
  const progressRef = useRef(0);

  const selectedPreset =
    animationPresets.find((p) => p.id === selectedPresetId) || animationPresets[0];

  const selectPreset = useCallback((presetId) => {
    const found = animationPresets.find((p) => p.id === presetId);
    if (found) {
      setSelectedPresetId(found.id);
      setDurationMs(found.duration);
      progressRef.current = 0;
      setProgress(0);
      setIsPlaying(true);
    }
  }, []);

  const play = useCallback(() => {
    if (progressRef.current >= 1) {
      progressRef.current = 0;
      setProgress(0);
    }
    lastTimeRef.current = null;
    setIsPlaying(true);
  }, []);

  const pause = useCallback(() => {
    setIsPlaying(false);
    lastTimeRef.current = null;
  }, []);

  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      if (!prev && progressRef.current >= 1) {
        progressRef.current = 0;
        setProgress(0);
      }
      lastTimeRef.current = null;
      return !prev;
    });
  }, []);

  const replay = useCallback(() => {
    progressRef.current = 0;
    setProgress(0);
    lastTimeRef.current = null;
    setIsPlaying(true);
  }, []);

  const seek = useCallback((nextProgress) => {
    const clamped = Math.min(Math.max(nextProgress, 0), 1);
    progressRef.current = clamped;
    setProgress(clamped);
    lastTimeRef.current = null;
  }, []);

  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }

    const tick = (now) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = now;
      }
      const dt = now - lastTimeRef.current;
      lastTimeRef.current = now;

      const effectiveDuration = Math.max(300, durationMs / speed);
      let next = progressRef.current + dt / effectiveDuration;

      if (next >= 1) {
        if (loop) {
          next = next % 1;
        } else {
          next = 1;
          progressRef.current = 1;
          setProgress(1);
          setIsPlaying(false);
          return;
        }
      }

      progressRef.current = next;
      setProgress(next);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, durationMs, speed, loop]);

  return {
    selectedPreset,
    selectedPresetId,
    selectPreset,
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
    play,
    pause,
    togglePlay,
    replay,
    seek,
  };
}
