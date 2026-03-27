import React from "react";
import { motion } from "framer-motion";
import { CheckCircle, RotateCcw, Wrench } from "lucide-react";
import StatusDot from "../common/StatusDot.jsx";

const remediations = [
  {
    id: 1,
    resource: "i-0abc123",
    type: "EC2",
    action: "Stopped idle instance",
    savings: "$2.40/hr",
    status: "success",
    time: "2 min ago",
  },
  {
    id: 2,
    resource: "my-dev-bucket-logs",
    type: "S3",
    action: "Cleaned stale objects",
    savings: "$18.40",
    status: "success",
    time: "14 min ago",
  },
  {
    id: 3,
    resource: "checkout-lambda",
    type: "Lambda",
    action: "Limited concurrency to 50",
    savings: "$0.84/hr",
    status: "remediation",
    time: "1 hr ago",
  },
  {
    id: 4,
    resource: "i-0def456",
    type: "EC2",
    action: "Downscaled from m5.xlarge",
    savings: "$42.00/mo",
    status: "success",
    time: "3 hrs ago",
  },
];

const statusConfig = {
  success: {
    color: "text-tertiary",
    bg: "bg-tertiary/10",
    label: "Success",
    Icon: CheckCircle,
  },
  remediation: {
    color: "text-primary",
    bg: "bg-primary/10",
    label: "Remediation",
    Icon: Wrench,
  },
  rollback: {
    color: "text-error",
    bg: "bg-error/10",
    label: "Rolled Back",
    Icon: RotateCcw,
  },
};

export default function RemediationTable() {
  return (
    <div className="card-base p-6">
      <h3 className="text-lg font-headline font-bold text-on-surface mb-4">
        Recent Remediations
      </h3>

      <div className="space-y-0">
        {/* Header */}
        <div className="grid grid-cols-[1fr_1fr_auto_auto] gap-4 px-3 py-2 text-[11px] font-label text-on-surface-variant uppercase tracking-wider">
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
              className="grid grid-cols-[1fr_1fr_auto_auto] gap-4 px-3 py-3 rounded-lg hover:bg-surface-container transition-colors items-center"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
            >
              <div>
                <p className="text-sm font-body text-on-surface">{r.resource}</p>
                <p className="text-[11px] font-label text-on-surface-variant">
                  {r.type} · {r.time}
                </p>
              </div>
              <p className="text-sm font-body text-on-surface-variant">{r.action}</p>
              <span className="text-sm font-headline font-bold text-tertiary">
                {r.savings}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-label font-medium ${cfg.bg} ${cfg.color}`}
              >
                <cfg.Icon className="w-3 h-3" />
                {cfg.label}
              </span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
