import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Power, Cpu, StopCircle, SlidersHorizontal, AlertTriangle, CheckCircle } from "lucide-react";
import EfficiencyGauge from "../components/automation/EfficiencyGauge.jsx";
import SpendGapChart from "../components/automation/SpendGapChart.jsx";
import { SlidingDiagonals } from "../components/ui/sliding-diagonals.jsx";
import { fetchRemediations, fetchMetrics, fetchAnomalies } from "../api/client.js";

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

const ACTION_ICONS = {
  stop_instance: StopCircle,
  limit_concurrency: SlidersHorizontal,
  alert_only: AlertTriangle,
};

const ACTION_COLORS = {
  stop_instance: "#9bffce",
  limit_concurrency: "#ac8aff",
  alert_only: "#85adff",
};

export default function Automation() {
  const [autoMode, setAutoMode] = useState(true);
  const [remediations, setRemediations] = useState([]);
  const [totalSavings, setTotalSavings] = useState(0);
  const [anomalyCount, setAnomalyCount] = useState(0);
  const [resourceCount, setResourceCount] = useState(0);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const [remData, metricsData, anomalyData] = await Promise.all([
          fetchRemediations(),
          fetchMetrics(),
          fetchAnomalies(),
        ]);
        if (!alive) return;

        const rows = remData?.remediations || [];
        setRemediations(rows);

        // Calculate total savings
        const savings = rows.reduce((sum, r) => {
          const before = Number(r.before_cost || 0);
          const after = Number(r.after_cost || 0);
          return sum + Math.max(0, before - after);
        }, 0);
        setTotalSavings(savings);

        setResourceCount(metricsData?.resources?.length || 0);
        setAnomalyCount(anomalyData?.anomalies?.length || 0);
      } catch {}
    };
    load();
    const interval = setInterval(load, 10000);
    return () => {
      alive = false;
      clearInterval(interval);
    };
  }, []);

  const efficiencyScore = useMemo(() => {
    if (resourceCount === 0) return 100;
    if (anomalyCount === 0) return 100;
    // Score drops based on anomaly ratio
    return Math.max(0, Math.round((1 - anomalyCount / Math.max(resourceCount, 1)) * 100));
  }, [anomalyCount, resourceCount]);

  const successCount = useMemo(
    () => remediations.filter(r => r.status === "success").length,
    [remediations]
  );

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
            Automated cost reduction and remediation tracking for your AWS resources.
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

        {/* Auto mode toggle */}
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

      {/* Summary cards */}
      <motion.div className="grid grid-cols-3 gap-5 mb-8" variants={staggerItem}>
        <div className="card-base p-6 relative overflow-hidden">
          <span className="text-[10px] font-label text-on-surface-variant/40 uppercase tracking-[0.15em] block mb-2">
            Total Savings
          </span>
          <span className="text-3xl font-headline font-extrabold text-tertiary text-glow-tertiary">
            ${totalSavings.toFixed(2)}
          </span>
          <span className="text-xs text-on-surface-variant/50 block mt-1">/hr from remediations</span>
        </div>
        <div className="card-base p-6">
          <span className="text-[10px] font-label text-on-surface-variant/40 uppercase tracking-[0.15em] block mb-2">
            Successful Remediations
          </span>
          <span className="text-3xl font-headline font-extrabold text-on-surface">
            {successCount}
          </span>
          <span className="text-xs text-on-surface-variant/50 block mt-1">actions executed</span>
        </div>
        <div className="card-base p-6">
          <span className="text-[10px] font-label text-on-surface-variant/40 uppercase tracking-[0.15em] block mb-2">
            Active Anomalies
          </span>
          <span className={`text-3xl font-headline font-extrabold ${anomalyCount > 0 ? "text-error" : "text-tertiary"}`}>
            {anomalyCount}
          </span>
          <span className="text-xs text-on-surface-variant/50 block mt-1">requiring attention</span>
        </div>
      </motion.div>

      {/* Efficiency + Gap Chart */}
      <motion.div
        className="grid grid-cols-[1fr_1fr] gap-6 mb-8"
        variants={staggerItem}
      >
        <EfficiencyGauge score={efficiencyScore} />
        <SpendGapChart />
      </motion.div>

      {/* Remediation History */}
      <motion.div variants={staggerItem}>
        <div className="card-base p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-headline font-bold text-on-surface">
              Remediation History
            </h3>
            <span className="text-[10px] font-label text-on-surface-variant/40 uppercase tracking-wider">
              {remediations.length} total
            </span>
          </div>

          {remediations.length === 0 ? (
            <p className="text-sm text-on-surface-variant/50 text-center py-8">
              No remediations have been executed yet.
            </p>
          ) : (
            <div className="relative space-y-0">
              {/* Vertical timeline line */}
              <div
                className="absolute left-[18px] top-5 bottom-5 w-px"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(133, 173, 255, 0.15), rgba(172, 138, 255, 0.1), rgba(155, 255, 206, 0.08), transparent)",
                }}
              />

              {remediations.map((rem, i) => {
                const actionKey = rem.action_taken || "alert_only";
                const Icon = ACTION_ICONS[actionKey] || CheckCircle;
                const color = ACTION_COLORS[actionKey] || "#85adff";
                const before = Number(rem.before_cost || 0);
                const after = Number(rem.after_cost || 0);
                const saved = Math.max(0, before - after);

                const ts = rem.timestamp ? new Date(rem.timestamp) : null;
                const timeStr = ts && !isNaN(ts.valueOf())
                  ? ts.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
                  : "--:--";

                return (
                  <motion.div
                    key={rem.id || i}
                    className="relative flex items-start gap-4 py-3.5 group cursor-default"
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + i * 0.08, duration: 0.4 }}
                    whileHover={{ x: 3 }}
                  >
                    <motion.div
                      className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center z-10 transition-all"
                      style={{
                        background: `${color}10`,
                        border: `1px solid ${color}15`,
                      }}
                      whileHover={{
                        boxShadow: `0 0 15px ${color}25`,
                      }}
                    >
                      <Icon className="w-4 h-4" style={{ color }} />
                    </motion.div>

                    <div className="flex-1 pt-1">
                      <p className="text-sm font-body text-on-surface font-medium">
                        {actionKey.replace(/_/g, " ")} — {rem.resource_id}
                      </p>
                      <div className="flex items-center gap-2.5 mt-0.5">
                        <span className="text-xs font-label font-semibold" style={{ color }}>
                          {saved > 0 ? `+$${saved.toFixed(4)}/hr saved` : "Executed"}
                        </span>
                        <span className="text-[9px] font-label text-on-surface-variant/30">
                          · {timeStr}
                        </span>
                        <span
                          className={`text-[9px] font-label font-bold px-1.5 py-0.5 rounded-full ${
                            rem.status === "success"
                              ? "bg-tertiary/10 text-tertiary"
                              : "bg-error/10 text-error"
                          }`}
                        >
                          {rem.status}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
