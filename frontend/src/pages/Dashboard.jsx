import React, { useCallback, useEffect, useMemo, useState, useRef } from "react";
import { motion } from "framer-motion";
import { DollarSign, Activity, Shield, Sparkles, Loader2 } from "lucide-react";
import MetricCard from "../components/common/MetricCard.jsx";
import ForecastChart from "../components/dashboard/ForecastChart.jsx";
import { CostBreakdown } from "../components/dashboard/CostBreakdown.jsx";
import RemediationTable from "../components/dashboard/RemediationTable.jsx";
import AnomalyFeed from "../components/dashboard/AnomalyFeed.jsx";
import { BackgroundRippleEffect } from "../components/ui/background-ripple-effect.jsx";
import { BudgetAlert } from "../components/BudgetAlert.jsx";
import { fetchAnomalies, fetchForecast, fetchMetrics, fetchRemediations } from "../api/client.js";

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

const HAS_TIMEZONE_SUFFIX = /(Z|[+-]\d{2}:\d{2})$/i;

const parseIso = (value) => {
  if (!value || typeof value !== "string") return null;
  let normalized = value.trim();
  if (!normalized) return null;

  if (!normalized.includes("T") && normalized.includes(" ")) {
    normalized = normalized.replace(" ", "T");
  }
  if (!HAS_TIMEZONE_SUFFIX.test(normalized)) {
    normalized = `${normalized}Z`;
  }

  const dt = new Date(normalized);
  return Number.isNaN(dt.valueOf()) ? null : dt;
};

