import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Server, Cpu, DollarSign, Zap, Clock, AlertTriangle } from "lucide-react";
import CostUtilChart from "../components/resource/CostUtilChart.jsx";
import AnomalyLog from "../components/resource/AnomalyLog.jsx";
import RemediationEvents from "../components/resource/RemediationEvents.jsx";
import usePolling from "../hooks/usePolling.js";
import { api } from "../api/client.js";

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

const RESOURCE_ICONS = {
  ec2: Server,
  lambda: Zap,
};

const RESOURCE_LABELS = {
  ec2: "Live EC2 data from CloudWatch metrics and cost estimator.",
  lambda: "Live Lambda metrics from CloudWatch — invocations, duration & errors.",
};

const RESOURCE_COLORS = {
  ec2: "133, 173, 255",
  lambda: "245, 158, 11",
};

export default function ResourceDetail() {
  const { id: routeResourceId } = useParams();
  const { data } = usePolling(api.getMetrics, 10000, { resources: [] });
  const { data: anomalyData } = usePolling(api.getAnomalies, 10000, { anomalies: [] });
  const targetResourceId = useMemo(() => {
    if (routeResourceId) {
      return routeResourceId;
    }
    return data?.resources?.[0]?.id || "i-0da3659219976da09";
  }, [routeResourceId, data]);

  const resource = useMemo(() => {
    if (!data?.resources?.length) {
      return null;
    }
    return data.resources.find((entry) => entry.id === targetResourceId) || null;
  }, [data, targetResourceId]);

  const resourceType = resource?.type || "ec2";
  const isLambda = resourceType === "lambda";
  const accentRgb = RESOURCE_COLORS[resourceType] || RESOURCE_COLORS.ec2;
  const ResourceIcon = RESOURCE_ICONS[resourceType] || Server;

  const latestMetric = useMemo(() => {
    const points = resource?.metrics || [];
    return points.length ? points[points.length - 1] : null;
  }, [resource]);

  const costChartData = useMemo(() => {
    const points = resource?.metrics || [];
    return points.map((point) => ({
      hour: new Date(point.timestamp).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      cost: Number(point.cost_usd) || 0,
      isAnomaly: false,
    }));
  }, [resource]);

  const currentCpu = latestMetric?.cpu;
  const currentCost = latestMetric?.cost_usd;
  const currentInvocations = latestMetric?.invocations;
  const currentDuration = latestMetric?.duration_ms;
  const currentErrors = latestMetric?.errors;

  const mtdSpend = useMemo(
    () => (resource?.metrics || []).reduce((sum, point) => sum + (Number(point.cost_usd) || 0), 0),
    [resource],
  );

  const displayedResourceId = resource?.id || targetResourceId;

  const anomalyEvents = useMemo(() => {
    const anomalies = anomalyData?.anomalies || [];
    return anomalies
      .filter((event) => event.resource_id === targetResourceId)
      .map((event) => ({
        title: event.type?.replaceAll("_", " ") || "Detected anomaly",
        detail: event.claude_summary || `Recommended action: ${event.recommended_action}`,
        icon: isLambda ? Zap : Cpu,
        color: "text-error",
        dotColor: "bg-error",
      }));
  }, [anomalyData, targetResourceId, isLambda]);

  const remediationEvents = useMemo(() => {
    const anomalies = anomalyData?.anomalies || [];
    return anomalies
      .filter((event) => event.resource_id === targetResourceId)
      .map((event) => ({
        action: (event.recommended_action || "unknown_action").replaceAll("_", " "),
        resource: event.resource_id,
        result: "Pending execution",
        time: "Live",
      }));
  }, [anomalyData, targetResourceId]);

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show">
      {/* Back link */}
      <motion.div variants={staggerItem}>
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-label text-on-surface-variant/50 hover:text-primary transition-colors mb-8 group"
        >
          <motion.span whileHover={{ x: -3 }} className="inline-flex">
            <ArrowLeft className="w-3.5 h-3.5 group-hover:text-primary transition-colors" />
          </motion.span>
          Back to Dashboard
        </Link>
      </motion.div>

      {/* Resource header — premium card */}
      <motion.div
        className="card-base p-7 mb-8 relative overflow-hidden"
        variants={staggerItem}
        style={{
          boxShadow: `0 0 40px rgba(${accentRgb}, 0.04)`,
        }}
      >
        {/* Decorative top line */}
        <div
          className="absolute top-0 left-0 right-0 h-[1px]"
          style={{
            background:
              `linear-gradient(90deg, transparent, rgba(${accentRgb}, 0.2), rgba(${accentRgb}, 0.1), transparent)`,
          }}
        />

        <div className="flex items-start justify-between">
          <div className="flex items-start gap-5">
            <motion.div
              className="w-14 h-14 rounded-xl flex items-center justify-center relative"
              style={{
                background:
                  `linear-gradient(135deg, rgba(${accentRgb}, 0.1), rgba(${accentRgb}, 0.05))`,
                border: `1px solid rgba(${accentRgb}, 0.1)`,
              }}
              whileHover={{ scale: 1.05, rotate: 5 }}
            >
              <ResourceIcon className="w-7 h-7" style={{ color: `rgba(${accentRgb}, 0.7)` }} />
            </motion.div>
            <div>
              <h1 className="text-2xl font-headline font-extrabold text-on-surface tracking-tight mb-1">
                {displayedResourceId}
              </h1>
              <div className="flex items-center gap-2">
                <span
                  className="px-2 py-0.5 rounded-full text-[9px] font-label font-bold uppercase tracking-wider"
                  style={{
                    background: `rgba(${accentRgb}, 0.1)`,
                    color: `rgba(${accentRgb}, 0.8)`,
                  }}
                >
                  {resourceType}
                </span>
                <p className="text-sm font-body text-on-surface-variant/60 max-w-xl">
                  {RESOURCE_LABELS[resourceType] || "Live resource metrics."}
                </p>
              </div>
            </div>
          </div>

          {/* Quick stats */}
          <div className="flex items-center gap-6">
            {isLambda ? (
              <>
                {/* Lambda stats: Invocations, Duration, Errors */}
                <div className="text-right">
                  <span className="text-[9px] font-label text-on-surface-variant/40 uppercase tracking-wider block mb-1">
                    Invocations
                  </span>
                  <div className="flex items-center gap-1.5 justify-end">
                    <Zap className="w-3.5 h-3.5" style={{ color: `rgba(${accentRgb}, 0.5)` }} />
                    <span className="text-lg font-headline font-bold text-on-surface">
                      {currentInvocations != null ? Math.round(currentInvocations) : "--"}
                    </span>
                  </div>
                </div>
                <div className="h-8 w-px bg-outline-variant/10" />
                <div className="text-right">
                  <span className="text-[9px] font-label text-on-surface-variant/40 uppercase tracking-wider block mb-1">
                    Avg Duration
                  </span>
                  <div className="flex items-center gap-1.5 justify-end">
                    <Clock className="w-3.5 h-3.5 text-secondary/50" />
                    <span className="text-lg font-headline font-bold text-on-surface">
                      {currentDuration != null ? `${Number(currentDuration).toFixed(0)}ms` : "--"}
                    </span>
                  </div>
                </div>
                <div className="h-8 w-px bg-outline-variant/10" />
                <div className="text-right">
                  <span className="text-[9px] font-label text-on-surface-variant/40 uppercase tracking-wider block mb-1">
                    Errors
                  </span>
                  <div className="flex items-center gap-1.5 justify-end">
                    <AlertTriangle className="w-3.5 h-3.5 text-error/50" />
                    <span className={`text-lg font-headline font-bold ${currentErrors > 0 ? "text-error" : "text-on-surface"}`}>
                      {currentErrors != null ? Math.round(currentErrors) : "--"}
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* EC2 stats: CPU, Cost */}
                <div className="text-right">
                  <span className="text-[9px] font-label text-on-surface-variant/40 uppercase tracking-wider block mb-1">
                    Avg CPU
                  </span>
                  <div className="flex items-center gap-1.5 justify-end">
                    <Cpu className="w-3.5 h-3.5 text-primary/50" />
                    <span className="text-lg font-headline font-bold text-on-surface">
                      {currentCpu != null ? `${Number(currentCpu).toFixed(1)}%` : "--"}
                    </span>
                  </div>
                </div>
                <div className="h-8 w-px bg-outline-variant/10" />
                <div className="text-right">
                  <span className="text-[9px] font-label text-on-surface-variant/40 uppercase tracking-wider block mb-1">
                    Current Cost
                  </span>
                  <div className="flex items-center gap-1.5 justify-end">
                    <DollarSign className="w-3.5 h-3.5 text-secondary/50" />
                    <span className="text-lg font-headline font-bold text-on-surface">
                      {currentCost != null ? `$${Number(currentCost).toFixed(4)}` : "--"}
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </motion.div>

      {/* Cost chart */}
      <motion.div className="mb-8" variants={staggerItem}>
        <CostUtilChart data={costChartData} mtdSpend={mtdSpend} />
      </motion.div>

      {/* Anomaly log + Remediation events */}
      <motion.div className="grid grid-cols-2 gap-6 mb-8" variants={staggerItem}>
        <AnomalyLog events={anomalyEvents} />
        <RemediationEvents events={remediationEvents} />
      </motion.div>
    </motion.div>
  );
}
