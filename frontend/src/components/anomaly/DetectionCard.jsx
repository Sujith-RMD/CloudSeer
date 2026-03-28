import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, Zap, Search, Loader2 } from "lucide-react";
import { fetchRemediate } from "../../api/client.js";

const severityConfig = {
  critical: {
    color: "text-error",
    bg: "bg-error/10",
    border: "border-error/20",
    glowColor: "rgba(255, 113, 108, 0.08)",
    barColor: "#ff716c",
  },
  high: {
    color: "text-error-dim",
    bg: "bg-error/10",
    border: "border-error-dim/15",
    glowColor: "rgba(215, 56, 59, 0.06)",
    barColor: "#d7383b",
  },
  medium: {
    color: "text-primary",
    bg: "bg-primary/10",
    border: "border-primary/15",
    glowColor: "rgba(133, 173, 255, 0.06)",
    barColor: "#85adff",
  },
};

export default function DetectionCard({
  title,
  type,
  severity = "critical",
  confidence,
  costImpact,
  resourceId,
  recommendedAction,
  claudeSummary,
  index = 0,
}) {
  const navigate = useNavigate();
  const sev = severityConfig[severity] || severityConfig.medium;
  const confidencePercent = (confidence * 100).toFixed(0);
  const [animatedConfidence, setAnimatedConfidence] = useState(0);
  const [isFixing, setIsFixing] = useState(false);
  const [fixOutcome, setFixOutcome] = useState(null);

  const toReadableHourly = (hourlyCost, decimals = 4) =>
    Number(hourlyCost || 0).toFixed(decimals);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedConfidence(parseFloat(confidencePercent));
    }, 300 + index * 100);
    return () => clearTimeout(timer);
  }, [confidencePercent, index]);

  const handleAutoFix = async () => {
    if (!resourceId || !recommendedAction) {
      alert("Missing resource context for auto-fix.");
      return;
    }

    setIsFixing(true);
    try {
      const result = await fetchRemediate(resourceId, recommendedAction);
      const beforeCost = Number(result?.before_cost || 0);
      const afterCost = Number(result?.after_cost || 0);
      const savedCost = Math.max(0, beforeCost - afterCost);

      setFixOutcome({
        beforeHourly: toReadableHourly(beforeCost, 3),
        afterHourly: toReadableHourly(afterCost, 2),
        savedHourly: toReadableHourly(savedCost, 3),
      });
    } catch (err) {
      alert("Failed to auto-fix: " + err.message);
    } finally {
      setIsFixing(false);
    }
  };

  return (
    <motion.div
      className="card-base p-6 space-y-4 relative overflow-hidden group"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.12, duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
      whileHover={{
        boxShadow: `0 0 40px ${sev.glowColor}`,
      }}
    >
      {/* Left accent bar */}
      <div
        className="absolute left-0 top-0 bottom-0 w-[2px] rounded-r-full"
        style={{ background: sev.barColor, opacity: 0.5 }}
      />

      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <motion.div
            className={`w-10 h-10 rounded-xl ${sev.bg} flex items-center justify-center`}
            whileHover={{ scale: 1.1, rotate: 10 }}
          >
            <AlertTriangle className={`w-5 h-5 ${sev.color}`} />
          </motion.div>
          <div>
            <h4 className="text-sm font-headline font-bold text-on-surface">
              {title}
            </h4>
            <span className="text-[11px] font-label text-on-surface-variant/50">
              {type}
            </span>
          </div>
        </div>
        <motion.span
          className={`px-3 py-1 rounded-full text-[9px] font-label font-bold uppercase tracking-[0.15em] ${sev.bg} ${sev.color}`}
          style={{ border: `1px solid ${sev.barColor}20` }}
          animate={
            severity === "critical"
              ? {
                  boxShadow: [
                    `0 0 0px ${sev.barColor}00`,
                    `0 0 10px ${sev.barColor}30`,
                    `0 0 0px ${sev.barColor}00`,
                  ],
                }
              : {}
          }
          transition={{ duration: 2, repeat: Infinity }}
        >
          {severity}
        </motion.span>
      </div>

      {/* Confidence bar */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-label text-on-surface-variant/50 uppercase tracking-wider">
            Confidence
          </span>
          <motion.span
            className="text-xs font-headline font-bold text-on-surface"
            key={animatedConfidence}
          >
            {confidencePercent}%
          </motion.span>
        </div>
        <div className="w-full bg-[#1f1f22] rounded-full h-2 overflow-hidden">
          <motion.div
            className="h-2 rounded-full relative"
            style={{
              background: `linear-gradient(90deg, ${sev.barColor}99, ${sev.barColor})`,
              boxShadow: `0 0 8px ${sev.barColor}40`,
            }}
            initial={{ width: "0%" }}
            animate={{ width: `${animatedConfidence}%` }}
            transition={{ duration: 1.2, delay: 0.3 + index * 0.1, ease: "easeOut" }}
          >
            {/* Shimmer on the bar */}
            <motion.div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)",
              }}
              animate={{ x: ["-100%", "200%"] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 1.5 }}
            />
          </motion.div>
        </div>
      </div>

      {/* Cost impact */}
      <div className="flex items-center gap-2 text-xs font-label">
        <span className="text-on-surface-variant/50">Cost Impact:</span>
        <span className="font-headline font-bold text-error text-glow-error">
          {costImpact}
        </span>
      </div>

      {/* Claude Intelligence */}
      {claudeSummary && (
        <motion.div
          className="rounded-xl p-4 relative overflow-hidden mt-4"
          style={{
            background:
              "linear-gradient(135deg, rgba(172, 138, 255, 0.04), rgba(155, 255, 206, 0.02))",
            border: "1px solid rgba(172, 138, 255, 0.1)",
          }}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 + index * 0.1, duration: 0.4 }}
        >
          {/* Header */}
          <div className="flex items-center gap-2.5 mb-2.5">
            <motion.div
              className="w-5 h-5 rounded-full flex-shrink-0"
              style={{
                background:
                  "radial-gradient(circle at 35% 35%, #c4acff, #ac8aff, #9bffce)",
              }}
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            />
            <span className="text-[9px] font-bold tracking-[0.2em] uppercase text-secondary/70">
              Claude Intelligence
            </span>
          </div>
          {/* Summary text */}
          <p className="text-[12px] text-on-surface-variant/60 leading-relaxed">
            {claudeSummary}
          </p>

          {/* Shimmer */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(172, 138, 255, 0.03), transparent)",
            }}
            animate={{ x: ["-100%", "200%"] }}
            transition={{ duration: 5, repeat: Infinity, repeatDelay: 3 }}
          />
        </motion.div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-3 pt-2">
        <motion.button
          onClick={() => navigate(`/resources/${resourceId}`)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-on-surface/80 transition-all relative overflow-hidden"
          style={{
            border: "1px solid rgba(72, 71, 74, 0.15)",
          }}
          whileHover={{
            borderColor: "rgba(133, 173, 255, 0.2)",
            background: "rgba(133, 173, 255, 0.04)",
          }}
          whileTap={{ scale: 0.97 }}
        >
          <Search className="w-3.5 h-3.5" />
          Investigate
        </motion.button>
        <motion.button
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-[#002c66] disabled:opacity-50"
          style={{
            background: "linear-gradient(135deg, #85adff, #6e9fff)",
            boxShadow: "0 0 15px rgba(133, 173, 255, 0.15)",
          }}
          whileHover={!isFixing ? {
            boxShadow: "0 0 30px rgba(133, 173, 255, 0.3)",
            y: -2,
          } : {}}
          whileTap={!isFixing ? { scale: 0.97 } : {}}
          onClick={handleAutoFix}
          disabled={isFixing}
        >
          {isFixing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
          {isFixing ? "Fixing..." : "Auto-Fix"}
        </motion.button>
      </div>

      {fixOutcome && (
        <motion.div
          className="rounded-lg p-3 border mt-1"
          style={{
            background: "rgba(133, 173, 255, 0.06)",
            borderColor: "rgba(133, 173, 255, 0.2)",
          }}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <p className="text-[11px] text-on-surface-variant/75 uppercase tracking-wider mb-1">
            Auto-Fix Result
          </p>
          <p className="text-sm font-medium text-on-surface">
            Before: ${fixOutcome.beforeHourly}/hr {"->"} After: ${fixOutcome.afterHourly}/hr. Saved.
          </p>
          <p className="text-xs text-tertiary mt-1">
            Estimated savings: ${fixOutcome.savedHourly}/hr
          </p>
        </motion.div>
      )}
    </motion.div>
  );
}
