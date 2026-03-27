import React, { useState } from "react";
import { motion } from "framer-motion";
import { Power } from "lucide-react";
import SavingsHero from "../components/automation/SavingsHero.jsx";
import EfficiencyGauge from "../components/automation/EfficiencyGauge.jsx";
import SpendGapChart from "../components/automation/SpendGapChart.jsx";
import AutonomousLog from "../components/automation/AutonomousLog.jsx";
import ClusterGrid from "../components/automation/ClusterGrid.jsx";

export default function Automation() {
  const [autoMode, setAutoMode] = useState(true);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      {/* Page header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-headline font-bold text-on-surface tracking-tight">
            Automation & Optimization
          </h1>
          <p className="text-sm font-body text-on-surface-variant mt-1">
            Predictive cost reduction and performance tuning for North Virginia Region
            clusters.
          </p>
        </div>

        {/* Auto mode toggle */}
        <motion.button
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-label font-semibold transition-all ${
            autoMode
              ? "bg-tertiary/15 text-tertiary ghost-border"
              : "bg-surface-container text-on-surface-variant ghost-border"
          }`}
          onClick={() => setAutoMode(!autoMode)}
          whileTap={{ scale: 0.97 }}
        >
          <Power className="w-4 h-4" />
          AUTO MODE: {autoMode ? "ON" : "OFF"}
          <div
            className={`w-8 h-4 rounded-full p-0.5 transition-colors ${
              autoMode ? "bg-tertiary" : "bg-outline-variant"
            }`}
          >
            <motion.div
              className="w-3 h-3 rounded-full bg-surface"
              animate={{ x: autoMode ? 14 : 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
            />
          </div>
        </motion.button>
      </div>

      {/* Savings hero + Efficiency gauge */}
      <div className="grid grid-cols-[2fr_1fr] gap-6 mb-6">
        <SavingsHero />
        <EfficiencyGauge score={96.2} />
      </div>

      {/* Spend gap + Autonomous log */}
      <div className="grid grid-cols-[1fr_1fr] gap-6 mb-6">
        <SpendGapChart />
        <AutonomousLog />
      </div>

      {/* Cluster grid */}
      <ClusterGrid />
    </motion.div>
  );
}
