import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";

const demoData = [
  { time: "00:00", actual: 0.018, forecast: null },
  { time: "02:00", actual: 0.015, forecast: null },
  { time: "04:00", actual: 0.016, forecast: null },
  { time: "06:00", actual: 0.022, forecast: null },
  { time: "08:00", actual: 0.028, forecast: null },
  { time: "10:00", actual: 0.032, forecast: null },
  { time: "12:00", actual: 0.030, forecast: null },
  { time: "14:00", actual: 0.035, forecast: 0.035 },
  { time: "16:00", actual: null, forecast: 0.038 },
  { time: "18:00", actual: null, forecast: 0.045 },
  { time: "20:00", actual: null, forecast: 0.042 },
  { time: "22:00", actual: null, forecast: 0.036 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass rounded-lg p-3 text-xs ghost-border">
        <p className="text-on-surface-variant mb-1 font-label">{label} UTC</p>
        {payload.map((p, i) => (
          <p key={i} className="font-headline font-semibold" style={{ color: p.color }}>
            ${p.value?.toFixed(4)}/hr
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function ForecastChart({ forecastData = [] }) {
  const transformed =
    forecastData.length > 0
      ? forecastData.map((point) => ({
          time: new Date(point.timestamp).toISOString().slice(11, 16),
          actual: null,
          forecast: point.predicted_cost,
        }))
      : demoData;

  return (
    <div className="card-base p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-headline font-bold text-on-surface">
            Cloud Spending Forecast
          </h3>
          <p className="text-xs font-body text-on-surface-variant mt-1">
            Cost projection vs Historical usage (UTC)
          </p>
        </div>
        <div className="flex items-center gap-4 text-[11px] font-label">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-primary rounded-full" />
            Actual
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-secondary rounded-full opacity-60" />
            Forecast
          </span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={transformed} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="actualGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#85adff" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#85adff" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ac8aff" stopOpacity={0.2} />
              <stop offset="100%" stopColor="#ac8aff" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#1f1f22" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="time"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#adaaad", fontSize: 11, fontFamily: "Inter" }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#adaaad", fontSize: 11, fontFamily: "Inter" }}
            tickFormatter={(v) => `$${v}`}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine
            x="14:00"
            stroke="#48474a"
            strokeDasharray="4 4"
            label={{
              value: "NOW",
              position: "top",
              fill: "#adaaad",
              fontSize: 10,
              fontFamily: "Inter",
            }}
          />
          <Area
            type="monotone"
            dataKey="actual"
            stroke="#85adff"
            strokeWidth={2}
            fill="url(#actualGrad)"
            connectNulls={false}
            dot={false}
            activeDot={{ r: 4, fill: "#85adff", stroke: "#0e0e10", strokeWidth: 2 }}
          />
          <Area
            type="monotone"
            dataKey="forecast"
            stroke="#ac8aff"
            strokeWidth={2}
            strokeDasharray="6 3"
            fill="url(#forecastGrad)"
            connectNulls={false}
            dot={false}
            activeDot={{ r: 4, fill: "#ac8aff", stroke: "#0e0e10", strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
