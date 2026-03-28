import React from "react";
import DetectionCard from "./DetectionCard.jsx";
import usePolling from "../../hooks/usePolling.js";
import { api } from "../../api/client.js";

export default function DetectionFeed() {
  const { data } = usePolling(api.fetchAnomalies, 10000);
  const anomalies = data?.anomalies || [];

  const detections = anomalies.map((anomaly, index) => {
    const anomalyType = anomaly.anomaly_type || anomaly.type || "unknown";
    const title = anomalyType
      .split("_")
      .map((token) => token.charAt(0).toUpperCase() + token.slice(1))
      .join(" ");

    return {
      title,
      type: `Resource · ${anomaly.resource_id || "unknown"}`,
      severity: Number(anomaly.confidence || 0) >= 0.9 ? "critical" : "high",
      confidence: Number(anomaly.confidence || 0),
      costImpact: `$${Number(anomaly.cost_impact_usd || 0).toFixed(2)}/mo`,
      resourceId: anomaly.resource_id,
      recommendedAction: anomaly.recommended_action,
      claudeSummary: anomaly.claude_summary,
      key: `${anomaly.resource_id || "anomaly"}-${index}`,
    };
  });

  return (
    <div className="space-y-4">
      {detections.map((d, i) => (
        <DetectionCard key={d.key} index={i} {...d} />
      ))}
    </div>
  );
}
