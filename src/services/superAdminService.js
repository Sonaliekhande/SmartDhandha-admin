import { apiClient } from "../lib/apiClient";

/**
 * Fetches the system-wide stats from the backend
 */
export const getSystemStats = async () => {
  const response = await apiClient.get("/superadmin/stats");
  return response.data;
};

/**
 * Fetches all users from the backend
 */
export const getAllUsers = async () => {
  const response = await apiClient.get("/superadmin/users");
  return response.data;
};

/**
 * Deletes a user by ID
 */
export const deleteUser = async (userId) => {
  const response = await apiClient.delete(`/superadmin/users/${userId}`);
  return response.data;
};

export const approveUser = async (userId) => {
  const response = await apiClient.patch(`/superadmin/users/${userId}/approve`, {});
  return response.data;
};

/**
 * Updates the superadmin's own settings
 */
export const updateMySettings = async (settingsData) => {
  const response = await apiClient.patch("/superadmin/settings", settingsData);
  return response.data;
};
// Bundle all functions into a single service object
const superAdminService = {
  getSystemStats,
  getAllUsers,
  deleteUser,
  approveUser,
  updateMySettings,
};

export default superAdminService;