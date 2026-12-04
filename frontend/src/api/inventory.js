import apiClient from "./client";

export const getInventory = () => apiClient.get("/inventory").then((r) => r.data);
export const getLowStock = () => apiClient.get("/inventory/low-stock").then((r) => r.data);
export const createInventoryItem = (data) => apiClient.post("/inventory", data).then((r) => r.data);
export const updateInventoryItem = (id, data) => apiClient.put(`/inventory/${id}`, data).then((r) => r.data);
export const deleteInventoryItem = (id) => apiClient.delete(`/inventory/${id}`);

export const adjustStock = (id, delta, note) =>
  apiClient.post(`/inventory/${id}/adjust`, { delta, note }).then((r) => r.data);
export const getBurnRate = (days = 7) =>
  apiClient.get("/inventory/burn-rate", { params: { days } }).then((r) => r.data);
