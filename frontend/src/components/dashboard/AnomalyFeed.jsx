import { useState } from "react";
import { motion } from "framer-motion";
import StatusDot from "../common/StatusDot.jsx";
import { api } from "../../api/client.js";

export function AnomalyCard({ anomaly, onRemediated }) {
  const [status, setStatus] = useState("idle");
  const [savedAmount] = useState(anomaly.cost_impact_usd);

  async function handleFix() {
    setStatus("loading");
    try {
      await api.remediate(anomaly.resource_id, anomaly.recommended_action);
      if (onRemediated) {
        await onRemediated();
      }
      setTimeout(() => setStatus("fixed"), 800);
    } catch (e) {
      setStatus("idle");
    }
  }

  if (status === "fixed") {
    return (
      <div style={{
        background: "rgba(0,255,163,0.08)",
        border: "1px solid rgba(0,255,163,0.4)",
        borderRadius: "12px",
        padding: "20px",
        borderLeft: "3px solid #00FFA3",
        transition: "all 0.5s ease"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ color: "#00FFA3", fontWeight: 700, fontSize: "14px", marginBottom: "6px" }}>
              ✓ REMEDIATED - {anomaly.resource_id}
            </div>
            <div style={{ fontFamily: "monospace", fontSize: "12px", color: "#6B7A99" }}>
              {anomaly.recommended_action.replace(/_/g, " ").toUpperCase()} · executed via boto3
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontFamily: "monospace", fontSize: "11px", color: "#6B7A99", textDecoration: "line-through" }}>
              ${savedAmount}/mo
            </div>
            <div style={{ color: "#00FFA3", fontSize: "22px", fontWeight: 800 }}>
              $0.00
            </div>
            <div style={{ color: "#00FFA3", fontSize: "11px", fontFamily: "monospace" }}>
              SAVED ${savedAmount}/mo
            </div>
          </div>
        </div>
        <div style={{
          marginTop: "12px", padding: "10px 14px",
          background: "rgba(0,255,163,0.05)", borderRadius: "8px",
          fontFamily: "monospace", fontSize: "12px", color: "#9CA3AF",
          lineHeight: "1.6"
        }}>
          {anomaly.claude_summary}
        </div>
      </div>
    );
  }

  return (
    <div style={{
      background: "rgba(255,71,87,0.06)",
      border: "1px solid rgba(255,71,87,0.3)",
      borderRadius: "12px",
      padding: "20px",
      borderLeft: "3px solid #FF4757"
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
            <span style={{
              background: "rgba(255,71,87,0.15)", color: "#FF4757",
              borderRadius: "4px", padding: "2px 8px",
              fontFamily: "monospace", fontSize: "10px", letterSpacing: "0.1em"
            }}>
              {anomaly.anomaly_type.replace(/_/g, " ").toUpperCase()}
            </span>
            <span style={{ fontFamily: "monospace", fontSize: "11px", color: "#6B7A99" }}>
              {anomaly.resource_id}
            </span>
          </div>
          <div style={{ fontFamily: "monospace", fontSize: "12px", color: "#9CA3AF", lineHeight: "1.6" }}>
            {anomaly.claude_summary}
          </div>
        </div>
        <div style={{ textAlign: "right", flexShrink: 0, marginLeft: "16px" }}>
          <div style={{ color: "#FF4757", fontSize: "22px", fontWeight: 800 }}>
            ${anomaly.cost_impact_usd}
          </div>
          <div style={{ fontFamily: "monospace", fontSize: "10px", color: "#6B7A99" }}>
            /month waste
          </div>
        </div>
      </div>

      <div style={{ marginBottom: "14px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
          <span style={{ fontFamily: "monospace", fontSize: "10px", color: "#6B7A99", letterSpacing: "0.1em" }}>
            CONFIDENCE
          </span>
          <span style={{ fontFamily: "monospace", fontSize: "11px", color: "#FF4757", fontWeight: 700 }}>
            {Math.round(anomaly.confidence * 100)}%
          </span>
        </div>
        <div style={{ height: "4px", background: "rgba(255,255,255,0.08)", borderRadius: "2px" }}>
          <div style={{
            height: "100%", borderRadius: "2px", background: "#FF4757",
            width: `${anomaly.confidence * 100}%`,
            transition: "width 1s ease", boxShadow: "0 0 8px rgba(255,71,87,0.5)"
          }} />
        </div>
      </div>

      <button
        onClick={handleFix}
        disabled={status === "loading"}
        style={{
          width: "100%", padding: "10px",
          background: status === "loading" ? "rgba(0,212,255,0.1)" : "rgba(0,212,255,0.15)",
          border: "1px solid rgba(0,212,255,0.4)",
          borderRadius: "8px", color: "#00D4FF",
          fontFamily: "monospace", fontSize: "12px", fontWeight: 700,
          cursor: status === "loading" ? "not-allowed" : "pointer",
          letterSpacing: "0.05em", transition: "all 0.2s"
        }}
      >
        {status === "loading" ? "⟳  EXECUTING ON AWS..." : `⚡  AUTO-FIX - ${anomaly.recommended_action.replace(/_/g, " ").toUpperCase()}`}
      </button>
    </div>
  );
}

export default function AnomalyFeed({ anomalies = [], onRemediated }) {
  // Ensure we sort or filter to show all anomalies robustly.
  const list = anomalies.map((anomaly, idx) => ({
    ...anomaly,
    id: `${anomaly.resource_id || "anomaly"}-${idx}`,
    anomaly_type: anomaly.anomaly_type || anomaly.type || "unknown",
    confidence: Number(anomaly.confidence || 0),
    cost_impact_usd: Number(anomaly.cost_impact_usd || 0).toFixed(2),
    recommended_action: anomaly.type === 'lambda' ? 'limit_concurrency' : (anomaly.recommended_action || 'stop_instance'),
  }));

  return (
    <motion.div
      className="card-base p-6"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.35 }}
    >
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-headline font-bold text-on-surface">
          Active Anomalies
        </h3>
        <motion.span
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-label font-semibold"
          style={{
            background: "rgba(255, 113, 108, 0.08)",
            border: "1px solid rgba(255, 113, 108, 0.15)",
            color: "#ff716c",
          }}
          animate={{ scale: [1, 1.03, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <StatusDot variant="live" className="!w-[5px] !h-[5px]" />
          {list.length} Active
        </motion.span>
      </div>

      <div className="space-y-3">
        {list.length === 0 ? (
          <div className="text-center py-8 text-on-surface-variant/60 font-body text-sm border border-dashed border-outline-variant/20 rounded-xl bg-surface-variant/10">
            All systems normal
          </div>
        ) : (
          list.map((anomaly, i) => (
            <motion.div
              key={anomaly.id}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + i * 0.1, duration: 0.35 }}
            >
              <AnomalyCard anomaly={anomaly} onRemediated={onRemediated} />
            </motion.div>
          ))
        )}
      </div>
    </motion.div>
  );
}

