"use client";

import LogoUploader from "../upload/LogoUploader";
import AnimationLibrary from "../animations/AnimationLibrary";

export default function Sidebar({ uploadState, animationState, fileInputRef }) {
  return (
    <aside className="w-full lg:w-[340px] xl:w-[370px] shrink-0 border-r border-white/[0.08] bg-[#0e0e14] p-4 space-y-6 lg:h-[calc(100vh-3.5rem)] lg:overflow-y-auto">
      <LogoUploader {...uploadState} inputRef={fileInputRef} />
      <div className="h-px bg-white/[0.07]" />
      <AnimationLibrary
        selectedPresetId={animationState.selectedPresetId}
        onSelectPreset={animationState.selectPreset}
      />
    </aside>
  );
}
