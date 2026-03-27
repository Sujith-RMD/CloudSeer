import React from "react";
import { motion } from "framer-motion";
import { DollarSign, Activity, Shield } from "lucide-react";
import MetricCard from "../components/common/MetricCard.jsx";
import ForecastChart from "../components/dashboard/ForecastChart.jsx";
import RemediationTable from "../components/dashboard/RemediationTable.jsx";
import AnomalyFeed from "../components/dashboard/AnomalyFeed.jsx";

export default function Dashboard() {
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
          value="0.032"
          suffix="/hr"
          trend="+12%"
          trendDirection="up"
          trendLabel="vs yesterday"
          glowColor="primary"
          icon={DollarSign}
        />
        <MetricCard
          label="Active Anomalies"
          value="3"
          trend="2 critical"
          trendDirection="down"
          trendLabel="need attention"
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
        <ForecastChart />
      </div>

      {/* Bottom section: Remediations + Anomalies */}
      <div className="grid grid-cols-[2fr_1fr] gap-6">
        <RemediationTable />
        <AnomalyFeed />
      </div>
    </motion.div>
  );
}
