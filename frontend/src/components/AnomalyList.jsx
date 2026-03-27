import React from "react";
import AnomalyCard from "./AnomalyCard.jsx";

export default function AnomalyList({ anomalies = [] }) {
  return (
    <div className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-ink">Anomalies</h2>
      <div className="mt-4 space-y-4">
        {anomalies.length === 0 ? (
          <p className="text-sm text-ink/60">No anomalies detected.</p>
        ) : (
          anomalies.map((anomaly) => (
            <AnomalyCard key={`${anomaly.resource_id}-${anomaly.type}`} anomaly={anomaly} />
          ))
        )}
      </div>
    </div>
  );
}
