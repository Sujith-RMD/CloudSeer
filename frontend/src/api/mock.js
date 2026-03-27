export const mockMetrics = {
  resources: [
    {
      id: "i-0abc123",
      type: "ec2",
      metrics: [
        { timestamp: "2024-01-01T10:00:00Z", cpu: 12.4, cost_usd: 0.023 },
        { timestamp: "2024-01-01T11:00:00Z", cpu: 8.9, cost_usd: 0.018 },
        { timestamp: "2024-01-01T12:00:00Z", cpu: 21.1, cost_usd: 0.031 }
      ]
    }
  ]
};

export const mockForecast = {
  resource_id: "i-0abc123",
  forecast: [
    { timestamp: "2024-01-01T16:00:00Z", predicted_cost: 0.045, lower: 0.038, upper: 0.052 },
    { timestamp: "2024-01-01T17:00:00Z", predicted_cost: 0.049, lower: 0.041, upper: 0.056 },
    { timestamp: "2024-01-01T18:00:00Z", predicted_cost: 0.052, lower: 0.045, upper: 0.061 }
  ],
  spike_warning: true,
  spike_at: "2024-01-01T18:00:00Z"
};

export const mockAnomalies = {
  anomalies: [
    {
      resource_id: "i-0abc123",
      type: "idle_instance",
      confidence: 0.91,
      cost_impact_usd: 2.4,
      recommended_action: "stop_instance",
      auto_execute: false,
      claude_summary:
        "Your EC2 instance i-0abc123 has been idle for 47 minutes. Estimated waste: $2.40. Stopping it now would save approximately $172/month if this pattern continues."
    }
  ]
};
