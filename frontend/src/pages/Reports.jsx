import React, { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import { FileText, Clock, TrendingDown, DollarSign, BarChart3, Calendar, Download, Zap, Server } from "lucide-react";
import { SlidingDiagonals } from "../components/ui/sliding-diagonals.jsx";
import { fetchMetrics, fetchAnomalies, fetchRemediations } from "../api/client.js";

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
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

export default function Reports() {
  const [metrics, setMetrics] = useState({ resources: [] });
  const [anomalies, setAnomalies] = useState([]);
  const [remediations, setRemediations] = useState([]);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const [m, a, r] = await Promise.all([
          fetchMetrics(),
          fetchAnomalies(),
          fetchRemediations(),
        ]);
        if (!alive) return;
        setMetrics(m || { resources: [] });
        setAnomalies(a?.anomalies || []);
        setRemediations(r?.remediations || []);
      } catch {}
    };
    load();
    return () => { alive = false; };
  }, []);

  const totalCost = useMemo(() => {
    return (metrics.resources || []).reduce((sum, r) => {
      return sum + (r.metrics || []).reduce((s, m) => s + Number(m.cost_usd || 0), 0);
    }, 0);
  }, [metrics]);

  const totalSavings = useMemo(() => {
    return remediations.reduce((sum, r) => {
      const before = Number(r.before_cost || 0);
      const after = Number(r.after_cost || 0);
      return sum + Math.max(0, before - after);
    }, 0);
  }, [remediations]);

  const now = new Date();
  const dateStr = now.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  const reports = useMemo(() => {
    const ec2Count = metrics.resources?.filter(r => r.type === "ec2").length || 0;
    const lambdaCount = metrics.resources?.filter(r => r.type === "lambda").length || 0;
    const successRemedCount = remediations.filter(r => r.status === "success").length;

    return [
      {
        title: "Resource Inventory Summary",
        description: `Monitoring ${ec2Count} EC2 instance${ec2Count !== 1 ? "s" : ""} and ${lambdaCount} Lambda function${lambdaCount !== 1 ? "s" : ""}. Total accumulated cost: $${totalCost.toFixed(4)}.`,
        date: dateStr,
        status: "Live",
        statusColor: "#9bffce",
        icon: Server,
        iconColor: "#9bffce",
        iconBg: "rgba(155, 255, 206, 0.06)",
      },
      {
        title: "Anomaly Detection Summary",
        description: `${anomalies.length} active anomal${anomalies.length !== 1 ? "ies" : "y"} detected. ${successRemedCount} remediation${successRemedCount !== 1 ? "s" : ""} successfully executed.`,
        date: dateStr,
        status: anomalies.length > 0 ? "Action Needed" : "All Clear",
        statusColor: anomalies.length > 0 ? "#ff716c" : "#9bffce",
        icon: BarChart3,
        iconColor: "#85adff",
        iconBg: "rgba(133, 173, 255, 0.06)",
      },
      {
        title: "Cost Savings Report",
        description: `Total hourly savings from remediations: $${totalSavings.toFixed(4)}/hr. ${successRemedCount} automated actions taken.`,
        date: dateStr,
        status: "Ready",
        statusColor: "#9bffce",
        icon: TrendingDown,
        iconColor: "#ac8aff",
        iconBg: "rgba(172, 138, 255, 0.06)",
      },
      {
        title: "Lambda Performance Report",
        description: lambdaCount > 0
          ? `Monitoring ${lambdaCount} Lambda function${lambdaCount !== 1 ? "s" : ""} for invocations, duration, and error rate anomalies.`
          : "No Lambda functions currently monitored.",
        date: dateStr,
        status: lambdaCount > 0 ? "Live" : "Inactive",
        statusColor: lambdaCount > 0 ? "#f59e0b" : "#85adff",
        icon: Zap,
        iconColor: "#f59e0b",
        iconBg: "rgba(245, 158, 11, 0.06)",
      },
    ];
  }, [metrics, anomalies, remediations, totalCost, totalSavings, dateStr]);

  const handleExport = () => {
    const reportText = reports.map(r => `${r.title}\n${r.description}\nDate: ${r.date}\nStatus: ${r.status}\n`).join("\n---\n\n");
    const blob = new Blob([`CloudSeer Report — ${dateStr}\n${"=".repeat(40)}\n\n${reportText}`], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cloudseer-report-${now.toISOString().split("T")[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="relative">
      <SlidingDiagonals />
      {/* Header */}
      <motion.div className="mb-10 relative" variants={staggerItem}>
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-headline font-extrabold text-on-surface tracking-tight">
                Reports & Insights
              </h1>
              <div className="p-1.5 rounded-lg" style={{ background: "rgba(133, 173, 255, 0.08)" }}>
                <FileText className="w-4 h-4 text-primary" />
              </div>
            </div>
            <p className="text-sm font-body text-on-surface-variant/70 max-w-lg">
              Live cost intelligence reports generated from your CloudSeer monitoring data.
            </p>
          </div>
          <motion.button
            className="btn-primary text-xs flex items-center gap-2"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleExport}
          >
            <Download className="w-3.5 h-3.5" />
            Export All
          </motion.button>
        </div>

        <div className="mt-6 h-px w-full relative overflow-hidden">
          <div className="absolute inset-0 bg-outline-variant/10" />
          <motion.div
            className="absolute top-0 left-0 h-full w-1/3"
            style={{
              background: "linear-gradient(90deg, transparent, rgba(133, 173, 255, 0.3), transparent)",
            }}
            animate={{ x: ["-100%", "400%"] }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear", repeatDelay: 2 }}
          />
        </div>
      </motion.div>

      {/* Summary cards */}
      <motion.div className="grid grid-cols-3 gap-5 mb-8" variants={staggerItem}>
        <div className="card-base p-5">
          <span className="text-[10px] font-label text-on-surface-variant/40 uppercase tracking-[0.15em] block mb-2">
            Resources Monitored
          </span>
          <span className="text-3xl font-headline font-extrabold text-on-surface">{metrics.resources?.length || 0}</span>
        </div>
        <div className="card-base p-5">
          <span className="text-[10px] font-label text-on-surface-variant/40 uppercase tracking-[0.15em] block mb-2">
            Total Hourly Savings
          </span>
          <span className="text-3xl font-headline font-extrabold text-tertiary text-glow-tertiary">${totalSavings.toFixed(4)}</span>
        </div>
        <div className="card-base p-5">
          <span className="text-[10px] font-label text-on-surface-variant/40 uppercase tracking-[0.15em] block mb-2">
            Active Anomalies
          </span>
          <span className={`text-3xl font-headline font-extrabold ${anomalies.length > 0 ? "text-error" : "text-tertiary"}`}>{anomalies.length}</span>
        </div>
      </motion.div>

      {/* Reports list */}
      <motion.div className="space-y-3" variants={staggerItem}>
        {reports.map((report, i) => {
          const Icon = report.icon;
          return (
            <motion.div
              key={i}
              className="card-base p-5 flex items-center gap-5 cursor-pointer group"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.08, duration: 0.4 }}
              whileHover={{ x: 4, y: -2 }}
            >
              <motion.div
                className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{
                  background: report.iconBg,
                  border: `1px solid ${report.iconColor}15`,
                }}
                whileHover={{ scale: 1.1 }}
              >
                <Icon className="w-5 h-5" style={{ color: report.iconColor }} />
              </motion.div>

              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-headline font-bold text-on-surface group-hover:text-primary transition-colors">
                  {report.title}
                </h4>
                <p className="text-[11px] font-body text-on-surface-variant/50 mt-0.5 truncate">
                  {report.description}
                </p>
              </div>

              <div className="flex items-center gap-4 flex-shrink-0">
                <div className="flex items-center gap-1.5 text-[10px] text-on-surface-variant/40">
                  <Clock className="w-3 h-3" />
                  {report.date}
                </div>
                <span
                  className="px-2.5 py-1 rounded-full text-[9px] font-label font-bold uppercase tracking-wider"
                  style={{
                    background: `${report.statusColor}10`,
                    color: report.statusColor,
                    border: `1px solid ${report.statusColor}15`,
                  }}
                >
                  {report.status}
                </span>
                <motion.button
                  className="btn-ghost text-[10px] py-1.5 px-3 opacity-0 group-hover:opacity-100 transition-opacity"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleExport();
                  }}
                >
                  <Download className="w-3 h-3" />
                </motion.button>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </motion.div>
  );
}
