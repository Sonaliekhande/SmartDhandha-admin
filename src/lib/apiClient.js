import axios from "axios";

const configuredBaseURL = import.meta.env.VITE_API_BASE_URL?.trim();
const defaultBaseURL = import.meta.env.DEV
  ? "http://localhost:5000/api"
  : "";
const baseURL = (configuredBaseURL || defaultBaseURL).replace(/\/+$/, "");

if (!baseURL) {
  throw new Error("VITE_API_BASE_URL must be configured for production.");
}

let parsedBaseURL;
try {
  parsedBaseURL = new URL(baseURL);
} catch {
  throw new Error("VITE_API_BASE_URL must be a valid absolute URL.");
}

if (!["http:", "https:"].includes(parsedBaseURL.protocol)) {
  throw new Error("VITE_API_BASE_URL must use HTTP or HTTPS.");
}

if (import.meta.env.PROD && parsedBaseURL.protocol !== "https:") {
  throw new Error("VITE_API_BASE_URL must use HTTPS in production.");
}

if (parsedBaseURL.username || parsedBaseURL.password) {
  throw new Error("VITE_API_BASE_URL must not contain credentials.");
}

if (parsedBaseURL.search || parsedBaseURL.hash) {
  throw new Error("VITE_API_BASE_URL must not contain a query string or fragment.");
}

if (!parsedBaseURL.pathname.replace(/\/+$/, "").endsWith("/api")) {
  throw new Error("VITE_API_BASE_URL must include the backend /api path.");
}

export const API_BASE_URL = baseURL;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

let accessToken = null;
let refreshing;
let generation = 0;
const sessionOptions = { withCredentials: true, headers: { "X-SD-Session": "1" } };

export const currentToken = () => accessToken;
export function setToken(token) {
  generation++;
  accessToken = token;
  if (token) localStorage.setItem("sdSession", "active");
  else localStorage.removeItem("sdSession");
}

// Serialize cookie rotation between tabs when the browser supports Web Locks.
function rotateCookie() {
  const request = () => apiClient.post("/auth/refresh", {}, sessionOptions);
  return globalThis.navigator?.locks?.request
    ? navigator.locks.request("sd-refresh", request)
    : request();
}

export function refreshSession() {
  if (!refreshing) {
    const started = generation;
    refreshing = rotateCookie()
      .then(({ data }) => {
        if (generation === started) setToken(data.token);
        return accessToken;
      })
      .catch(error => {
        if (generation === started && error.response?.status === 401) {
          setToken(null);
          window.dispatchEvent(new Event("session-ended"));
        }
        throw error;
      })
      .finally(() => { refreshing = null; });
  }
  return refreshing;
}

export async function closeSession() {
  setToken(null);
  await refreshing?.catch(() => {});
  await apiClient.post("/auth/logout", {}, sessionOptions);
}

apiClient.interceptors.request.use(request => {
  if (request.url === "/auth/login") {
    request.withCredentials = true;
    request.headers["X-SD-Session"] = "1";
  } else if (accessToken && !request.url.startsWith("/auth/")) {
    request.headers.Authorization = "Bearer " + accessToken;
  }
  return request;
});

apiClient.interceptors.response.use(undefined, async error => {
  const config = error.config;
  if (error.response?.status !== 401 || !accessToken || !config?.headers.Authorization || config.retried) throw error;
  config.retried = true;
  if (config.headers.Authorization === "Bearer " + accessToken) await refreshSession();
  if (!accessToken) throw error;
  return apiClient(config);
});
