import apiClient from "./client";

export const getReportSummary = (start, end) => {
  const params = {};
  if (start) params.start = start;
  if (end) params.end = end;
  return apiClient.get("/reports/summary", { params }).then((r) => r.data);
};
