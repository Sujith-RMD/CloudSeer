import React from "react";
import { motion } from "framer-motion";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Server, MapPin, Shield } from "lucide-react";
import CostUtilChart from "../components/resource/CostUtilChart.jsx";
import AnomalyLog from "../components/resource/AnomalyLog.jsx";
import RemediationEvents from "../components/resource/RemediationEvents.jsx";
import IntelligenceInsight from "../components/resource/IntelligenceInsight.jsx";
import StatusDot from "../components/common/StatusDot.jsx";

export default function ResourceDetail() {
  const { id } = useParams();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      {/* Back link */}
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-xs font-label text-on-surface-variant hover:text-on-surface transition-colors mb-6"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Dashboard
      </Link>

      {/* Resource header */}
      <div className="card-base p-6 mb-6">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Server className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-headline font-bold text-on-surface tracking-tight">
                Compute-Cluster-Alpha
              </h1>
              <p className="text-sm font-body text-on-surface-variant mt-1 max-w-xl">
                Auto-scaling group managing critical API gateway services. Current fleet
                size: 14 instances across 3 availability zones.
              </p>
              <div className="flex items-center gap-4 mt-3">
                <span className="flex items-center gap-1.5 text-[11px] font-label text-on-surface-variant">
                  <MapPin className="w-3 h-3" /> us-east-1a/b/c
                </span>
                <span className="flex items-center gap-1.5 text-[11px] font-label text-on-surface-variant">
                  <Shield className="w-3 h-3" /> Production
                </span>
                <span className="flex items-center gap-1.5 text-[11px] font-label text-tertiary">
                  <StatusDot variant="healthy" className="!w-[6px] !h-[6px]" />
                  Healthy
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cost chart */}
      <div className="mb-6">
        <CostUtilChart />
      </div>

      {/* Anomaly log + Remediation events */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        <AnomalyLog />
        <RemediationEvents />
      </div>

      {/* Intelligence insight */}
      <IntelligenceInsight />
    </motion.div>
  );
}
