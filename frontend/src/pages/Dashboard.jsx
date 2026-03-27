import React from "react";
import { fetchAnomalies, fetchForecast, fetchMetrics } from "../api/client.js";
import { mockAnomalies, mockForecast, mockMetrics } from "../api/mock.js";
import AnomalyList from "../components/AnomalyList.jsx";
import ForecastChart from "../components/ForecastChart.jsx";
import MetricCard from "../components/MetricCard.jsx";
import usePolling from "../hooks/usePolling.js";

const USE_MOCKS = true;

export default function Dashboard() {
  const metricsSource = USE_MOCKS ? async () => mockMetrics : fetchMetrics;
  const forecastSource = USE_MOCKS ? async () => mockForecast : () => fetchForecast();
  const anomaliesSource = USE_MOCKS ? async () => mockAnomalies : fetchAnomalies;

  const metrics = usePolling(metricsSource, 10000, mockMetrics);
  const forecast = usePolling(forecastSource, 15000, mockForecast);
  const anomalies = usePolling(anomaliesSource, 10000, mockAnomalies);

  const latest = metrics.data.resources?.[0]?.metrics?.slice(-1)[0];

  return (
    <section className="mt-8 space-y-8">
      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard label="Current CPU" value={`${latest?.cpu ?? 0}%`} hint="EC2 utilization" />
        <MetricCard label="Estimated Cost" value={`$${latest?.cost_usd ?? 0}`} hint="Real-time proxy" />
        <MetricCard label="Spike Warning" value={forecast.data.spike_warning ? "Yes" : "No"} hint="Next 6 hours" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ForecastChart forecast={forecast.data.forecast} spikeAt={forecast.data.spike_at} />
        <AnomalyList anomalies={anomalies.data.anomalies} />
      </div>
    </section>
  );
}
