import React from "react";
import { motion } from "framer-motion";
import {
  StopCircle,
  Trash2,
  SlidersHorizontal,
  ArrowDownCircle,
} from "lucide-react";

const logs = [
  {
    icon: StopCircle,
    title: "Stopped 5 idle instances",
    detail: "+$42/hr recovered",
    time: "3 min ago",
    color: "#9bffce",
    bg: "rgba(155, 255, 206, 0.06)",
  },
  {
    icon: Trash2,
    title: "Cleaned 2TB of storage",
    detail: "+$1.2k total savings",
    time: "18 min ago",
    color: "#85adff",
    bg: "rgba(133, 173, 255, 0.06)",
  },
  {
    icon: SlidersHorizontal,
    title: "Limited concurrency on Lambda",
    detail: "Stability focus applied",
    time: "1 hr ago",
    color: "#ac8aff",
    bg: "rgba(172, 138, 255, 0.06)",
  },
  {
    icon: ArrowDownCircle,
    title: "Resized RDS Instance (t3.micro)",
    detail: "+$18/day impact",
    time: "2 hrs ago",
    color: "#9bffce",
    bg: "rgba(155, 255, 206, 0.06)",
  },
];

export default function AutonomousLog() {
  return (
    <motion.div
      className="card-base p-6"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.15 }}
    >
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-headline font-bold text-on-surface">
          Autonomous Log
        </h3>
        <span className="text-[9px] font-label text-on-surface-variant/40 uppercase tracking-wider">
          Auto-pilot
        </span>
      </div>

      <div className="relative space-y-0">
        {/* Vertical timeline line with gradient */}
        <div
          className="absolute left-[18px] top-5 bottom-5 w-px"
          style={{
            background:
              "linear-gradient(180deg, rgba(133, 173, 255, 0.15), rgba(172, 138, 255, 0.1), rgba(155, 255, 206, 0.08), transparent)",
          }}
        />

        {logs.map((log, i) => {
          const Icon = log.icon;
          return (
            <motion.div
              key={i}
              className="relative flex items-start gap-4 py-3.5 group cursor-default"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.12, duration: 0.4 }}
              whileHover={{ x: 3 }}
            >
              {/* Icon circle with glow */}
              <motion.div
                className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center z-10 transition-all"
                style={{
                  background: log.bg,
                  border: `1px solid ${log.color}15`,
                }}
                whileHover={{
                  boxShadow: `0 0 15px ${log.color}25`,
                  borderColor: `${log.color}30`,
                }}
              >
                <Icon
                  className="w-4 h-4"
                  style={{ color: log.color }}
                />
              </motion.div>

              {/* Content */}
              <div className="flex-1 pt-1">
                <p className="text-sm font-body text-on-surface font-medium group-hover:text-on-surface transition-colors">
                  {log.title}
                </p>
                <div className="flex items-center gap-2.5 mt-0.5">
                  <span
                    className="text-xs font-label font-semibold"
                    style={{ color: log.color }}
                  >
                    {log.detail}
                  </span>
                  <span className="text-[9px] font-label text-on-surface-variant/30">
                    · {log.time}
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
