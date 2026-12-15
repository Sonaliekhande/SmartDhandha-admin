import { apiClient } from "../lib/apiClient";

export const getProfile = async () => (await apiClient.get("/profile")).data;

export const getDashboardStats = async () =>
  (await apiClient.get("/dashboard/stats")).data;

export const getSalesChartData = async () =>
  (await apiClient.get("/dashboard/sales-chart")).data;

export const getRecentActivity = async () =>
  (await apiClient.get("/dashboard/recent-activity")).data;

export const getLowStockItems = async () =>
  (await apiClient.get("/dashboard/low-stock")).data;

export const getTopSellingProducts = async () =>
  (await apiClient.get("/dashboard/top-selling-products")).data;

export const getIncomeVsExpenseChartData = async () =>
  (await apiClient.get("/dashboard/income-expense-chart")).data;
