/**
 * SlopeSense API Client: Connects Frontend to FastAPI Backend
 */

// Prefer relative /api via Vite proxy, fallback to explicit 127.0.0.1 (not localhost to avoid IPv6 Windows delay)
const API_BASE = window.location.port === "5173" ? "/api" : "http://127.0.0.1:8000/api";

export async function fetchJson(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s max timeout

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...options.headers
      },
      ...options
    });
    clearTimeout(timeoutId);
    if (!res.ok) {
      let msg = `API Error ${res.status}`;
      try {
        const errJson = await res.json();
        if (errJson.detail) msg = typeof errJson.detail === "string" ? errJson.detail : JSON.stringify(errJson.detail);
      } catch {
        const errText = await res.text();
        if (errText) msg = errText;
      }
      throw new Error(msg);
    }
    return await res.json();
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      console.warn(`Request to ${endpoint} timed out.`);
      throw new Error(`Connection to backend timed out. Please ensure FastAPI is running on port 8000.`);
    }
    console.error(`Request to ${endpoint} failed:`, err);
    throw err;
  }
}

export async function uploadFile(endpoint, formData) {
  const url = `${API_BASE}${endpoint}`;
  const res = await fetch(url, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    let msg = `Upload Error ${res.status}`;
    try {
      const errJson = await res.json();
      if (errJson.detail) msg = typeof errJson.detail === "string" ? errJson.detail : JSON.stringify(errJson.detail);
    } catch {
      const text = await res.text();
      if (text) msg = text;
    }
    throw new Error(msg);
  }
  return await res.json();
}

