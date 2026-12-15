import { apiClient } from "../lib/apiClient";

// ✅ MATCHES BACKEND: /api/visitor
export const getVisitors = async () => {
  const { data } = await apiClient.get('/visitor');
  return data;
};

export const addVisitor = async (visitorData) => {
  const { data } = await apiClient.post('/visitor', visitorData);
  return data;
};

export const updateVisitor = async (visitorId, payload = {}) => {
  const { data } = await apiClient.put(`/visitor/${visitorId}`, payload);
  return data;
};
