"use client";

import React from "react";

export function BackgroundRippleEffect() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Placeholder for ripple effect - add interactive boxes here */}
      <div className="grid grid-cols-10 grid-rows-10 h-full w-full">
        {Array.from({ length: 100 }).map((_, i) => (
          <div
            key={i}
            className="border border-neutral-800 hover:bg-neutral-700 cursor-pointer transition-colors animate-cell-ripple"
            style={{ '--delay': `${i * 10}ms` }}
          />
        ))}
      </div>
    </div>
  );
}