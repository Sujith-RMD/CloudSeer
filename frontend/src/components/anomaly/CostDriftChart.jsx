import React, { useMemo, useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { fetchMetrics } from "../../api/client.js";

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const val = payload[0].value;
    return (
      <div className="glass rounded-lg p-3 text-xs ghost-border">
        <p className="text-on-surface-variant font-label mb-1">{label}</p>
        <p
          className={`font-headline font-bold ${val < 0 ? "text-error" : "text-tertiary"}`}
        >
          {val > 0 ? "+" : ""}
          ${Math.abs(val).toFixed(4)}/hr
        </p>
      </div>
    );
  }
  return null;
};

export default function CostDriftChart() {
  const [metrics, setMetrics] = useState({ resources: [] });

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const data = await fetchMetrics();
        if (alive && data) setMetrics(data);
      } catch {}
    };
    load();
    const interval = setInterval(load, 15000);
    return () => { alive = false; clearInterval(interval); };
  }, []);

  const data = useMemo(() => {
    // Aggregate cost per time bucket across all resources
    const all = (metrics.resources || []).flatMap(r =>
      (r.metrics || []).map(m => ({
        ts: new Date(m.timestamp),
        cost: Number(m.cost_usd || 0),
      }))
    );

    if (all.length === 0) return [];

    // Group into 30-minute buckets
    const buckets = {};
    all.forEach(({ ts, cost }) => {
      const key = `${String(ts.getHours()).padStart(2, "0")}:${ts.getMinutes() < 30 ? "00" : "30"}`;
      if (!buckets[key]) buckets[key] = [];
      buckets[key].push(cost);
    });

    // Calculate average cost per bucket and drift from overall mean
    const allCosts = all.map(x => x.cost);
    const mean = allCosts.reduce((a, b) => a + b, 0) / allCosts.length;

    return Object.entries(buckets)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([hour, costs]) => {
        const avg = costs.reduce((a, b) => a + b, 0) / costs.length;
        return { hour, drift: avg - mean };
      });
  }, [metrics]);

  return (
    <div className="card-base p-6">
      <div className="mb-4">
        <h3 className="text-base font-headline font-bold text-on-surface">
          Cost Drift Timeline
        </h3>
        <p className="text-xs font-body text-on-surface-variant mt-1">
          Deviation from average baseline (per resource)
        </p>
      </div>

      {data.length === 0 ? (
        <div className="text-sm text-on-surface-variant/50 text-center py-12">
          Collecting data — drift chart will populate as metrics accumulate.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(72,71,74,0.15)" />
            <XAxis
              dataKey="hour"
              tick={{ fill: '#767577', fontSize: 11 }}
              axisLine={{ stroke: 'rgba(72,71,74,0.2)' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#767577', fontSize: 11 }}
              axisLine={{ stroke: 'rgba(72,71,74,0.2)' }}
              tickLine={false}
              tickFormatter={(v) => `$${v.toFixed(4)}`}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ stroke: 'rgba(133,173,255,0.2)', strokeWidth: 1 }}
            />
            <Bar dataKey="drift" radius={[3, 3, 0, 0]} maxBarSize={20}>
              {data.map((entry, index) => (
                <Cell
                  key={index}
                  fill={entry.drift < 0 ? "#ff716c" : "#9bffce"}
                  fillOpacity={0.8}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
