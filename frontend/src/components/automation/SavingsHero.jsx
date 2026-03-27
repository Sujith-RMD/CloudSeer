import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { TrendingDown, DollarSign, Gauge, ArrowDown } from "lucide-react";

function AnimatedCounter({ end, prefix = "", suffix = "", duration = 1500 }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const numericEnd = parseInt(String(end).replace(/,/g, ""));

    const animate = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setValue(Math.round(numericEnd * eased));
      if (progress < 1) requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  }, [end, duration]);

  return (
    <span>
      {prefix}
      {value.toLocaleString()}
      {suffix}
    </span>
  );
}

export default function SavingsHero() {
  return (
    <motion.div
      className="card-base p-8 relative overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      style={{
        boxShadow: "0 0 60px rgba(155, 255, 206, 0.06)",
      }}
    >
      {/* Background gradient orb */}
      <motion.div
        className="absolute -top-20 -right-20 w-64 h-64 rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, rgba(155, 255, 206, 0.06), transparent 70%)",
        }}
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.5, 0.8, 0.5],
        }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-[10px] font-label text-on-surface-variant/50 uppercase tracking-[0.2em]">
            Total Cost Savings (MTD)
          </span>
          <motion.div
            className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold"
            style={{
              background: "rgba(155, 255, 206, 0.08)",
              color: "#9bffce",
              border: "1px solid rgba(155, 255, 206, 0.12)",
            }}
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <ArrowDown className="w-2.5 h-2.5" />
            Costs
          </motion.div>
        </div>
        <div className="flex items-baseline gap-2 mb-8">
          <span className="text-xl font-headline font-bold text-outline/60">
            $
          </span>
          <motion.div
            className="text-6xl font-extrabold tracking-tight text-glow-tertiary"
            style={{ color: "#9bffce" }}
            initial={{ opacity: 0, scale: 0.85, filter: "blur(8px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            transition={{ delay: 0.3, duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
          >
            <AnimatedCounter end="84291" duration={2000} />
          </motion.div>
        </div>

        <div className="grid grid-cols-3 gap-8">
          <div>
            <span className="text-[10px] font-label text-on-surface-variant/40 uppercase tracking-[0.15em] block mb-2">
              Unoptimized Projection
            </span>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-error/8 flex items-center justify-center">
                <DollarSign className="w-3.5 h-3.5 text-error/60" />
              </div>
              <span className="text-lg font-headline font-bold text-on-surface">
                <AnimatedCounter end="212400" prefix="" duration={1800} />
              </span>
            </div>
          </div>
          <div>
            <span className="text-[10px] font-label text-on-surface-variant/40 uppercase tracking-[0.15em] block mb-2">
              Active Mode Spend
            </span>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-tertiary/8 flex items-center justify-center">
                <TrendingDown className="w-3.5 h-3.5 text-tertiary/60" />
              </div>
              <span className="text-lg font-headline font-bold text-on-surface">
                <AnimatedCounter end="128109" duration={1800} />
              </span>
            </div>
          </div>
          <div>
            <span className="text-[10px] font-label text-on-surface-variant/40 uppercase tracking-[0.15em] block mb-2">
              Efficiency Score
            </span>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-primary/8 flex items-center justify-center">
                <Gauge className="w-3.5 h-3.5 text-primary/60" />
              </div>
              <span className="text-lg font-headline font-bold text-primary">
                96.2
              </span>
              <span className="text-xs text-on-surface-variant/40">/100</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom gradient line */}
      <div className="absolute bottom-0 left-0 right-0 h-[1px]"
        style={{
          background: "linear-gradient(90deg, transparent, rgba(155, 255, 206, 0.2), transparent)",
        }}
      />
    </motion.div>
  );
}
