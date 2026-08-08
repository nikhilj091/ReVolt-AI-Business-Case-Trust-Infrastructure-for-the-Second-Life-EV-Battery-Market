const API_BASE = "http://127.0.0.1:8000/api/v1";

export async function fetchMarketplaceListings() {
  const res = await fetch(`${API_BASE}/marketplace/`);
  if (!res.ok) throw new Error("Failed to fetch marketplace");
  return res.json();
}

export async function fetchMarketplaceListingDetails(batteryId: string) {
  const res = await fetch(`${API_BASE}/marketplace/${batteryId}`);
  if (!res.ok) throw new Error("Failed to fetch marketplace listing details");
  return res.json();
}

export async function fetchDashboardStats() {
  const res = await fetch(`${API_BASE}/dashboard/stats`);
  if (!res.ok) throw new Error("Failed to fetch dashboard stats");
  return res.json();
}

export async function fetchPassport(batteryId: string) {
  const res = await fetch(`${API_BASE}/passport/${batteryId}`);
  if (!res.ok) throw new Error("Failed to fetch passport");
  return res.json();
}

export async function createBattery(batteryData: any) {
  const res = await fetch(`${API_BASE}/batteries/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(batteryData)
  });
  if (!res.ok) throw new Error("Failed to create battery");
  return res.json();
}

export async function runAnalysis(batteryId: string) {
  const res = await fetch(`${API_BASE}/predictions/analyze/${batteryId}`, {
    method: "POST"
  });
  if (!res.ok) throw new Error("Failed to run analysis");
  return res.json();
}

export async function issuePassport(batteryId: string) {
  const res = await fetch(`${API_BASE}/passport/${batteryId}`, {
    method: "POST"
  });
  if (!res.ok) throw new Error("Failed to issue passport");
  return res.json();
}
