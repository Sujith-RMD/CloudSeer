import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { DollarSign, Activity, Shield } from "lucide-react";
import MetricCard from "../components/common/MetricCard.jsx";
import ForecastChart from "../components/dashboard/ForecastChart.jsx";
import RemediationTable from "../components/dashboard/RemediationTable.jsx";
import AnomalyFeed from "../components/dashboard/AnomalyFeed.jsx";
import { fetchAnomalies, fetchForecast, fetchMetrics } from "../api/client.js";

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
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-headline font-bold text-on-surface tracking-tight">
          Dashboard
        </h1>
        <p className="text-sm font-body text-on-surface-variant mt-1">
          Real-time cloud cost intelligence across your AWS infrastructure.
        </p>
      </div>

      {/* Metric cards row */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <MetricCard
          label="Current Hourly Cost"
          prefix="$"
          value={hourlyCost}
          suffix="/hr"
          trend={forecast.spike_warning ? "Spike expected" : "Stable"}
          trendDirection={forecast.spike_warning ? "up" : "neutral"}
          trendLabel={forecast.spike_at ? `at ${forecast.spike_at}` : "next 6h"}
          glowColor="primary"
          icon={DollarSign}
        />
        <MetricCard
          label="Active Anomalies"
          value={String(anomalyCount)}
          trend={anomalyCount > 0 ? "needs attention" : "all clear"}
          trendDirection={anomalyCount > 0 ? "down" : "up"}
          trendLabel="live detection"
          glowColor="error"
          icon={Activity}
        />
        <MetricCard
          label="Auto-Remediations"
          value="12"
          suffix="today"
          trend="$64.20 saved"
          trendDirection="up"
          trendLabel="this session"
          glowColor="tertiary"
          icon={Shield}
        />
      </div>

      {/* Forecast chart */}
      <div className="mb-6">
        <ForecastChart forecastData={forecast.forecast || []} />
      </div>

      {/* Bottom section: Remediations + Anomalies */}
      <div className="grid grid-cols-[2fr_1fr] gap-6">
        <RemediationTable />
        <AnomalyFeed anomalies={anomalies.anomalies || []} />
      </div>
    </motion.div>
  );
}
