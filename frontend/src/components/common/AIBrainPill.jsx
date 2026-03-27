import React from "react";
import { motion } from "framer-motion";
import { Brain } from "lucide-react";

export default function AIBrainPill() {
  return (
    <motion.div
      className="flex items-center gap-2 px-3 py-1.5 rounded-full glass ghost-border"
      animate={{ scale: [1, 1.02, 1] }}
      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
    >
      <motion.div
        className="w-5 h-5 rounded-full flex items-center justify-center"
        style={{
          background: "radial-gradient(circle, #ac8aff, #9bffce)",
        }}
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <Brain className="w-3 h-3 text-surface" />
      </motion.div>
      <span className="text-[11px] font-label font-semibold text-on-surface uppercase tracking-wider">
        AI Brain Active
      </span>
      <span className="glow-dot glow-dot-ai" />
    </motion.div>
  );
}
