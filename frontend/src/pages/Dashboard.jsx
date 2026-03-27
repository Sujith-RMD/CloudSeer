import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { DollarSign, Activity, Shield, Sparkles } from "lucide-react";
import MetricCard from "../components/common/MetricCard.jsx";
import ForecastChart from "../components/dashboard/ForecastChart.jsx";
import RemediationTable from "../components/dashboard/RemediationTable.jsx";
import AnomalyFeed from "../components/dashboard/AnomalyFeed.jsx";
import { fetchAnomalies, fetchForecast, fetchMetrics } from "../api/client.js";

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

export default function Dashboard() {
  const [metrics, setMetrics] = useState({ resources: [] });
  const [forecast, setForecast] = useState({ forecast: [], spike_warning: false, spike_at: null });
  const [anomalies, setAnomalies] = useState({ anomalies: [] });

  useEffect(() => {
    let alive = true;

    const loadAll = async () => {
      try {
        const [m, f, a] = await Promise.all([
          fetchMetrics(),
          fetchForecast(),
          fetchAnomalies(),
        ]);
        if (!alive) return;
        setMetrics(m || { resources: [] });
        setForecast(f || { forecast: [], spike_warning: false, spike_at: null });
        setAnomalies(a || { anomalies: [] });
      } catch {
        // Keep UI up with safe defaults when backend is temporarily unavailable.
      }
    };

    loadAll();
    const interval = setInterval(loadAll, 10000);
    return () => {
      alive = false;
      clearInterval(interval);
    };
  }, []);

  const latestMetric = useMemo(() => {
    const resource = metrics.resources?.[0];
    const points = resource?.metrics || [];
    return points.length ? points[points.length - 1] : null;
  }, [metrics]);

  const hourlyCost = (latestMetric?.cost_usd ?? 0).toFixed(4);
  const anomalyCount = anomalies.anomalies?.length || 0;

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show">
      {/* Page header with gradient accent */}
      <motion.div className="mb-10 relative" variants={staggerItem}>
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-headline font-extrabold text-on-surface tracking-tight">
                Dashboard
              </h1>
              <motion.div
                className="px-2.5 py-1 rounded-full text-[9px] font-label font-bold uppercase tracking-wider bg-primary/8 text-primary"
                animate={{ opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                Live
              </motion.div>
            </div>
            <p className="text-sm font-body text-on-surface-variant/70 max-w-lg">
              Real-time cloud cost intelligence across your AWS infrastructure.
              Monitoring{" "}
              <span className="text-primary font-medium">48 resources</span>{" "}
              across{" "}
              <span className="text-secondary font-medium">3 regions</span>.
            </p>
          </div>

          {/* Quick action */}
          <motion.button
            className="btn-primary text-xs flex items-center gap-2"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Run Analysis
          </motion.button>
        </div>

        {/* Decorative line under header */}
        <div className="mt-6 h-px w-full relative overflow-hidden">
          <div className="absolute inset-0 bg-outline-variant/10" />
          <motion.div
            className="absolute top-0 left-0 h-full w-1/3"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(133, 173, 255, 0.3), transparent)",
            }}
            animate={{ x: ["-100%", "400%"] }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "linear",
              repeatDelay: 2,
            }}
          />
        </div>
      </motion.div>

      {/* Metric cards row */}
      <motion.div className="grid grid-cols-3 gap-5 mb-8" variants={staggerItem}>
        <MetricCard
          label="Current Hourly Cost"
          prefix="$"
          value={hourlyCost}
          suffix="/hr"
          trend={forecast.spike_warning ? 1 : -1}
          trendLabel={forecast.spike_warning ? `Spike expected at ${forecast.spike_at}` : "Stable next 6h"}
          glowColor="primary"
          icon={DollarSign}
        />
        <MetricCard
          label="Active Anomalies"
          value={String(anomalyCount)}
          trend={anomalyCount > 0 ? 1 : -1}
          trendLabel={anomalyCount > 0 ? `${anomalyCount} active detections` : "All clear"}
          glowColor="error"
          icon={Activity}
        />
        <MetricCard
          label="Auto-Remediations"
          value="12"
          suffix="today"
          trend={-1}
          trendLabel="$64.20 saved this session"
          glowColor="tertiary"
          icon={Shield}
        />
      </motion.div>

      {/* Forecast chart */}
      <motion.div className="mb-8" variants={staggerItem}>
        <ForecastChart 
          forecastData={forecast.forecast || []} 
          actualData={metrics.resources?.flatMap(r => r.metrics) || []} 
        />
      </motion.div>

      {/* Bottom section: Remediations + Anomalies */}
      <motion.div
        className="grid grid-cols-[2fr_1fr] gap-6"
        variants={staggerItem}
      >
        <RemediationTable />
        <AnomalyFeed anomalies={anomalies.anomalies || []} />
      </motion.div>
    </motion.div>
  );
}
