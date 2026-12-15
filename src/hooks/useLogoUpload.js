"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { validateLogoFile } from "../utils/fileValidation";
import { processLogoFile, loadSampleLogo, SAMPLE_LOGOS } from "../utils/imageProcessing";

export function useLogoUpload() {
  const [logo, setLogo] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const currentObjectUrlRef = useRef(null);

  const revokePreviousUrl = () => {
    if (currentObjectUrlRef.current) {
      URL.revokeObjectURL(currentObjectUrlRef.current);
      currentObjectUrlRef.current = null;
    }
  };

  const selectSampleLogo = useCallback(async (sampleIndex = 0) => {
    setIsLoading(true);
    setError(null);
    try {
      const sample = SAMPLE_LOGOS[sampleIndex] || SAMPLE_LOGOS[0];
      const processed = await loadSampleLogo(sample);
      revokePreviousUrl();
      currentObjectUrlRef.current = processed.objectUrl;
      setLogo(processed);
    } catch (err) {
      setError(err.message || "Failed to load sample logo.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const uploadFile = useCallback(async (file) => {
    const validation = validateLogoFile(file);
    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const processed = await processLogoFile(file);
      revokePreviousUrl();
      currentObjectUrlRef.current = processed.objectUrl;
      setLogo(processed);
    } catch (err) {
      setError(err.message || "Failed to process logo.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load default sample logo on mount so workspace is immediately interactive
  useEffect(() => {
    selectSampleLogo(0);
    return () => revokePreviousUrl();
  }, [selectSampleLogo]);

  return {
    logo,
    isLoading,
    error,
    clearError: () => setError(null),
    uploadFile,
    selectSampleLogo,
    sampleLogos: SAMPLE_LOGOS,
  };
}
