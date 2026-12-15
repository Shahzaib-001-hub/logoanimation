"use client";

import { useState, useMemo } from "react";
import { Search } from "lucide-react";
import { animationPresets } from "../../config/animationPresets";
import AnimationCategories from "./AnimationCategories";
import AnimationCard from "./AnimationCard";

export default function AnimationLibrary({ selectedPresetId, onSelectPreset }) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [query, setQuery] = useState("");

  const filteredPresets = useMemo(() => {
    const q = query.trim().toLowerCase();
    return animationPresets.filter((p) => {
      const catMatch = activeCategory === "all" || p.category === activeCategory;
      const queryMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [activeCategory, query]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Animation Library
        </span>
        <span className="text-[11px] text-zinc-500">{filteredPresets.length} shown</span>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search 100 presets (smoke, 3d, luxury, matrix...)"
          className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-violet-500/60"
        />
      </div>

      {/* Categories */}
      <AnimationCategories
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
      />

      {/* Grid */}
      <div className="grid grid-cols-1 gap-2 max-h-[420px] overflow-y-auto pr-1">
        {filteredPresets.map((preset) => (
          <AnimationCard
            key={preset.id}
            preset={preset}
            isSelected={preset.id === selectedPresetId}
            onSelect={onSelectPreset}
          />
        ))}
        {filteredPresets.length === 0 && (
          <p className="text-xs text-zinc-500 text-center py-6">
            No presets match &ldquo;{query}&rdquo;.
          </p>
        )}
      </div>
    </div>
  );
}
