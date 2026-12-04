import apiClient from "./client";

export const getWorkEntries = (start, end) => {
  const params = {};
  if (start) params.start = start;
  if (end) params.end = end;
  return apiClient.get("/work-entries", { params }).then((r) => r.data);
};
export const createWorkEntry = (data) => apiClient.post("/work-entries", data).then((r) => r.data);
export const updateWorkEntry = (id, data) => apiClient.put(`/work-entries/${id}`, data).then((r) => r.data);
export const deleteWorkEntry = (id) => apiClient.delete(`/work-entries/${id}`);
