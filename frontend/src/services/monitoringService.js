import api from "./api";

// Run manual monitoring
export const checkApi = (apiId) => {
  return api.post(`/api/monitoring/check/${apiId}`);
};

// Retrieve individual API history
export const getMonitoringHistory = (apiId) => {
  return api.get(`/api/monitoring/history/${apiId}`);
};

// Retrieve all monitoring results
export const getAllMonitoringResults = () => {
  return api.get("/api/monitoring/results");
};