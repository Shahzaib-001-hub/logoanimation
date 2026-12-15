"use client";

import { ANIMATION_CATEGORIES } from "../../config/animationPresets";

export default function AnimationCategories({ activeCategory, onSelectCategory }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {ANIMATION_CATEGORIES.map((cat) => {
        const active = activeCategory === cat.id;
        return (
          <button
            key={cat.id}
            onClick={() => onSelectCategory(cat.id)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition flex items-center gap-1.5 cursor-pointer ${
              active
                ? "bg-violet-600 text-white shadow-sm shadow-violet-600/30"
                : "bg-white/[0.04] text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.08] border border-white/[0.06]"
            }`}
          >
            <span>{cat.label}</span>
            <span
              className={`text-[10px] px-1 rounded ${
                active ? "bg-white/20 text-white" : "bg-white/[0.06] text-zinc-500"
              }`}
            >
              {cat.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
