import React from "react";
import { motion } from "framer-motion";
import { AlertTriangle, ArrowRight, Zap } from "lucide-react";
import StatusDot from "../common/StatusDot.jsx";

const demoAnomalies = [
  {
    id: 1,
    title: "EC2 Burst Spend Spike",
    description:
      "Unusual CPU credit depletion on dev cluster. Recommended action: Terminate rogue Jenkins job #9812.",
    severity: "critical",
    confidence: 0.94,
    costImpact: "$2.40/hr",
  },
  {
    id: 2,
    title: "Zombie S3 Buckets",
    description:
      "Identified 14 buckets with 0 access in 90 days. Estimated monthly waste: $214.50.",
    severity: "high",
    confidence: 0.88,
    costImpact: "$214.50/mo",
  },
  {
    id: 3,
    title: "Reserved Instance Mismatch",
    description:
      "Current RI coverage is at 74%. Purchase 4 more m5.xlarge instances to save 32%.",
    severity: "medium",
    confidence: 0.79,
    costImpact: "$1,240/mo",
  },
];

const severityConfig = {
  critical: {
    badge: "bg-error/12 text-error border border-error/20",
    icon: "text-error",
    glow: "rgba(255, 113, 108, 0.08)",
  },
  high: {
    badge: "bg-error/8 text-error-dim border border-error-dim/15",
    icon: "text-error-dim",
    glow: "rgba(215, 56, 59, 0.06)",
  },
  medium: {
    badge: "bg-primary/8 text-primary border border-primary/15",
    icon: "text-primary",
    glow: "rgba(133, 173, 255, 0.06)",
  },
  low: {
    badge: "bg-on-surface-variant/8 text-on-surface-variant border border-on-surface-variant/10",
    icon: "text-on-surface-variant",
    glow: "transparent",
  },
};

export default function AnomalyFeed({ anomalies = [] }) {
  const list = anomalies.length
    ? anomalies.map((a, idx) => ({
        id: idx + 1,
        title: `${a.type} on ${a.resource_id}`,
        description: a.claude_summary,
        severity: a.confidence >= 0.9 ? "critical" : a.confidence >= 0.8 ? "high" : "medium",
        confidence: Number(a.confidence || 0),
        costImpact: `$${Number(a.cost_impact_usd || 0).toFixed(2)}/hr`,
      }))
    : demoAnomalies;

  return (
    <motion.div
      className="card-base p-6"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.35 }}
    >
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-headline font-bold text-on-surface">
          Active Anomalies
        </h3>
        <motion.span
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-label font-semibold"
          style={{
            background: "rgba(255, 113, 108, 0.08)",
            border: "1px solid rgba(255, 113, 108, 0.15)",
            color: "#ff716c",
          }}
          animate={{ scale: [1, 1.03, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <StatusDot variant="live" className="!w-[5px] !h-[5px]" />
          {list.length} Active
        </motion.span>
      </div>

      <div className="space-y-3">
        {list.map((a, i) => {
          const config = severityConfig[a.severity] || severityConfig.medium;
          return (
            <motion.div
              key={a.id}
              className="p-4 rounded-xl transition-all cursor-pointer group relative overflow-hidden"
              style={{
                background: "rgba(25, 25, 28, 0.6)",
              }}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + i * 0.1, duration: 0.35 }}
              whileHover={{
                background: "rgba(31, 31, 34, 0.8)",
                x: 3,
              }}
            >
              {/* Left severity accent */}
              <div
                className="absolute left-0 top-0 bottom-0 w-[2px] rounded-r-full opacity-60"
                style={{
                  background:
                    a.severity === "critical"
                      ? "#ff716c"
                      : a.severity === "high"
                        ? "#d7383b"
                        : "#85adff",
                }}
              />

              <div className="flex items-start justify-between mb-2 pl-2">
                <div className="flex items-center gap-2">
                  <Zap
                    className={`w-3.5 h-3.5 ${config.icon}`}
                  />
                  <h4 className="text-sm font-headline font-semibold text-on-surface">
                    {a.title}
                  </h4>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[9px] font-label uppercase tracking-wider ${config.badge}`}
                >
                  {a.severity}
                </span>
              </div>
              <p className="text-[11px] font-body text-on-surface-variant/60 leading-relaxed mb-3 pl-2">
                {a.description}
              </p>
              <div className="flex items-center justify-between pl-2">
                <div className="flex items-center gap-4 text-[10px] font-label text-on-surface-variant/50">
                  <span>
                    Confidence:{" "}
                    <span className="text-on-surface font-semibold">
                      {(a.confidence * 100).toFixed(0)}%
                    </span>
                  </span>
                  <span>
                    Impact:{" "}
                    <span className="text-error font-semibold">
                      {a.costImpact}
                    </span>
                  </span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-on-surface-variant/20 group-hover:text-primary/60 group-hover:translate-x-1 transition-all" />
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
