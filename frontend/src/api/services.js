import apiClient from "./client";

export const getServices = () => apiClient.get("/services").then((r) => r.data);
export const getService = (id) => apiClient.get(`/services/${id}`).then((r) => r.data);
export const createService = (data) => apiClient.post("/services", data).then((r) => r.data);
export const updateService = (id, data) => apiClient.put(`/services/${id}`, data).then((r) => r.data);
export const deleteService = (id) => apiClient.delete(`/services/${id}`);
