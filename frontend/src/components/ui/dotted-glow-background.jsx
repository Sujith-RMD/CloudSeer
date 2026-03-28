"use client";

import React from "react";

export function DottedGlowBackground({
  className = "",
  opacity = 1,
  gap = 10,
  radius = 1.6,
  colorLightVar = "--color-neutral-500",
  glowColorLightVar = "--color-neutral-600",
  colorDarkVar = "--color-neutral-500",
  glowColorDarkVar = "--color-sky-800",
  backgroundOpacity = 0,
  speedMin = 0.3,
  speedMax = 1.6,
  speedScale = 1,
}) {
  const dots = Array.from({ length: 100 }).map((_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    delay: Math.random() * 2,
    duration: speedMin + Math.random() * (speedMax - speedMin),
  }));

  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      {dots.map((dot) => (
        <div
          key={dot.id}
          className="absolute rounded-full animate-pulse"
          style={{
            left: `${dot.x}%`,
            top: `${dot.y}%`,
            width: `${radius * 2}px`,
            height: `${radius * 2}px`,
            backgroundColor: `var(${colorLightVar})`,
            boxShadow: `0 0 10px var(${glowColorLightVar}), 0 0 20px var(${glowColorDarkVar})`,
            animationDelay: `${dot.delay}s`,
            animationDuration: `${dot.duration * speedScale}s`,
            opacity: backgroundOpacity,
          }}
        />
      ))}
    </div>
  );
}