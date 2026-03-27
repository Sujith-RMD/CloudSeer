import React from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Search, Zap, Brain } from "lucide-react";

const severityConfig = {
  critical: { color: "text-error", bg: "bg-error/10", border: "border-error/20" },
  high: { color: "text-error-dim", bg: "bg-error/10", border: "border-error-dim/20" },
  medium: { color: "text-primary", bg: "bg-primary/10", border: "border-primary/20" },
};

export default function DetectionCard({
  title,
  type,
  severity = "critical",
  confidence,
  costImpact,
  claudeSummary,
  index = 0,
}) {
  const sev = severityConfig[severity] || severityConfig.medium;

  return (
    <motion.div
      className="card-base p-5 space-y-4"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-lg ${sev.bg} flex items-center justify-center`}>
            <AlertTriangle className={`w-5 h-5 ${sev.color}`} />
          </div>
          <div>
            <h4 className="text-sm font-headline font-bold text-on-surface">{title}</h4>
            <span className="text-[11px] font-label text-on-surface-variant">{type}</span>
          </div>
        </div>
        <span
          className={`px-2.5 py-1 rounded-full text-[10px] font-label font-semibold uppercase tracking-wider ${sev.bg} ${sev.color}`}
        >
          {severity}
        </span>
      </div>

      {/* Confidence bar */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] font-label text-on-surface-variant">Confidence</span>
          <span className="text-xs font-headline font-bold text-on-surface">
            {(confidence * 100).toFixed(0)}%
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-surface-container-high overflow-hidden">
          <motion.div
            className={`h-full rounded-full ${
              confidence >= 0.9
                ? "bg-error"
                : confidence >= 0.8
                ? "bg-primary"
                : "bg-on-surface-variant"
            }`}
            initial={{ width: 0 }}
            animate={{ width: `${confidence * 100}%` }}
            transition={{ delay: index * 0.1 + 0.3, duration: 0.6, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Cost impact */}
      <div className="flex items-center gap-2 text-xs font-label">
        <span className="text-on-surface-variant">Cost Impact:</span>
        <span className="font-headline font-bold text-error">{costImpact}</span>
      </div>

      {/* Claude summary */}
      {claudeSummary && (
        <div className="glass-light rounded-lg p-4 ghost-border">
          <div className="flex items-center gap-2 mb-2">
            <div
              className="w-5 h-5 rounded-full flex items-center justify-center"
              style={{ background: "radial-gradient(circle, #ac8aff, #9bffce)" }}
            >
              <Brain className="w-3 h-3 text-surface" />
            </div>
            <span className="text-[11px] font-label font-semibold text-secondary uppercase tracking-wider">
              Claude Intelligence
            </span>
          </div>
          <p className="text-xs font-body text-on-surface-variant leading-relaxed">
            {claudeSummary}
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2 pt-1">
        <button className="btn-ghost text-xs flex items-center gap-1.5 !px-3 !py-1.5">
          <Search className="w-3.5 h-3.5" />
          Investigate
        </button>
        <button className="btn-primary text-xs flex items-center gap-1.5 !px-3 !py-1.5">
          <Zap className="w-3.5 h-3.5" />
          Auto-Fix
        </button>
      </div>
    </motion.div>
  );
}
