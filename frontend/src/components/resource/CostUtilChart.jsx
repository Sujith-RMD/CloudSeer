import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceDot,
} from "recharts";

const data = [];
for (let i = 0; i < 72; i++) {
  const hour = i;
  const day = Math.floor(i / 24);
  const h = i % 24;
  const base = 55;
  const hourFactor = 1 + 0.4 * Math.sin(((h - 6) * Math.PI) / 12);
  const noise = (Math.random() - 0.5) * 8;
  let cost = base * hourFactor + noise;

  // Anomaly spike at hour 52
  if (i === 52) cost = 94;

  data.push({
    hour: `${day > 0 ? `D${day + 1} ` : ""}${String(h).padStart(2, "0")}:00`,
    cost: Math.max(30, Math.round(cost * 100) / 100),
    isAnomaly: i === 52,
  });
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass rounded-lg p-3 text-xs ghost-border">
        <p className="text-on-surface-variant font-label mb-1">{label}</p>
        <p className="font-headline font-bold text-on-surface">
          ${payload[0].value.toFixed(2)}/hr
        </p>
      </div>
    );
  }
  return null;
};

export default function CostUtilChart() {
  const anomalyPoint = data.find((d) => d.isAnomaly);

  return (
    <div className="card-base p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-headline font-bold text-on-surface">
            Cost Utilization & Forecast
          </h3>
          <p className="text-xs font-body text-on-surface-variant mt-1">
            Real-time hourly spend across the last 72 hours
          </p>
        </div>
        <div className="flex items-center gap-6">
          <div>
            <span className="text-[11px] font-label text-on-surface-variant uppercase tracking-wider block">
              MTD Spend
            </span>
            <span className="text-lg font-headline font-bold text-on-surface">$4,281.40</span>
          </div>
          <div>
            <span className="text-[11px] font-label text-on-surface-variant uppercase tracking-wider block">
              Est. Savings
            </span>
            <span className="text-lg font-headline font-bold text-tertiary">-$842.00</span>
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={data} margin={{ top: 10, right: 5, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="costGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#85adff" stopOpacity={0.25} />
              <stop offset="100%" stopColor="#85adff" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(72,71,74,0.15)" />
          <XAxis
            dataKey="hour"
            tick={{ fill: '#767577', fontSize: 11 }}
            axisLine={{ stroke: 'rgba(72,71,74,0.2)' }}
            tickLine={false}
            interval={11}
          />
          <YAxis
            tick={{ fill: '#767577', fontSize: 11 }}
            axisLine={{ stroke: 'rgba(72,71,74,0.2)' }}
            tickLine={false}
            tickFormatter={(v) => `$${v}`}
          />
          <Tooltip
            content={<CustomTooltip />}
            cursor={{ stroke: 'rgba(133,173,255,0.2)', strokeWidth: 1 }}
          />
          <Area
            type="monotone"
            dataKey="cost"
            stroke="#85adff"
            strokeWidth={2}
            fill="url(#costGrad)"
            dot={false}
            activeDot={{ r: 4, fill: "#85adff", stroke: "#0e0e10", strokeWidth: 2 }}
          />
          {/* Anomaly markers */}
          {anomalyPoint && (
            <ReferenceDot
              x={anomalyPoint.hour}
              y={anomalyPoint.cost}
              r={6}
              fill="#ff716c"
              stroke="#0e0e10"
              strokeWidth={2}
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
