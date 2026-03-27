import React from "react";
import { motion } from "framer-motion";
import { TrendingDown, DollarSign, Gauge } from "lucide-react";

export default function SavingsHero() {
  return (
    <motion.div
      className="card-base p-8 shadow-glow-tertiary"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-center gap-2 mb-1">
        <span className="text-xs font-label text-on-surface-variant uppercase tracking-wider">
          Total Cost Savings (MTD)
        </span>
      </div>
      <div className="flex items-baseline gap-2 mb-6">
        <span className="text-lg font-headline font-bold text-outline">$</span>
        <motion.span
          className="text-5xl font-headline font-extrabold text-tertiary tracking-tight"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          84,291
        </motion.span>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div>
          <span className="text-[11px] font-label text-on-surface-variant uppercase tracking-wider block mb-1">
            Unoptimized Projection
          </span>
          <div className="flex items-center gap-1.5">
            <DollarSign className="w-4 h-4 text-error" />
            <span className="text-lg font-headline font-bold text-on-surface">
              212,400
            </span>
          </div>
        </div>
        <div>
          <span className="text-[11px] font-label text-on-surface-variant uppercase tracking-wider block mb-1">
            Active Mode Spend
          </span>
          <div className="flex items-center gap-1.5">
            <TrendingDown className="w-4 h-4 text-tertiary" />
            <span className="text-lg font-headline font-bold text-on-surface">
              128,109
            </span>
          </div>
        </div>
        <div>
          <span className="text-[11px] font-label text-on-surface-variant uppercase tracking-wider block mb-1">
            Efficiency Score
          </span>
          <div className="flex items-center gap-1.5">
            <Gauge className="w-4 h-4 text-primary" />
            <span className="text-lg font-headline font-bold text-primary">96.2</span>
            <span className="text-xs text-on-surface-variant">/100</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
