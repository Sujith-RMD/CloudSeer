import React from "react";
import { motion } from "framer-motion";
import { AlertCircle, CheckCircle, Activity } from "lucide-react";

const events = [
  {
    icon: AlertCircle,
    title: "CPU Usage Spike (94%)",
    detail: "Today, 04:12 AM • Impacted 4 nodes",
    color: "text-error",
    dotColor: "bg-error",
  },
  {
    icon: CheckCircle,
    title: "Scaling Resolved",
    detail: "Yesterday, 11:45 PM • Optimized fleet",
    color: "text-tertiary",
    dotColor: "bg-tertiary",
  },
  {
    icon: Activity,
    title: "Baseline Shift",
    detail: "Oct 24, 09:12 PM • Seasonal pattern detected",
    color: "text-primary",
    dotColor: "bg-primary",
  },
];

export default function AnomalyLog() {
  return (
    <div className="card-base p-6">
      <div className="flex items-center gap-2 mb-4">
        <AlertCircle className="w-4 h-4 text-error" />
        <h3 className="text-base font-headline font-bold text-on-surface">
          Anomaly Log
        </h3>
      </div>

      <div className="relative space-y-0">
        {/* Vertical connector line */}
        <div className="absolute left-[7px] top-3 bottom-3 w-px bg-outline-variant/20" />

        {events.map((event, i) => {
          const Icon = event.icon;
          return (
            <motion.div
              key={i}
              className="relative flex items-start gap-4 py-3"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1, duration: 0.35 }}
            >
              {/* Dot */}
              <div
                className={`flex-shrink-0 w-[14px] h-[14px] rounded-full ${event.dotColor} z-10 mt-1 ring-2 ring-surface`}
              />

              {/* Content */}
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <Icon className={`w-4 h-4 ${event.color}`} />
                  <h4 className="text-sm font-body text-on-surface font-medium">
                    {event.title}
                  </h4>
                </div>
                <p className="text-[11px] font-label text-on-surface-variant mt-0.5 pl-6">
                  {event.detail}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
