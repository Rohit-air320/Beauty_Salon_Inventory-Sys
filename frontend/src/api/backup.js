import apiClient from "./client";

export const exportData = () => apiClient.get("/export").then((r) => r.data);
export const restoreData = (data) => apiClient.post("/restore", data).then((r) => r.data);
