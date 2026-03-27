import React from "react";

export default function StatusDot({ variant = "live", className = "" }) {
  const variants = {
    live: "glow-dot-live",
    healthy: "glow-dot-healthy",
    ai: "glow-dot-ai",
  };

  return (
    <span
      className={`glow-dot ${variants[variant] || variants.live} inline-block ${className}`}
    />
  );
}
