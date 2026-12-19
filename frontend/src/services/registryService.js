import api from "./api";

// GET: Retrieve all APIs
export const getAllApis = () => {
  return api.get("/api/endpoints");
};

// GET: Retrieve API by ID
export const getApiById = (id) => {
  return api.get(`/api/endpoints/${id}`);
};

// POST: Register new API
export const createApi = (data) => {
  return api.post("/api/endpoints", data);
};

// PUT: Update existing API
export const updateApi = (id, data) => {
  return api.put(`/api/endpoints/${id}`, data);
};

// DELETE: Delete API
export const deleteApi = (id) => {
  return api.delete(`/api/endpoints/${id}`);
};
