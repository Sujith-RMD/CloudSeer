import React, { useMemo } from "react";
import { motion } from "framer-motion";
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

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div
        className="rounded-xl p-4 text-xs backdrop-blur-xl"
        style={{
          background: "rgba(25, 25, 28, 0.9)",
          border: "1px solid rgba(133, 173, 255, 0.15)",
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.4)",
        }}
      >
        <p className="text-on-surface-variant/60 font-label mb-2 text-[10px] uppercase tracking-wider">
          {new Date(label).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit", hour12: true })}
        </p>
        {payload.map((p, i) => (
          <p
            key={i}
            className="font-headline font-bold text-sm"
            style={{ color: p.color }}
          >
            {p.name === 'actual' ? 'Actual: ' : 'Forecast: '}
            ${p.value?.toFixed(4)}
            <span className="text-on-surface-variant/50 font-normal text-xs">
              /hr
            </span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function ForecastChart({ forecastData = [], actualData = [] }) {
  const transformed = useMemo(() => {
    const timeMap = new Map();
    
    // 1. Process Actual Data (Limit to last 4 hours for focused view)
    const FOUR_HOURS_MS = 4 * 60 * 60 * 1000;
    const nowMs = Date.now();
    
    const parseToMs = (ts) => {
      if (!ts) return null;
      let s = ts.includes("T") ? ts : ts.replace(" ", "T");
      if (!s.endsWith("Z") && !s.includes("+")) s += "Z";
      const d = new Date(s);
      return isNaN(d.valueOf()) ? null : d.getTime();
    };

    const validActuals = actualData
      .map(pt => ({ ...pt, tMs: parseToMs(pt.timestamp) }))
      .filter(pt => pt.tMs && pt.tMs > nowMs - FOUR_HOURS_MS)
      .sort((a, b) => a.tMs - b.tMs);

    validActuals.forEach((pt) => {
      const rounded = Math.floor(pt.tMs / 60000) * 60000;
      if (!timeMap.has(rounded)) {
        timeMap.set(rounded, { timestamp: rounded, actual: 0, forecast: null });
      }
      timeMap.get(rounded).actual = pt.cost_usd;
    });

    // 2. Process Forecast Data
    const validForecasts = forecastData
      .map(pt => ({ ...pt, tMs: parseToMs(pt.timestamp) }))
      .filter(pt => pt.tMs)
      .sort((a, b) => a.tMs - b.tMs);

    // Bridge the gap: If we have actuals, make the first forecast start at the last actual's value
    if (validActuals.length > 0 && validForecasts.length > 0) {
      const lastActual = validActuals[validActuals.length - 1];
      const firstForecast = validForecasts[0];
      
      // If there's a gap between last actual and first forecast, add a connector point
      if (firstForecast.tMs > lastActual.tMs) {
        timeMap.set(lastActual.tMs, { 
          timestamp: lastActual.tMs, 
          actual: lastActual.cost_usd, 
          forecast: lastActual.cost_usd 
        });
      }
    }

    validForecasts.forEach((pt) => {
      const rounded = Math.floor(pt.tMs / 60000) * 60000;
      if (!timeMap.has(rounded)) {
        timeMap.set(rounded, { timestamp: rounded, actual: null, forecast: null });
      }
      timeMap.get(rounded).forecast = pt.predicted_cost;
    });

    return Array.from(timeMap.values()).sort((a, b) => a.timestamp - b.timestamp);
  }, [actualData, forecastData]);

  const lastActualPoint = useMemo(() => {
    return [...transformed].reverse().find(p => p.actual !== null);
  }, [transformed]);

  return (
    <motion.div
      className="card-base p-6 shimmer"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-headline font-bold text-on-surface">
            Cloud Spending Forecast
          </h3>
          <p className="text-xs font-body text-on-surface-variant/60 mt-1">
            Cost projection vs Historical usage
          </p>
        </div>
        <div className="flex items-center gap-5 text-[11px] font-label">
          <span className="flex items-center gap-2">
            <span className="w-5 h-[2px] bg-primary rounded-full" />
            <span className="text-on-surface-variant/60">Actual</span>
          </span>
          <span className="flex items-center gap-2">
            <span
              className="w-5 h-[2px] rounded-full"
              style={{
                background: "#ac8aff",
                opacity: 0.7,
                backgroundImage:
                  "repeating-linear-gradient(90deg, #ac8aff 0, #ac8aff 4px, transparent 4px, transparent 8px)",
              }}
            />
            <span className="text-on-surface-variant/60">Forecast</span>
          </span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={transformed} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="actualGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#85adff" stopOpacity={0.35} />
              <stop offset="50%" stopColor="#85adff" stopOpacity={0.1} />
              <stop offset="100%" stopColor="#85adff" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ac8aff" stopOpacity={0.25} />
              <stop offset="50%" stopColor="#ac8aff" stopOpacity={0.08} />
              <stop offset="100%" stopColor="#ac8aff" stopOpacity={0} />
            </linearGradient>
            {/* Glow filter for lines */}
            <filter id="lineGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(72,71,74,0.1)"
            horizontal={true}
            vertical={false}
          />
          <XAxis
            type="number"
            dataKey="timestamp"
            domain={['dataMin', 'dataMax']}
            tickFormatter={(unixTime) => new Date(unixTime).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit", hour12: true })}
            tick={{ fill: "#767577", fontSize: 10, fontFamily: "Inter" }}
            axisLine={{ stroke: "rgba(72,71,74,0.15)" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#767577", fontSize: 10, fontFamily: "Inter" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `$${v}`}
          />
          <Tooltip
            content={<CustomTooltip />}
            cursor={{
              stroke: "rgba(133,173,255,0.15)",
              strokeWidth: 1,
              strokeDasharray: "4 4",
            }}
          />
          {lastActualPoint && (
            <ReferenceLine
              x={lastActualPoint.timestamp}
              stroke="rgba(133, 173, 255, 0.25)"
              strokeDasharray="4 4"
              strokeWidth={1.5}
              label={{
                value: "NOW",
                position: "top",
                fill: "#85adff",
                fontSize: 9,
                fontFamily: "Inter",
                fontWeight: 600,
              }}
            />
          )}
          <Area
            type="monotone"
            dataKey="actual"
            stroke="#85adff"
            strokeWidth={2.5}
            fill="url(#actualGrad)"
            connectNulls={false}
            dot={false}
            activeDot={{
              r: 5,
              fill: "#85adff",
              stroke: "#0e0e10",
              strokeWidth: 2,
              filter: "drop-shadow(0 0 6px rgba(133, 173, 255, 0.5))",
            }}
            filter="url(#lineGlow)"
          />
          <Area
            type="monotone"
            dataKey="forecast"
            stroke="#ac8aff"
            strokeWidth={2}
            strokeDasharray="8 4"
            fill="url(#forecastGrad)"
            connectNulls={false}
            dot={false}
            activeDot={{
              r: 5,
              fill: "#ac8aff",
              stroke: "#0e0e10",
              strokeWidth: 2,
              filter: "drop-shadow(0 0 6px rgba(172, 138, 255, 0.5))",
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
