import apiClient from "./client";

export const getExpenses = (start, end) => {
  const params = {};
  if (start) params.start = start;
  if (end) params.end = end;
  return apiClient.get("/expenses", { params }).then((r) => r.data);
};
export const createExpense = (data) => apiClient.post("/expenses", data).then((r) => r.data);
export const updateExpense = (id, data) => apiClient.put(`/expenses/${id}`, data).then((r) => r.data);
export const deleteExpense = (id) => apiClient.delete(`/expenses/${id}`);
