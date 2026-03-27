import React from "react";
import { motion } from "framer-motion";

export default function AIBrainPill() {
  return (
    <motion.div
      className="glass rounded-full px-4 py-2 flex items-center gap-2.5 cursor-default relative overflow-hidden"
      style={{
        border: "1px solid rgba(172, 138, 255, 0.12)",
        boxShadow: "0 0 20px rgba(172, 138, 255, 0.06)",
      }}
      whileHover={{
        boxShadow: "0 0 30px rgba(172, 138, 255, 0.12)",
      }}
    >
      {/* Animated AI orb */}
      <motion.div
        className="w-5 h-5 rounded-full flex-shrink-0 relative"
        style={{
          background: "radial-gradient(circle at 30% 30%, #c4acff, #ac8aff, #9bffce)",
        }}
        animate={{
          scale: [1, 1.12, 1],
          rotate: [0, 180, 360],
        }}
        transition={{
          scale: { duration: 3, repeat: Infinity, ease: "easeInOut" },
          rotate: { duration: 20, repeat: Infinity, ease: "linear" },
        }}
      >
        {/* Inner gleam */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(circle at 35% 35%, rgba(255,255,255,0.4), transparent 50%)",
          }}
        />
      </motion.div>

      <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#f9f5f8]/80">
        AI Brain
      </span>

      {/* Status text with animation */}
      <motion.span
        className="text-[10px] font-semibold tracking-wider uppercase text-tertiary/70"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      >
        Active
      </motion.span>

      <span className="glow-dot glow-dot-ai !w-[6px] !h-[6px]" />

      {/* Shimmer effect */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(172, 138, 255, 0.04), transparent)",
        }}
        animate={{ x: ["-100%", "200%"] }}
        transition={{ duration: 4, repeat: Infinity, repeatDelay: 3 }}
      />
    </motion.div>
  );
}
