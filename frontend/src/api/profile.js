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

export const uploadProfileImage = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await apiClient.post("/profile/image", formData);

  return response.data;
};

export const removeProfileImage = async () => {
  const response = await apiClient.delete("/profile/image");
  return response.data;
};

export const getProfileImage = async () => {
  const response = await apiClient.get("/profile/image", {
    responseType: "blob",
  });

  return response.data;
};