import React, { useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle, Sparkles } from "lucide-react";
import CostDriftChart from "../components/anomaly/CostDriftChart.jsx";
import DetectionFeed from "../components/anomaly/DetectionFeed.jsx";
import GlassCard from "../components/common/GlassCard.jsx";

export default function AnomalyDetection() {
  const [activeTab, setActiveTab] = useState("active");

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-headline font-bold text-on-surface tracking-tight">
          Anomaly Detection Panel
        </h1>
        <p className="text-sm font-body text-on-surface-variant mt-1 max-w-2xl">
          Real-time cost drift analysis using predictive modeling. High-confidence
          anomalies detected across your global AWS infrastructure.
        </p>
      </div>

      {/* Top section: Chart + Stats */}
      <div className="grid grid-cols-[2fr_1fr] gap-6 mb-6">
        <CostDriftChart />

        {/* Quick stats */}
        <div className="space-y-4">
          <motion.div
            className={`card-base p-5 cursor-pointer transition-all ${
              activeTab === "active" ? "ring-1 ring-error/30 shadow-glow-error" : ""
            }`}
            onClick={() => setActiveTab("active")}
            whileHover={{ scale: 1.01 }}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-error/10 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-error" />
              </div>
              <div>
                <span className="text-2xl font-headline font-bold text-on-surface">3</span>
                <p className="text-[11px] font-label text-on-surface-variant uppercase tracking-wider">
                  Active Detections
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            className={`card-base p-5 cursor-pointer transition-all ${
              activeTab === "resolved"
                ? "ring-1 ring-tertiary/30 shadow-glow-tertiary"
                : ""
            }`}
            onClick={() => setActiveTab("resolved")}
            whileHover={{ scale: 1.01 }}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-tertiary/10 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-tertiary" />
              </div>
              <div>
                <span className="text-2xl font-headline font-bold text-on-surface">
                  28
                </span>
                <p className="text-[11px] font-label text-on-surface-variant uppercase tracking-wider">
                  Auto-Resolved (7d)
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Section header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-headline font-bold text-on-surface">
          Critical Detection Feed
        </h2>
      </div>

      {/* Detection feed */}
      <DetectionFeed />

      {/* Optimize CTA */}
      <GlassCard className="mt-6 !p-5 shadow-glow-secondary" light>
        <div className="flex items-center gap-4">
          <motion.div
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{ background: "radial-gradient(circle, #ac8aff, #9bffce)" }}
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <Sparkles className="w-5 h-5 text-surface" />
          </motion.div>
          <div className="flex-1">
            <h4 className="text-sm font-headline font-bold text-on-surface">
              Optimize Your Fleet
            </h4>
            <p className="text-xs font-body text-on-surface-variant mt-0.5">
              Claude has analyzed 4,281 resources and found{" "}
              <span className="text-secondary font-semibold">4 additional</span> potential
              optimizations not yet classified as anomalies.
            </p>
          </div>
          <button className="btn-primary text-xs whitespace-nowrap">
            View Insights
          </button>
        </div>
      </GlassCard>
    </motion.div>
  );
}
