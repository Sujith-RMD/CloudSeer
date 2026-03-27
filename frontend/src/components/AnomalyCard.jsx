export default function AnomalyCard({ anomaly }) {
  if (!anomaly) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-ink/10 bg-fog/80 p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-ink">{anomaly.type}</h3>
        <span className="text-xs uppercase tracking-wide text-steel">anomaly</span>
      </div>
      <p className="mt-2 text-sm text-ink/80">Resource: {anomaly.resource_id}</p>
      <p className="text-sm text-ink/80">Confidence: {anomaly.confidence}</p>
      <p className="text-sm text-ink/80">Estimated impact: ${anomaly.cost_impact_usd}</p>
      <p className="mt-3 text-sm text-ink">{anomaly.claude_summary}</p>
    </div>
  );
}
