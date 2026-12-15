import { apiClient } from "../lib/apiClient";

const createIdempotencyKey = () =>
  globalThis.crypto?.randomUUID?.() ||
  `${Date.now()}-${Math.random().toString(36).slice(2, 18)}`;

/**
 * Generic GET function
 * @param {string} endpoint 
 */
export const get = async (endpoint) => {
  const { data } = await apiClient.get(`/${endpoint}`);
  return data;
};

/**
 * Generic POST function
 * @param {string} endpoint - The specific API endpoint (e.g., 'inventory/products')
 * @param {object} bodyData - The data object to send in the request body
 */
export const post = async (endpoint, bodyData) => {
  const { data } = await apiClient.post(`/${endpoint}`, bodyData);
  return data;
};

/**
 * Generic PUT function (assumes endpoint includes ID like /products/:id)
 * @param {string} endpoint - The specific API endpoint (e.g., 'inventory/products')
 * @param {object} bodyData - The data object to send, MUST include 'id' property
 */
export const put = async (endpoint, bodyData) => {
    if (!bodyData.id) {
        throw new Error("ID is required for PUT requests in bodyData");
    }
    const { id, ...updateData } = bodyData;
    const { data } = await apiClient.put(`/${endpoint}/${id}`, updateData);
    return data;
};


/**
 * Generic DELETE function
 * @param {string} endpoint - The specific API endpoint (e.g., 'inventory/products')
 * @param {string} id - The ID of the item to delete
 */
export const deleteItem = async (endpoint, id) => {
  const { data } = await apiClient.delete(`/${endpoint}/${id}`, {
    headers: { "Idempotency-Key": createIdempotencyKey() },
  });
  return data;
};

/**
 * Specific function for posting invoices, as it uses a dedicated route
 * @param {object} invoiceData - The invoice data object
 */
export const postInvoice = async (invoiceData) => {
  // Assuming your invoice route is /api/inventory/invoices
  const { data } = await apiClient.post('/inventory/invoices', invoiceData, {
    headers: { "Idempotency-Key": createIdempotencyKey() },
  });
  return data;
};

/**
 * NEW: Records a payment for a specific invoice.
 * @param {string} invoiceId - The ID of the invoice to pay against.
 * @param {object} paymentData - The payment details (amount, date, etc.).
 */
export const recordPayment = async (invoiceId, paymentData) => {
  const { data } = await apiClient.post(`/inventory/invoices/${invoiceId}/payments`, paymentData, {
    headers: { "Idempotency-Key": createIdempotencyKey() },
  });
  return data;
};