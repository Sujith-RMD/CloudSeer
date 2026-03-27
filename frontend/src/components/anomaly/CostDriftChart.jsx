import React from "react";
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

const data = [
  { hour: "00", drift: -0.2 },
  { hour: "02", drift: -0.5 },
  { hour: "04", drift: 0.1 },
  { hour: "06", drift: -1.2 },
  { hour: "08", drift: -2.8 },
  { hour: "10", drift: -3.4 },
  { hour: "12", drift: -1.8 },
  { hour: "14", drift: -0.9 },
  { hour: "16", drift: -4.2 },
  { hour: "18", drift: -2.1 },
  { hour: "20", drift: -0.6 },
  { hour: "22", drift: -0.3 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const val = payload[0].value;
    return (
      <div className="glass rounded-lg p-3 text-xs ghost-border">
        <p className="text-on-surface-variant font-label mb-1">{label}:00 UTC</p>
        <p
          className={`font-headline font-bold ${val < 0 ? "text-error" : "text-tertiary"}`}
        >
          {val > 0 ? "+" : ""}
          {val.toFixed(1)}% drift
        </p>
      </div>
    );
  }
  return null;
};

export default function CostDriftChart() {
  return (
    <div className="card-base p-6">
      <div className="mb-4">
        <h3 className="text-base font-headline font-bold text-on-surface">
          Cost Drift Timeline (24h)
        </h3>
        <p className="text-xs font-body text-on-surface-variant mt-1">
          Deviation from expected baseline
        </p>
      </div>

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
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip
            content={<CustomTooltip />}
            contentStyle={{
              background: '#1f1f22',
              border: '1px solid rgba(72,71,74,0.15)',
              borderRadius: '8px',
              color: '#f9f5f8',
              fontSize: '12px'
            }}
            labelStyle={{ color: '#adaaad' }}
            cursor={{ stroke: 'rgba(133,173,255,0.2)', strokeWidth: 1 }}
          />
          <Bar dataKey="drift" radius={[3, 3, 0, 0]} maxBarSize={20}>
            {data.map((entry, index) => (
              <Cell
                key={index}
                fill={entry.drift < -2 ? "#ff716c" : entry.drift < 0 ? "#d7383b" : "#9bffce"}
                fillOpacity={0.8}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
