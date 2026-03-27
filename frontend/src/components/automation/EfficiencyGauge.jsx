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

  return (
    <motion.div
      className="card-base p-6 flex flex-col items-center justify-center"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <h3 className="text-xs font-label text-on-surface-variant uppercase tracking-wider mb-4">
        Efficiency Score
      </h3>

      <div className="relative w-36 h-36">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
          {/* Background ring */}
          <circle
            cx="64"
            cy="64"
            r="58"
            fill="none"
            stroke="#1f1f22"
            strokeWidth="8"
          />
          {/* Score ring */}
          <motion.circle
            cx="64"
            cy="64"
            r="58"
            fill="none"
            stroke={getColor()}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ delay: 0.3, duration: 1.2, ease: "easeOut" }}
            style={{
              filter: `drop-shadow(0 0 10px ${getColor()}40)`,
            }}
          />
        </svg>

        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className="text-3xl font-headline font-extrabold text-on-surface"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            {score}
          </motion.span>
          <span className="text-[11px] font-label text-on-surface-variant">/ {maxScore}</span>
        </div>
      </div>
    </motion.div>
  );
}
