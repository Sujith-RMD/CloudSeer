import React from "react";
import { motion } from "framer-motion";
import { Brain, Lightbulb, ArrowRight } from "lucide-react";

export default function IntelligenceInsight() {
  return (
    <motion.div
      className="glass rounded-xl p-6 ghost-border shadow-glow-secondary"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
    >
      <div className="flex items-start gap-4">
        {/* AI orb */}
        <motion.div
          className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center"
          style={{
            background: "radial-gradient(circle, #ac8aff, #9bffce)",
          }}
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <Brain className="w-6 h-6 text-surface" />
        </motion.div>

        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Lightbulb className="w-4 h-4 text-secondary" />
            <h3 className="text-sm font-headline font-bold text-on-surface">
              CloudSeer Intelligence Insight
            </h3>
          </div>
          <p className="text-sm font-body text-on-surface-variant leading-relaxed">
            Our models detect a potential <span className="text-error font-semibold">18% cost increase</span> during
            the upcoming weekend due to seasonal API traffic shifts. We recommend
            pre-provisioning <span className="text-primary font-semibold">2 additional Reserve Instances</span> to
            mitigate on-demand spikes.
          </p>

          <div className="flex items-center gap-3 mt-4">
            <button className="btn-primary text-xs flex items-center gap-1.5">
              Apply RI Strategy
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button className="btn-ghost text-xs">
              View Details
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
