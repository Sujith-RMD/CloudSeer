import React from "react";
import { motion } from "framer-motion";
import { Wrench, CheckCircle } from "lucide-react";

export default function RemediationEvents({ events = [] }) {


  return (
    <div className="card-base p-6">
      <div className="flex items-center gap-2 mb-4">
        <Wrench className="w-4 h-4 text-primary" />
        <h3 className="text-base font-headline font-bold text-on-surface">
          Auto-Remediation Events
        </h3>
      </div>

      <div className="space-y-0">
        {events.length === 0 && (
          <p className="text-xs font-body text-on-surface-variant/70 py-2">
            No live remediation events for this resource.
          </p>
        )}

        {events.map((event, i) => (
          <motion.div
            key={i}
            className="flex items-center gap-4 py-3 hover:bg-surface-container rounded-lg px-2 -mx-2 transition-colors"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, duration: 0.3 }}
          >
            <CheckCircle className="w-4 h-4 text-tertiary flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-body text-on-surface">{event.action}</p>
              <p className="text-[11px] font-label text-on-surface-variant truncate">
                {event.resource} — {event.result}
              </p>
            </div>
            <span className="text-[10px] font-label text-on-surface-variant whitespace-nowrap">
              {event.time}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