export default function Dashboard() {
  const [metrics, setMetrics] = useState({ resources: [] });
  const [forecast, setForecast] = useState({ forecast: [], spike_warning: false, spike_at: null });
  const [anomaliesData, setAnomaliesData] = useState({ anomalies: [] });
  const [remediationsData, setRemediationsData] = useState({ remediations: [] });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const loadAllRef = useRef(null);

  const refreshRemediations = useCallback(async () => {
    try {
      const remediations = await fetchRemediations();
      setRemediationsData(remediations || { remediations: [] });
    } catch {
      // Keep last known entries when history fetch fails.
    }
  }, []);

  useEffect(() => {
    let alive = true;

    const loadAll = async () => {
      try {
        const [m, f, a, r] = await Promise.all([
          fetchMetrics(),
          fetchForecast(),
          fetchAnomalies(),
          fetchRemediations(),
        ]);
        if (!alive) return;
        setMetrics(m || { resources: [] });
        setForecast(f || { forecast: [], spike_warning: false, spike_at: null });
        setAnomaliesData(a || { anomalies: [] });
        setRemediationsData(r || { remediations: [] });
      } catch {
        // Keep UI up with safe defaults when backend is temporarily unavailable.
      }
    };

    loadAllRef.current = loadAll;
    loadAll();
    const interval = setInterval(loadAll, 10000);
    return () => {
      alive = false;
      clearInterval(interval);
    };
  }, [refreshRemediations]);

  const handleRunAnalysis = useCallback(async () => {
    if (isAnalyzing) return;
    setIsAnalyzing(true);
    try {
      if (loadAllRef.current) await loadAllRef.current();
    } finally {
      setTimeout(() => setIsAnalyzing(false), 1000);
    }
  }, [isAnalyzing]);

  const hourlyCost = useMemo(() => {
    if (!metrics?.resources || metrics.resources.length === 0) return "0.000";
    
    const calculated = metrics?.resources?.reduce((sum, r) => {
      const latest = r.metrics?.[r.metrics.length - 1];
      return sum + (parseFloat(latest?.cost_usd) || 0);
    }, 0) || 0;
    
    return calculated.toFixed(4);
  }, [metrics]);

  const currentSpend = useMemo(() => {
    return Number(hourlyCost) * 24 * 30;
  }, [hourlyCost]);

  const latestMetric = useMemo(() => {
    if (!metrics?.resources || metrics.resources.length === 0) return null;
    const resource = metrics.resources[0];
    const points = resource.metrics || [];
    return points.length > 0 ? points[points.length - 1] : null;
  }, [metrics]);

  const resourceCount = metrics?.resources?.length || 0;
  const anomalyCount = anomaliesData?.anomalies?.length || 0;
  const autoRemediationStats = useMemo(() => {
    const remediationsList = Array.isArray(remediationsData?.remediations)
      ? remediationsData.remediations
      : [];
    
    const count = remediationsList.length;
    // Calculate monthly savings based on remediations response
    const estimatedMonthlySavings = remediationsList.reduce(
      (sum, row) => {
        const beforeCost = Number(row?.before_cost || 0);
        const afterCost = Number(row?.after_cost || 0);
        const hourlySavings = Math.max(0, beforeCost - afterCost);
        return sum + (hourlySavings * 24 * 30);
      },
      0
    );

    return {
      count,
      estimatedMonthlySavings,
    };
  }, [remediationsData]);

  const futureSpikeAt = forecast?.spike_at 
    ? new Date(forecast.spike_at).toLocaleTimeString('en-US', {
        hour: '2-digit', 
        minute: '2-digit'
      })
    : null;

  const spikeTrendLabel = futureSpikeAt
    ? `Spike expected at ${futureSpikeAt}`
    : "Stable next 6h";
  const remediations = useMemo(() => {
    const rows = Array.isArray(remediationsData?.remediations)
      ? remediationsData.remediations
      : [];

    return rows.map((row) => {
      const beforeCost = Number(row?.before_cost || 0);
      const afterCost = Number(row?.after_cost || 0);
      const savingsValue = Math.max(0, beforeCost - afterCost);
      const timestamp = parseIso(row?.timestamp);
      const prettyTime = timestamp && !Number.isNaN(timestamp.valueOf())
        ? timestamp.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
        : "--:--";

      return {
        id: row?.id ?? `${row?.resource_id || "resource"}-${row?.timestamp || "now"}`,
        resource: row?.resource_id || "unknown",
        type: String(row?.action_taken || "").includes("concurrency") || !(row?.resource_id || "").startsWith("i-") ? "lambda" : "ec2",
        time: prettyTime,
        action: String(row?.action_taken || "unknown_action").replace(/_/g, " "),
        savings: `$${(beforeCost * 24 * 30).toFixed(2)}/mo`,
        beforeCost: `$${(beforeCost).toFixed(4)}/hr`,
        afterCost: `$0.00/hr`,
        status: row?.status === "success" ? "success" : row?.status === "failed" ? "rollback" : "remediation",
      };
    });
  }, [remediationsData]);

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="relative">
      <BackgroundRippleEffect />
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
              <span className="text-primary font-medium">
                {(metrics?.resources?.length || 0)} resource{(metrics?.resources?.length !== 1) ? "s" : ""}
              </span>{" "}
              in your AWS environment.
            </p>
          </div>

          {/* Quick action */}
          <motion.button
            className="btn-primary text-xs flex items-center gap-2"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleRunAnalysis}
            disabled={isAnalyzing}
          >
            {isAnalyzing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            {isAnalyzing ? "Analyzing..." : "Run Analysis"}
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

      {/* Budget Banner */}
      <motion.div variants={staggerItem}>
        <BudgetAlert currentMonthlySpend={currentSpend} />
      </motion.div>

      {/* Metric cards row */}
      <motion.div className="grid grid-cols-3 gap-5 mb-8" variants={staggerItem}>
        <MetricCard
          label="Current Hourly Cost"
          prefix="$"
          value={hourlyCost}
          suffix="/hr"
          trend={futureSpikeAt ? 1 : -1}
          trendLabel={spikeTrendLabel}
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
          value={String(autoRemediationStats.count)}
          suffix="today"
          trend={-1}
          trendLabel={
            autoRemediationStats.count > 0
              ? `$${autoRemediationStats.estimatedMonthlySavings.toFixed(2)} est. monthly savings`
              : "No automated actions"
          }
          glowColor="tertiary"
          icon={Shield}
        />
      </motion.div>

      {/* Forecast chart */}
      <motion.div className="mb-8" variants={staggerItem}>
        <ForecastChart 
          forecastData={forecast?.forecast || []} 
          actualData={metrics.resources?.flatMap(r => r.metrics || []) || []}
          spikeWarning={forecast?.spike_warning}
          spikeAt={forecast?.spike_at}
        />
      </motion.div>

      <motion.div className="mb-8" variants={staggerItem}>
        <CostBreakdown metrics={metrics} />
      </motion.div>

      {/* Bottom section: Remediations + Anomalies */}
      <motion.div
        className="grid grid-cols-[2fr_1fr] gap-6"
        variants={staggerItem}
      >
        <RemediationTable remediations={remediations} />
        <AnomalyFeed
          anomalies={anomaliesData.anomalies || []}
          onRemediated={refreshRemediations}
        />
      </motion.div>
    </motion.div>
  );
}
