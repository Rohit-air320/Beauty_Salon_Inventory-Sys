import apiClient from "./client";

export const login = async (username, password) => {
  const response = await apiClient.post("/auth/login", { username, password });
  return response.data;
};


export const changePassword = async (currentPassword, newPassword) => {
  const response = await apiClient.put("/auth/change-password", {
    currentPassword,
    newPassword,
  });

  return response.data;
};
