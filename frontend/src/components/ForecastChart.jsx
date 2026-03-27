import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";

export default function ForecastChart({ forecast = [], spikeAt }) {
  return (
    <div className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-ink">Forecast</h2>
        <span className="text-xs text-rust">Spike at {spikeAt ?? "n/a"}</span>
      </div>
      <div className="mt-4 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={forecast} margin={{ left: 8, right: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="timestamp" hide />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="predicted_cost" stroke="#c85a3a" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="upper" stroke="#9aa4b2" strokeDasharray="4 4" dot={false} />
            <Line type="monotone" dataKey="lower" stroke="#9aa4b2" strokeDasharray="4 4" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
