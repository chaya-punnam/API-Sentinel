import api from "./api";

// Retrieve all incidents
export const getAllIncidents = () => {
  return api.get("/api/incidents");
};

// Retrieve open incidents
export const getOpenIncidents = () => {
  return api.get("/api/incidents/open");
};

// Retrieve resolved incidents
export const getResolvedIncidents = () => {
  return api.get("/api/incidents/resolved");
};

// Retrieve incidents for a specific API
export const getIncidentsByApiId = (apiId) => {
  return api.get(`/api/incidents/api/${apiId}`);
};

// Incident service health
export const getIncidentHealth = () => {
  return api.get("/api/incidents/health");
};