export const api = {
  // System & Health
  getHealth: () => fetchJson("/health"),
  getStats: (state = null) => fetchJson(state ? `/system/stats?state=${encodeURIComponent(state)}` : "/system/stats"),
  getStates: () => fetchJson("/states"),
  getStateDetail: (id) => fetchJson(`/states/${id}`),
  
  // Datasets Registry
  getDatasets: (state = null) => fetchJson(state ? `/datasets?state=${encodeURIComponent(state)}` : "/datasets"),
  getDatasetDetail: (id) => fetchJson(`/datasets/${id}`),
  
  // Landslides Inventory
  getLandslides: (limit = 200, district = null, state = null) => {
    let q = `/landslides?limit=${limit}`;
    if (district) q += `&district=${encodeURIComponent(district)}`;
    if (state) q += `&state=${encodeURIComponent(state)}`;
    return fetchJson(q);
  },
  getLandslideDetail: (id) => fetchJson(`/landslides/${id}`),
  
  // Monitored Slopes & Assets
  getSlopes: (state = null) => fetchJson(state ? `/slopes?state=${encodeURIComponent(state)}` : "/slopes"),
  getSlopeDetail: (id) => fetchJson(`/slopes/${id}`),
  getInfrastructure: (kind = null, state = null) => {
    const params = new URLSearchParams();
    if (kind) params.append("kind", kind);
    if (state) params.append("state", state);
    const qs = params.toString();
    return fetchJson(qs ? `/infrastructure?${qs}` : "/infrastructure");
  },
  getSettlements: (state = null) => fetchJson(state ? `/settlements?state=${encodeURIComponent(state)}` : "/settlements"),
  getRoads: (limit = 400) => fetchJson(`/roads?limit=${limit}`),
  
  // ML Inference & Evaluation
  predictRisk: (payload) => fetchJson("/predict/risk", { method: "POST", body: JSON.stringify(payload) }),
  getModelEvaluation: () => fetchJson("/models/evaluation"),
  
  // Scenario Simulator & Digital Twin
  simulateScenario: (payload) => fetchJson("/simulator/scenario", { method: "POST", body: JSON.stringify(payload) }),
  
  // Satellite Intelligence
  getSatelliteMatches: (state = null) => fetchJson(state ? `/satellite/matches?state=${encodeURIComponent(state)}` : "/satellite/matches"),
  getChangeCandidates: () => fetchJson("/satellite/changes"),
  verifyChange: (candidate_id, new_status) => fetchJson("/satellite/verify-change", {
    method: "POST",
    body: JSON.stringify({ candidate_id, new_status })
  }),
  
  // Impact Assessment, Routing & Emergency Centres
  assessImpact: (payload) => fetchJson("/impact/assess", { method: "POST", body: JSON.stringify(payload) }),
  planRoute: (payload) => fetchJson("/impact/route-planner", { method: "POST", body: JSON.stringify(payload) }),
  getEmergencyCentres: () => fetchJson("/impact/emergency-centres"),
  
  // Early-Warning Alerts & Workflow (Feature 3)
  getAlerts: (severity = null, workflow_status = null, include_resolved = true) => {
    const params = new URLSearchParams();
    if (severity) params.append("severity", severity);
    if (workflow_status) params.append("workflow_status", workflow_status);
    if (include_resolved) params.append("include_resolved", "true");
    const qs = params.toString();
    return fetchJson(qs ? `/alerts?${qs}` : "/alerts");
  },
  draftAlert: (payload) => fetchJson("/alerts/draft", { method: "POST", body: JSON.stringify(payload) }),
  reviewAlert: (alert_id, reviewer_name = "Duty Engineer", role = "duty_engineer") =>
    fetchJson(`/alerts/${alert_id}/review`, {
      method: "POST",
      headers: { "X-Auth-Role": role },
      body: JSON.stringify({ reviewer_name })
    }),
  issueAlert: (alert_id, issuer_name = "District Disaster Officer", role = "authorized_officer") =>
    fetchJson(`/alerts/${alert_id}/issue`, {
      method: "POST",
      headers: { "X-Auth-Role": role },
      body: JSON.stringify({ issuer_name })
    }),
  acknowledgeAlert: (alert_id, acknowledged_by = "District Disaster Officer") => 
    fetchJson(`/alerts/${alert_id}/acknowledge`, { method: "POST", body: JSON.stringify({ acknowledged_by }) }),
  escalateAlert: (alert_id, role = "authorized_officer") =>
    fetchJson(`/alerts/${alert_id}/escalate`, { method: "POST", headers: { "X-Auth-Role": role } }),
  resolveAlert: (alert_id, resolved_by, resolution_notes, role = "authorized_officer") =>
    fetchJson(`/alerts/${alert_id}/resolve`, {
      method: "POST",
      headers: { "X-Auth-Role": role },
      body: JSON.stringify({ resolved_by, resolution_notes })
    }),
  
  // Citizen Reports & Field Ops (Feature 1)
  getCitizenReports: (status = null) => fetchJson(status ? `/citizen-reports?status=${status}` : "/citizen-reports"),
  uploadCitizenPhoto: (file) => {
    const fd = new FormData();
    fd.append("file", file);
    return uploadFile("/citizen-reports/upload-photo", fd);
  },
  submitCitizenReport: (payload) => fetchJson("/citizen-reports", {
    method: "POST",
    body: typeof payload === "string" ? payload : JSON.stringify(payload)
  }),
  reviewCitizenReport: (report_id, payload, role = "duty_engineer") =>
    fetchJson(`/citizen-reports/${report_id}`, {
      method: "PATCH",
      headers: { "X-Auth-Role": role },
      body: typeof payload === "string" ? payload : JSON.stringify(payload)
    }),
  
  // Inspections
  getInspections: () => fetchJson("/inspections"),
  createInspection: (payload, role = "duty_engineer") => fetchJson("/inspections", {
    method: "POST",
    headers: { "X-Auth-Role": role },
    body: typeof payload === "string" ? payload : JSON.stringify(payload)
  }),
  updateInspection: (inspection_id, payload, role = "duty_engineer") => fetchJson(`/inspections/${inspection_id}`, {
    method: "PATCH",
    headers: { "X-Auth-Role": role },
    body: typeof payload === "string" ? payload : JSON.stringify(payload)
  }),
  
  // AI Disaster Copilot & Emergency Voice Guidance (Feature 2)
  queryCopilot: (query, context_slope_id = null) => fetchJson("/copilot/query", {
    method: "POST",
    body: JSON.stringify({ query, context_slope_id })
  }),
  getVoiceGuidance: (payload) => fetchJson("/copilot/voice-guidance", {
    method: "POST",
    body: JSON.stringify(payload)
  })
};
