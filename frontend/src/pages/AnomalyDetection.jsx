import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, CheckCircle, Sparkles, Shield, TrendingDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import CostDriftChart from "../components/anomaly/CostDriftChart.jsx";
import DetectionFeed from "../components/anomaly/DetectionFeed.jsx";
import GlassCard from "../components/common/GlassCard.jsx";
import { SlidingDiagonals } from "../components/ui/sliding-diagonals.jsx";
import { fetchAnomalies, fetchRemediations } from "../api/client.js";
import { ModelExplainer } from "../components/ModelExplainer.jsx";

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

export default function AnomalyDetection() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("active");
  const [anomalyCount, setAnomalyCount] = useState(0);
  const [resolvedCount, setResolvedCount] = useState(0);
  const [resourceCount, setResourceCount] = useState(0);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const [anomalyData, remediationData] = await Promise.all([
          fetchAnomalies(),
          fetchRemediations(),
        ]);
        if (!alive) return;
        if (anomalyData?.anomalies) {
          setAnomalyCount(anomalyData.anomalies.length);
          const uniqueResources = new Set(anomalyData.anomalies.map(a => a.resource_id));
          setResourceCount(uniqueResources.size);
        }
        if (remediationData?.remediations) {
          const successCount = remediationData.remediations.filter(
            r => r.status === "success"
          ).length;
          setResolvedCount(successCount);
        }
      } catch {}
    };
    load();
    const interval = setInterval(load, 10000);
    return () => {
      alive = false;
      clearInterval(interval);
    };
  }, []);

  const trendLabel = useMemo(() => {
    if (resolvedCount === 0 && anomalyCount === 0) return "No data";
    if (anomalyCount === 0) return "All clear";
    const total = anomalyCount + resolvedCount;
    if (total === 0) return "No data";
    const resolveRate = Math.round((resolvedCount / total) * 100);
    return `${resolveRate}% resolve rate`;
  }, [anomalyCount, resolvedCount]);

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="relative">
      <SlidingDiagonals />
      {/* Page header */}
      <motion.div className="mb-10 relative" variants={staggerItem}>
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-3xl font-headline font-extrabold text-on-surface tracking-tight">
            Anomaly Detection Panel
          </h1>
          <motion.div
            className="p-1.5 rounded-lg"
            style={{ background: "rgba(255, 113, 108, 0.08)" }}
            animate={{
              boxShadow: [
                "0 0 0px rgba(255, 113, 108, 0)",
                "0 0 15px rgba(255, 113, 108, 0.15)",
                "0 0 0px rgba(255, 113, 108, 0)",
              ],
            }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Shield className="w-4 h-4 text-error" />
          </motion.div>
        </div>
        <p className="text-sm font-body text-on-surface-variant/70 max-w-2xl">
          Real-time cost drift analysis using predictive modeling. High-confidence
          anomalies detected across your AWS infrastructure.
        </p>
        
        {/* Decorative line */}
        <div className="mt-6 h-px w-full relative overflow-hidden">
          <div className="absolute inset-0 bg-outline-variant/10" />
          <motion.div
            className="absolute top-0 left-0 h-full w-1/3"
            style={{
              background: "linear-gradient(90deg, transparent, rgba(255, 113, 108, 0.3), transparent)",
            }}
            animate={{ x: ["-100%", "400%"] }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear", repeatDelay: 2 }}
          />
        </div>
      </motion.div>

      {/* Top section: Chart + Stats */}
      <motion.div className="grid grid-cols-[2fr_1fr] gap-6 mb-8" variants={staggerItem}>
        <CostDriftChart />

        {/* Quick stats */}
        <div className="space-y-4">
          <motion.div
            className={`card-base p-5 cursor-pointer transition-all relative overflow-hidden ${
              activeTab === "active"
                ? "ring-1 ring-error/20"
                : ""
            }`}
            style={
              activeTab === "active"
                ? {
                    boxShadow: "0 0 30px rgba(255, 113, 108, 0.08)",
                    background: "linear-gradient(135deg, #131315, rgba(255, 113, 108, 0.03))",
                  }
                : {}
            }
            onClick={() => setActiveTab("active")}
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="flex items-center gap-3">
              <motion.div
                className="w-11 h-11 rounded-xl bg-error/10 flex items-center justify-center"
                animate={
                  activeTab === "active"
                    ? {
                        boxShadow: [
                          "0 0 0px rgba(255, 113, 108, 0)",
                          "0 0 15px rgba(255, 113, 108, 0.2)",
                          "0 0 0px rgba(255, 113, 108, 0)",
                        ],
                      }
                    : {}
                }
                transition={{ duration: 2, repeat: Infinity }}
              >
                <AlertTriangle className="w-5 h-5 text-error" />
              </motion.div>
              <div>
                <span className="text-3xl font-headline font-extrabold text-on-surface text-glow-error">
                  {anomalyCount}
                </span>
                <p className="text-[10px] font-label text-on-surface-variant/50 uppercase tracking-[0.15em]">
                  Active Detections
                </p>
              </div>
            </div>
            {activeTab === "active" && (
              <motion.div
                className="absolute bottom-0 left-0 right-0 h-[2px]"
                style={{ background: "linear-gradient(90deg, transparent, #ff716c, transparent)" }}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.3 }}
              />
            )}
          </motion.div>

          <motion.div
            className={`card-base p-5 cursor-pointer transition-all relative overflow-hidden ${
              activeTab === "resolved"
                ? "ring-1 ring-tertiary/20"
                : ""
            }`}
            style={
              activeTab === "resolved"
                ? {
                    boxShadow: "0 0 30px rgba(155, 255, 206, 0.06)",
                    background: "linear-gradient(135deg, #131315, rgba(155, 255, 206, 0.02))",
                  }
                : {}
            }
            onClick={() => setActiveTab("resolved")}
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-tertiary/10 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-tertiary" />
              </div>
              <div>
                <span className="text-3xl font-headline font-extrabold text-on-surface">
                  {resolvedCount}
                </span>
                <p className="text-[10px] font-label text-on-surface-variant/50 uppercase tracking-[0.15em]">
                  Remediations Applied
                </p>
              </div>
            </div>
            {activeTab === "resolved" && (
              <motion.div
                className="absolute bottom-0 left-0 right-0 h-[2px]"
                style={{ background: "linear-gradient(90deg, transparent, #9bffce, transparent)" }}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.3 }}
              />
            )}
          </motion.div>

          {/* Quick stats summary */}
          <div className="p-4 rounded-xl" style={{ background: "rgba(25, 25, 28, 0.5)" }}>
            <div className="flex items-center gap-2 mb-3">
              <TrendingDown className="w-3.5 h-3.5 text-tertiary" />
              <span className="text-[10px] font-label text-on-surface-variant/50 uppercase tracking-wider">
                Status
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-headline font-bold text-tertiary">{trendLabel}</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Section header */}
      <motion.div className="flex items-center justify-between mb-5" variants={staggerItem}>
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-headline font-bold text-on-surface">
            Critical Detection Feed
          </h2>
          <div className="h-4 w-px bg-outline-variant/15" />
          <span className="text-[10px] font-label text-on-surface-variant/40 uppercase tracking-wider">
            Live
          </span>
        </div>
      </motion.div>

      {/* Detection feed */}
      <motion.div variants={staggerItem}>
        <DetectionFeed />
      </motion.div>

      {/* Optimize CTA */}
      <motion.div variants={staggerItem}>
        <GlassCard className="mt-8 !p-6" light>
          <div
            className="flex items-center gap-5"
            style={{
              borderLeft: "2px solid rgba(172, 138, 255, 0.3)",
              paddingLeft: "1rem",
            }}
          >
            <motion.div
              className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{
                background: "radial-gradient(circle, #ac8aff, #9bffce)",
                boxShadow: "0 0 30px rgba(172, 138, 255, 0.2)",
              }}
              animate={{ scale: [1, 1.06, 1], rotate: [0, 5, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <Sparkles className="w-5 h-5 text-surface" />
            </motion.div>
            <div className="flex-1">
              <h4 className="text-sm font-headline font-bold text-on-surface mb-1">
                Investigate Resources
              </h4>
              <p className="text-xs font-body text-on-surface-variant/60">
                {anomalyCount > 0
                  ? `${anomalyCount} active anomalies detected across ${resourceCount} resource${resourceCount !== 1 ? "s" : ""}. Click to investigate.`
                  : "All resources operating within normal parameters."}
              </p>
            </div>
            <motion.button
              className="btn-primary text-xs whitespace-nowrap"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => navigate("/")}
            >
              View Dashboard
            </motion.button>
          </div>
        </GlassCard>
      </motion.div>

      {/* Model Explainer Panel */}
      <motion.div variants={staggerItem}>
        <ModelExplainer />
      </motion.div>
    </motion.div>
  );
}
