import { apiClient } from "../lib/apiClient";

// All report API calls using /api/report prefix
export const getInvoicesReport = async () => {
  const { data } = await apiClient.get('/report/invoices');
  return data;
};

export const getProductsReport = async () => {
  const { data } = await apiClient.get('/report/products');
  return data;
};

export const getCashflowsReport = async () => {
  const { data } = await apiClient.get('/report/cashflows');
  return data;
};

export const getLedgerReport = async () => {
  const { data } = await apiClient.get('/report/ledger');
  return data;
};