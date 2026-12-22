
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000",
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// API health
export const getHealth = () => {
  return api.get("/health");
};

// Monitoring targets
export const getTargets = () => {
  return api.get("/targets");
};

export const getTargetById = (id) => {
  return api.get(`/targets/${id}`);
};

export const createTarget = (targetData) => {
  return api.post("/targets", targetData);
};

export const updateTarget = (id, targetData) => {
  return api.put(`/targets/${id}`, targetData);
};

export const deleteTarget = (id) => {
  return api.delete(`/targets/${id}`);
};

// Website monitoring
export const checkWebsite = (url) => {
  return api.get("/monitor", {
    params: { url },
  });
};

// Monitoring history
export const getMonitoringHistory = (params = {}) => {
  return api.get("/monitor/history", {
    params,
  });
};

// Incidents
export const getIncidents = (params = {}) => {
  return api.get("/incidents", {
    params,
  });
};

export const getOpenIncidents = (params = {}) => {
  return api.get("/incidents/open", {
    params,
  });
};

export const getIncidentById = (id) => {
  return api.get(`/incidents/${id}`);
};

export const getIncidentSummary = () => {
  return api.get("/incidents/summary");
};

export default api;
