import { apiClient, currentToken, setToken, closeSession } from "../lib/apiClient";

export const registerUser = async (userData) => {
  const { data } = await apiClient.post("/auth/register", userData);
  return data;
};

export const loginUser = async (credentials) => {
  const { data } = await apiClient.post("/auth/login", credentials);

  if (data.token) {
    setToken(data.token);
  }

  return data;
};

export const logoutUser = closeSession;
export const getToken = currentToken;
export const isAuthenticated = () => Boolean(currentToken());

export const forgotPassword = async (email) => {
  const { data } = await apiClient.post("/auth/forgot-password", { email });
  return data;
};

export const verifyOTP = async (email, otp) => {
  const { data } = await apiClient.post("/auth/verify-otp", {
    email,
    otp,
  });
  return data;
};

export const resetPassword = async (email, otp, newPassword) => {
  const { data } = await apiClient.post("/auth/reset-password", { email, otp, newPassword });
  return data;
};