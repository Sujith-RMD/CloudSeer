import React, { useState } from "react";
import { motion } from "framer-motion";
import { Power, Cpu } from "lucide-react";
import SavingsHero from "../components/automation/SavingsHero.jsx";
import EfficiencyGauge from "../components/automation/EfficiencyGauge.jsx";
import SpendGapChart from "../components/automation/SpendGapChart.jsx";
import AutonomousLog from "../components/automation/AutonomousLog.jsx";
import ClusterGrid from "../components/automation/ClusterGrid.jsx";
import { SlidingDiagonals } from "../components/ui/sliding-diagonals.jsx";

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 },
  },
};

const staggerItem = {
  hidden: { opacity: 0, y: 20, filter: "blur(4px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.5, ease: [0.4, 0, 0.2, 1] },
  },
};

export default function Automation() {
  const [autoMode, setAutoMode] = useState(true);

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="relative">
      <SlidingDiagonals />
      {/* Page header */}
      <motion.div
        className="flex items-start justify-between mb-10"
        variants={staggerItem}
      >
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-headline font-extrabold text-on-surface tracking-tight">
              Automation & Optimization
            </h1>
            <motion.div
              className="p-1.5 rounded-lg"
              style={{ background: "rgba(155, 255, 206, 0.08)" }}
            >
              <Cpu className="w-4 h-4 text-tertiary" />
            </motion.div>
          </div>
          <p className="text-sm font-body text-on-surface-variant/70">
            Predictive cost reduction and performance tuning for North Virginia
            Region clusters.
          </p>
          
          {/* Decorative line */}
          <div className="mt-6 h-px w-full relative overflow-hidden max-w-xl">
            <div className="absolute inset-0 bg-outline-variant/10" />
            <motion.div
              className="absolute top-0 left-0 h-full w-1/3"
              style={{
                background: "linear-gradient(90deg, transparent, rgba(155, 255, 206, 0.3), transparent)",
              }}
              animate={{ x: ["-100%", "400%"] }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear", repeatDelay: 2 }}
            />
          </div>
        </div>

        {/* Auto mode toggle - premium */}
        <motion.button
          className={`flex items-center gap-3 px-5 py-2.5 rounded-full text-[11px] font-label font-bold uppercase tracking-[0.12em] transition-all relative overflow-hidden ${
            autoMode
              ? "text-tertiary"
              : "text-on-surface-variant"
          }`}
          style={{
            background: autoMode
              ? "linear-gradient(135deg, rgba(155, 255, 206, 0.08), rgba(155, 255, 206, 0.04))"
              : "rgba(25, 25, 28, 0.6)",
            border: `1px solid ${autoMode ? "rgba(155, 255, 206, 0.15)" : "rgba(72, 71, 74, 0.15)"}`,
            boxShadow: autoMode ? "0 0 25px rgba(155, 255, 206, 0.06)" : "none",
          }}
          onClick={() => setAutoMode(!autoMode)}
          whileTap={{ scale: 0.97 }}
          whileHover={{ scale: 1.02 }}
        >
          <Power className="w-4 h-4" />
          AUTO MODE: {autoMode ? "ON" : "OFF"}
          <div
            className={`w-9 h-5 rounded-full p-0.5 transition-all ${
              autoMode ? "bg-tertiary" : "bg-outline-variant"
            }`}
            style={{
              boxShadow: autoMode
                ? "0 0 12px rgba(155, 255, 206, 0.3)"
                : "none",
            }}
          >
            <motion.div
              className="w-4 h-4 rounded-full bg-surface"
              animate={{ x: autoMode ? 14 : 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              style={{
                boxShadow: autoMode
                  ? "0 0 4px rgba(155, 255, 206, 0.3)"
                  : "none",
              }}
            />
          </div>

          {/* Shimmer on active */}
          {autoMode && (
            <motion.div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: "linear-gradient(90deg, transparent, rgba(155, 255, 206, 0.04), transparent)",
              }}
              animate={{ x: ["-100%", "200%"] }}
              transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
            />
          )}
        </motion.button>
      </motion.div>

      {/* Savings hero + Efficiency gauge */}
      <motion.div
        className="grid grid-cols-[2fr_1fr] gap-6 mb-8"
        variants={staggerItem}
      >
        <SavingsHero />
        <EfficiencyGauge score={96.2} />
      </motion.div>

      {/* Spend gap + Autonomous log */}
      <motion.div
        className="grid grid-cols-[1fr_1fr] gap-6 mb-8"
        variants={staggerItem}
      >
        <SpendGapChart />
        <AutonomousLog />
      </motion.div>

      {/* Cluster grid */}
      <motion.div variants={staggerItem}>
        <ClusterGrid />
      </motion.div>
    </motion.div>
  );
}
