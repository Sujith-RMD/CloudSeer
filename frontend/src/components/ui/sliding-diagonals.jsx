"use client";

import React from "react";

export function SlidingDiagonals() {
  return (
    <div className="lines absolute inset-0 overflow-hidden pointer-events-none">
      <div className="line"></div>
      <div className="line"></div>
      <div className="line"></div>
      <style jsx>{`
        .line {
          position: absolute;
          width: 2px;
          height: 100%;
          background: linear-gradient(45deg, transparent, rgba(255, 255, 255, 0.5), transparent);
          animation: slide 3s linear infinite;
        }
        .line:nth-child(1) { animation-delay: 0s; }
        .line:nth-child(2) { animation-delay: 1s; }
        .line:nth-child(3) { animation-delay: 2s; }
        @keyframes slide {
          0% { transform: translateX(-100%) translateY(-100%); }
          100% { transform: translateX(100vw) translateY(100vh); }
        }
      `}</style>
    </div>
  );
}