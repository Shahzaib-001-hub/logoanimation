"use client";

import { useRef } from "react";
import Header from "../components/layout/Header";
import Sidebar from "../components/layout/Sidebar";
import Workspace from "../components/layout/Workspace";
import { useLogoUpload } from "../hooks/useLogoUpload";
import { useAnimation } from "../hooks/useAnimation";
import { useExport } from "../hooks/useExport";

export default function HomePage() {
  const uploadState = useLogoUpload();
  const animationState = useAnimation();
  const exportState = useExport();

  const fileInputRef = useRef(null);
  const exportSectionRef = useRef(null);

  const handleQuickUpload = () => {
    fileInputRef.current?.click();
  };

  const handleOpenExport = () => {
    exportSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#09090d] text-zinc-100">
      <Header
        logo={uploadState.logo}
        selectedPreset={animationState.selectedPreset}
        onQuickUpload={handleQuickUpload}
        onOpenExport={handleOpenExport}
      />

      <div className="flex-1 flex flex-col lg:flex-row">
        <Sidebar
          uploadState={uploadState}
          animationState={animationState}
          fileInputRef={fileInputRef}
        />

        <Workspace
          logo={uploadState.logo}
          animationState={animationState}
          exportState={exportState}
          exportSectionRef={exportSectionRef}
        />
      </div>
    </div>
  );
}
