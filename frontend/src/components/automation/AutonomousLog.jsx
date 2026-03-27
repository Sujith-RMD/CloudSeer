import React from "react";
import { motion } from "framer-motion";
import { StopCircle, Trash2, SlidersHorizontal, ArrowDownCircle } from "lucide-react";

const logs = [
  {
    icon: StopCircle,
    title: "Stopped 5 idle instances",
    detail: "+$42/hr recovered",
    time: "3 min ago",
    color: "text-tertiary",
    bg: "bg-tertiary/10",
  },
  {
    icon: Trash2,
    title: "Cleaned 2TB of storage",
    detail: "+$1.2k total savings",
    time: "18 min ago",
    color: "text-primary",
    bg: "bg-primary/10",
  },
  {
    icon: SlidersHorizontal,
    title: "Limited concurrency on Lambda",
    detail: "Stability focus applied",
    time: "1 hr ago",
    color: "text-secondary",
    bg: "bg-secondary/10",
  },
  {
    icon: ArrowDownCircle,
    title: "Resized RDS Instance (t3.micro)",
    detail: "+$18/day impact",
    time: "2 hrs ago",
    color: "text-tertiary",
    bg: "bg-tertiary/10",
  },
];

export default function AutonomousLog() {
  return (
    <div className="card-base p-6">
      <h3 className="text-base font-headline font-bold text-on-surface mb-4">
        Autonomous Log
      </h3>

      <div className="relative space-y-0">
        {/* Vertical timeline line */}
        <div className="absolute left-[18px] top-3 bottom-3 w-px bg-outline-variant/20" />

        {logs.map((log, i) => {
          const Icon = log.icon;
          return (
            <motion.div
              key={i}
              className="relative flex items-start gap-4 py-3"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1, duration: 0.35 }}
            >
              {/* Icon circle */}
              <div
                className={`flex-shrink-0 w-9 h-9 rounded-full ${log.bg} flex items-center justify-center z-10`}
              >
                <Icon className={`w-4 h-4 ${log.color}`} />
              </div>

              {/* Content */}
              <div className="flex-1 pt-1">
                <p className="text-sm font-body text-on-surface font-medium">
                  {log.title}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className={`text-xs font-label font-semibold ${log.color}`}>
                    {log.detail}
                  </span>
                  <span className="text-[10px] font-label text-on-surface-variant">
                    · {log.time}
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
