import React from "react";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

export default function MetricCard({
  label,
  value,
  prefix = "",
  suffix = "",
  trend = null,
  trendLabel = "",
  trendDirection = "neutral",
  glowColor = "primary",
  icon: Icon = null,
}) {
  const glowClasses = {
    primary: "shadow-glow-primary",
    secondary: "shadow-glow-secondary",
    tertiary: "shadow-glow-tertiary",
    error: "shadow-glow-error",
  };

  const trendColors = {
    up: "text-tertiary",
    down: "text-error",
    neutral: "text-on-surface-variant",
  };

  const TrendIcon =
    trendDirection === "up"
      ? TrendingUp
      : trendDirection === "down"
      ? TrendingDown
      : Minus;

  return (
    <motion.div
      className={`card-base p-6 ${glowClasses[glowColor] || ""}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-label text-on-surface-variant uppercase tracking-wider">
          {label}
        </span>
        {Icon && (
          <Icon className="w-4 h-4 text-on-surface-variant" />
        )}
      </div>
      <div className="flex items-baseline gap-1">
        {prefix && (
          <span className="text-lg font-headline font-bold text-outline">{prefix}</span>
        )}
        <span className="text-3xl font-headline font-bold text-on-surface tracking-tight">
          {value}
        </span>
        {suffix && (
          <span className="text-sm font-body text-on-surface-variant ml-1">{suffix}</span>
        )}
      </div>
      {trend !== null && (
        <div className={`flex items-center gap-1.5 mt-2 ${trendColors[trendDirection]}`}>
          <TrendIcon className="w-3.5 h-3.5" />
          <span className="text-xs font-label font-medium">{trend}</span>
          {trendLabel && (
            <span className="text-xs text-on-surface-variant ml-1">{trendLabel}</span>
          )}
        </div>
      )}
    </motion.div>
  );
}
