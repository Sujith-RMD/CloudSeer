const BASE_URL = "http://localhost:8000";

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

export async function fetchRemediate() {
  const response = await fetch(`${BASE_URL}/api/remediate`, {
    method: "POST",
  });
  if (!response.ok) {
    throw new Error(`Remediation request failed: ${response.status}`);
  }
  return response.json();
}
