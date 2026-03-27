import React from "react";
import { motion } from "framer-motion";
import { Brain, Lightbulb, ArrowRight, Sparkles } from "lucide-react";

export default function IntelligenceInsight() {
  return (
    <motion.div
      className="rounded-xl p-7 relative overflow-hidden"
      style={{
        background:
          "linear-gradient(135deg, rgba(38, 37, 40, 0.6), rgba(30, 30, 33, 0.4))",
        backdropFilter: "blur(20px)",
        border: "1px solid rgba(172, 138, 255, 0.1)",
        boxShadow: "0 0 50px rgba(172, 138, 255, 0.06)",
      }}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4, duration: 0.5 }}
    >
      {/* Top gradient line */}
      <div
        className="absolute top-0 left-0 right-0 h-[1px]"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(172, 138, 255, 0.3), rgba(155, 255, 206, 0.15), transparent)",
        }}
      />

      <div className="flex items-start gap-6 relative z-10">
        {/* AI orb */}
        <motion.div
          className="flex-shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center relative"
          style={{
            background: "radial-gradient(circle at 30% 30%, #c4acff, #ac8aff, #9bffce)",
            boxShadow: "0 0 35px rgba(172, 138, 255, 0.25)",
          }}
          animate={{
            scale: [1, 1.06, 1],
            rotate: [0, 3, -3, 0],
            boxShadow: [
              "0 0 35px rgba(172, 138, 255, 0.25)",
              "0 0 50px rgba(172, 138, 255, 0.35)",
              "0 0 35px rgba(172, 138, 255, 0.25)",
            ],
          }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <Brain className="w-7 h-7 text-surface" />
          {/* Gleam */}
          <div
            className="absolute inset-0 rounded-2xl"
            style={{
              background:
                "radial-gradient(circle at 35% 25%, rgba(255,255,255,0.3), transparent 50%)",
            }}
          />
        </motion.div>

        <div className="flex-1">
          <div className="flex items-center gap-2.5 mb-3">
            <Sparkles className="w-4 h-4 text-secondary/60" />
            <h3 className="text-sm font-headline font-bold text-on-surface">
              CloudSeer Intelligence Insight
            </h3>
          </div>
          <p className="text-sm font-body text-on-surface-variant/60 leading-relaxed">
            Our models detect a potential{" "}
            <span className="text-error font-semibold text-glow-error">
              18% cost increase
            </span>{" "}
            during the upcoming weekend due to seasonal API traffic shifts. We
            recommend pre-provisioning{" "}
            <span className="text-primary font-semibold">
              2 additional Reserve Instances
            </span>{" "}
            to mitigate on-demand spikes.
          </p>

          <div className="flex items-center gap-3 mt-5">
            <motion.button
              className="btn-primary text-xs flex items-center gap-2"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.97 }}
            >
              Apply RI Strategy
              <ArrowRight className="w-3.5 h-3.5" />
            </motion.button>
            <motion.button
              className="btn-ghost text-xs"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
            >
              View Details
            </motion.button>
          </div>
        </div>
      </div>

      {/* Shimmer */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(172, 138, 255, 0.02), transparent)",
        }}
        animate={{ x: ["-100%", "200%"] }}
        transition={{ duration: 6, repeat: Infinity, repeatDelay: 3 }}
      />

      {/* Corner glow */}
      <div
        className="absolute -bottom-20 -right-20 w-48 h-48 rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(172, 138, 255, 0.06), transparent 70%)",
        }}
      />
    </motion.div>
  );
}
