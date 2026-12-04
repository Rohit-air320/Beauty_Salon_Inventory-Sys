import apiClient from "./client";

export const getProfile = async () => {
  const response = await apiClient.get("/profile");
  return response.data;
};

export const updateProfile = async (displayName) => {
  const response = await apiClient.put("/profile", {
    displayName,
  });
  return response.data;
};