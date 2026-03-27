import React from "react";
import { motion } from "framer-motion";

export default function EfficiencyGauge({ score = 96.2, maxScore = 100 }) {
  const percentage = (score / maxScore) * 100;
  const circumference = 2 * Math.PI * 58;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const getColor = () => {
    if (percentage >= 90) return "#9bffce";
    if (percentage >= 70) return "#85adff";
    if (percentage >= 50) return "#ac8aff";
    return "#ff716c";
  };

  const color = getColor();

  return (
    <motion.div
      className="card-base p-6 flex flex-col items-center justify-center relative overflow-hidden"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.1 }}
    >
      {/* Background glow */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${color}08, transparent 70%)`,
        }}
        animate={{ opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />

      <h3 className="text-[10px] font-label text-on-surface-variant/50 uppercase tracking-[0.2em] mb-5 relative z-10">
        Efficiency Score
      </h3>

      <div className="relative w-40 h-40 z-10">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
          {/* Background ring */}
          <circle
            cx="64"
            cy="64"
            r="58"
            fill="none"
            stroke="#1f1f22"
            strokeWidth="6"
          />
          {/* Track ring (subtle) */}
          <circle
            cx="64"
            cy="64"
            r="58"
            fill="none"
            stroke={`${color}08`}
            strokeWidth="6"
          />
          {/* Score ring with glow */}
          <motion.circle
            cx="64"
            cy="64"
            r="58"
            fill="none"
            stroke={color}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ delay: 0.5, duration: 1.5, ease: [0.4, 0, 0.2, 1] }}
            style={{
              filter: `drop-shadow(0 0 12px ${color}60)`,
            }}
          />
          {/* Bright tip glow */}
          <motion.circle
            cx="64"
            cy="64"
            r="58"
            fill="none"
            stroke={color}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={`3 ${circumference - 3}`}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ delay: 0.5, duration: 1.5, ease: [0.4, 0, 0.2, 1] }}
            style={{
              filter: `drop-shadow(0 0 20px ${color})`,
            }}
          />
        </svg>

        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className="text-4xl font-headline font-extrabold text-on-surface"
            style={{ textShadow: `0 0 30px ${color}40` }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.8, duration: 0.5 }}
          >
            {score}
          </motion.span>
          <span className="text-[11px] font-label text-on-surface-variant/40">
            / {maxScore}
          </span>
        </div>
      </div>

      {/* Status text */}
      <motion.div
        className="mt-4 px-3 py-1.5 rounded-full text-[9px] font-label font-bold uppercase tracking-[0.15em] z-10"
        style={{
          background: `${color}10`,
          color: color,
          border: `1px solid ${color}15`,
        }}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 0.3 }}
      >
        Excellent Performance
      </motion.div>
    </motion.div>
  );
}
