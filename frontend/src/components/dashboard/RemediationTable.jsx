import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { CheckCircle, RotateCcw, Wrench, ArrowUpRight } from "lucide-react";

const statusConfig = {
  success: {
    color: "text-tertiary",
    bg: "bg-tertiary/10",
    borderColor: "rgba(155, 255, 206, 0.15)",
    label: "Success",
    Icon: CheckCircle,
  },
  remediation: {
    color: "text-primary",
    bg: "bg-primary/10",
    borderColor: "rgba(133, 173, 255, 0.15)",
    label: "Remediation",
    Icon: Wrench,
  },
  rollback: {
    color: "text-error",
    bg: "bg-error/10",
    borderColor: "rgba(255, 113, 108, 0.15)",
    label: "Rolled Back",
    Icon: RotateCcw,
  },
};

export default function RemediationTable({ remediations = [] }) {
  const navigate = useNavigate();
  if (!remediations || remediations.length === 0) {
    return (
      <motion.div
        className="card-base p-6 shimmer"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <h3 className="text-lg font-headline font-bold text-on-surface mb-5">
          Recent Remediations
        </h3>
        <div className="text-sm text-on-surface-variant/70 text-center py-8">
          No recent remediations found.
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="card-base p-6 shimmer"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
    >
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-headline font-bold text-on-surface">
          Recent Remediations
        </h3>
        <motion.button
          className="text-[11px] font-label text-primary/60 hover:text-primary flex items-center gap-1 transition-colors"
          whileHover={{ x: 2 }}
          onClick={() => navigate("/automation")}
        >
          View All <ArrowUpRight className="w-3 h-3" />
        </motion.button>
      </div>

      <div className="space-y-0">
        {/* Header */}
        <div className="grid grid-cols-[1.2fr_1.2fr_auto_auto] gap-4 px-4 py-2.5 text-[10px] font-label text-on-surface-variant/40 uppercase tracking-[0.15em]">
          <span>Resource</span>
          <span>Action</span>
          <span>Savings</span>
          <span>Status</span>
        </div>

        {/* Rows */}
        {remediations.map((r, i) => {
          const cfg = statusConfig[r.status];
          return (
            <motion.div
              key={r.id}
              onClick={() => navigate(`/resources/${r.resource}`)}
              className="grid grid-cols-[1.2fr_1.2fr_auto_auto] gap-4 px-4 py-3.5 rounded-xl hover:bg-surface-container/70 transition-all items-center cursor-pointer group"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.08, duration: 0.35 }}
              whileHover={{ x: 2 }}
            >
              <div>
                <p className="text-sm font-body text-on-surface group-hover:text-primary transition-colors">
                  {r.resource}
                </p>
                <p className="text-[11px] font-label text-on-surface-variant/50 mt-0.5">
                  {r.type} · {r.time}
                </p>
              </div>
              <p className="text-sm font-body text-on-surface-variant/70">
                {r.action}
              </p>
              <span className="text-sm font-headline font-bold text-tertiary text-glow-tertiary">
                {r.savings}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-label font-medium ${cfg.bg} ${cfg.color}`}
                style={{ border: `1px solid ${cfg.borderColor}` }}
              >
                <cfg.Icon className="w-3 h-3" />
                {cfg.label}
              </span>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

