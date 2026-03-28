import React, { useEffect, useState, useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { fetchMetrics, fetchRemediations } from "../../api/client.js";

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass rounded-lg p-3 text-xs ghost-border">
        <p className="text-on-surface-variant font-label mb-2">{label}</p>
        {payload.map((p, i) => (
          <p key={i} className="font-headline font-semibold" style={{ color: p.color }}>
            {p.name}: ${Number(p.value).toFixed(4)}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function SpendGapChart() {
  const [metrics, setMetrics] = useState({ resources: [] });
  const [remediations, setRemediations] = useState([]);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const [m, r] = await Promise.all([fetchMetrics(), fetchRemediations()]);
        if (!alive) return;
        setMetrics(m || { resources: [] });
        setRemediations(r?.remediations || []);
      } catch {}
    };
    load();
    const interval = setInterval(load, 15000);
    return () => { alive = false; clearInterval(interval); };
  }, []);

  const data = useMemo(() => {
    // Group all resource costs by time bucket (hourly)
    const costByHour = {};
    (metrics.resources || []).forEach(r => {
      (r.metrics || []).forEach(m => {
        const ts = new Date(m.timestamp);
        const hourKey = ts.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
        if (!costByHour[hourKey]) costByHour[hourKey] = { total: 0, count: 0 };
        costByHour[hourKey].total += Number(m.cost_usd || 0);
        costByHour[hourKey].count += 1;
      });
    });

    // Calculate total savings from remediations
    const totalSaved = remediations.reduce((sum, r) => {
      return sum + Math.max(0, Number(r.before_cost || 0) - Number(r.after_cost || 0));
    }, 0);

    return Object.entries(costByHour)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([hour, { total }]) => ({
        hour,
        baseline: total,
        optimized: Math.max(0, total - totalSaved / Math.max(Object.keys(costByHour).length, 1)),
      }));
  }, [metrics, remediations]);

  return (
    <div className="card-base p-6">
      <h3 className="text-base font-headline font-bold text-on-surface mb-1">
        Spend Gap Analysis
      </h3>
      <p className="text-xs font-body text-on-surface-variant mb-4">
        Baseline spend vs optimized spend (after remediations)
      </p>

      {data.length === 0 ? (
        <div className="text-sm text-on-surface-variant/50 text-center py-12">
          Collecting data — chart populates as metrics accumulate.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="unoptGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ff716c" stopOpacity={0.15} />
                <stop offset="100%" stopColor="#ff716c" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="optGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#9bffce" stopOpacity={0.2} />
                <stop offset="100%" stopColor="#9bffce" stopOpacity={0} />
              </linearGradient>
            </defs>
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
              tickFormatter={(v) => `$${Number(v).toFixed(3)}`}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ stroke: 'rgba(133,173,255,0.2)', strokeWidth: 1 }}
            />
            <Area
              type="monotone"
              dataKey="baseline"
              name="Baseline"
              stroke="#ff716c"
              strokeWidth={2}
              fill="url(#unoptGrad)"
              dot={false}
            />
            <Area
              type="monotone"
              dataKey="optimized"
              name="Optimized"
              stroke="#9bffce"
              strokeWidth={2}
              fill="url(#optGrad)"
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}

      <div className="flex items-center gap-5 mt-3 text-[11px] font-label">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-error rounded-full" />
          <span className="text-on-surface-variant">Baseline</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-tertiary rounded-full" />
          <span className="text-on-surface-variant">Optimized</span>
        </span>
      </div>
    </div>
  );
}
