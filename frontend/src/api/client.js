const BASE_URL = "";

async function getJson(path) {
  const response = await fetch(`${BASE_URL}${path}`);
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response.json();
}

export async function fetchMetrics() {
  return getJson("/api/metrics");
}

export async function fetchForecast(resourceId) {
  const query = resourceId ? `?resource_id=${encodeURIComponent(resourceId)}` : "";
  return getJson(`/api/forecast${query}`);
}

export async function fetchAnomalies() {
  return getJson("/api/anomalies");
}

export async function remediate(resourceId, recommendedAction) {
  const response = await fetch(`${BASE_URL}/api/remediate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      resource_id: resourceId,
      recommended_action: recommendedAction,
    }),
  });
  if (!response.ok) {
    throw new Error(`Remediation request failed: ${response.status}`);
  }
  return response.json();
}

export async function fetchRemediations(limit = 20) {
  return getJson(`/api/remediations?limit=${encodeURIComponent(limit)}`);
}

export async function fetchRemediate(resourceId, recommendedAction) {
  return remediate(resourceId, recommendedAction);
}

export const api = {
  getMetrics: fetchMetrics,
  getForecast: fetchForecast,
  getAnomalies: fetchAnomalies,
  getRemediations: fetchRemediations,
  fetchAnomalies,
  remediate,
  configure: (credentials) => fetch(`${BASE_URL}/api/configure`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials)
  }).then(r => r.json()),
  getConfig: () => fetch(`${BASE_URL}/api/configure`).then(r => r.json()),
};
