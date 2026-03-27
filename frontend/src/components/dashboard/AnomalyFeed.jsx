import React from "react";
import { motion } from "framer-motion";
import { AlertTriangle, ArrowRight } from "lucide-react";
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

const severityColors = {
  critical: "bg-error/10 text-error",
  high: "bg-error/10 text-error-dim",
  medium: "bg-primary/10 text-primary",
  low: "bg-on-surface-variant/10 text-on-surface-variant",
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
    <div className="card-base p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-headline font-bold text-on-surface">
          Active Anomalies
        </h3>
        <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-error/10 text-error text-[11px] font-label font-medium">
          <StatusDot variant="live" className="!w-[6px] !h-[6px]" />
          {list.length} Active
        </span>
      </div>

      <div className="space-y-3">
        {list.map((a, i) => (
          <motion.div
            key={a.id}
            className="p-4 rounded-lg bg-surface-container hover:bg-surface-container-high transition-colors cursor-pointer group"
            initial={{ opacity: 0, x: 6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08, duration: 0.3 }}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-error" />
                <h4 className="text-sm font-headline font-semibold text-on-surface">
                  {a.title}
                </h4>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-label uppercase tracking-wider ${
                  severityColors[a.severity]
                }`}
              >
                {a.severity}
              </span>
            </div>
            <p className="text-xs font-body text-on-surface-variant leading-relaxed mb-3">
              {a.description}
            </p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-[11px] font-label text-on-surface-variant">
                <span>
                  Confidence:{" "}
                  <span className="text-on-surface font-medium">
                    {(a.confidence * 100).toFixed(0)}%
                  </span>
                </span>
                <span>
                  Impact:{" "}
                  <span className="text-error font-medium">{a.costImpact}</span>
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-on-surface-variant opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
