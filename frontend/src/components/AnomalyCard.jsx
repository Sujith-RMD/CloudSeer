import React from "react";

export default function AnomalyCard({ anomaly }) {
  if (!anomaly) {
    return null;
  }

  return (
    <div className="anomaly-card">
      <h3>{anomaly.type}</h3>
      <p>Resource: {anomaly.resource_id}</p>
      <p>Confidence: {anomaly.confidence}</p>
      <p>Estimated impact: ${anomaly.cost_impact_usd}</p>
      <p>{anomaly.claude_summary}</p>
    </div>
  );
}
