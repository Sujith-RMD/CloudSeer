import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const data = [
  { month: "Jul", unoptimized: 28000, optimized: 18000 },
  { month: "Aug", unoptimized: 31000, optimized: 17500 },
  { month: "Sep", unoptimized: 29000, optimized: 16200 },
  { month: "Oct", unoptimized: 35000, optimized: 15800 },
  { month: "Nov", unoptimized: 38000, optimized: 19000 },
  { month: "Dec", unoptimized: 42000, optimized: 21000 },
  { month: "Jan", unoptimized: 45000, optimized: 22500 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass rounded-lg p-3 text-xs ghost-border">
        <p className="text-on-surface-variant font-label mb-2">{label}</p>
        {payload.map((p, i) => (
          <p key={i} className="font-headline font-semibold" style={{ color: p.color }}>
            {p.name}: ${(p.value / 1000).toFixed(1)}k
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function SpendGapChart() {
  return (
    <div className="card-base p-6">
      <h3 className="text-base font-headline font-bold text-on-surface mb-1">
        Spend Gap Analysis
      </h3>
      <p className="text-xs font-body text-on-surface-variant mb-4">
        Projected vs actual optimized spend
      </p>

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
            dataKey="month"
            tick={{ fill: '#767577', fontSize: 11 }}
            axisLine={{ stroke: 'rgba(72,71,74,0.2)' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#767577', fontSize: 11 }}
            axisLine={{ stroke: 'rgba(72,71,74,0.2)' }}
            tickLine={false}
            tickFormatter={(v) => `$${v / 1000}k`}
          />
          <Tooltip
            content={<CustomTooltip />}
            cursor={{ stroke: 'rgba(133,173,255,0.2)', strokeWidth: 1 }}
          />
          <Area
            type="monotone"
            dataKey="unoptimized"
            name="Unoptimized"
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

      <div className="flex items-center gap-5 mt-3 text-[11px] font-label">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-error rounded-full" />
          <span className="text-on-surface-variant">Unoptimized</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-tertiary rounded-full" />
          <span className="text-on-surface-variant">Optimized</span>
        </span>
      </div>
    </div>
  );
}
