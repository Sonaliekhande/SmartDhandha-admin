import { afterEach, describe, expect, it, vi } from "vitest";
import { API_BASE_URL, apiClient, setToken, currentToken, closeSession } from "./apiClient";

afterEach(() => {
  if (currentToken()) setToken(null);
  vi.unstubAllGlobals();
});

describe("shared API client", () => {
  it("uses the configured base URL, with localhost as the development default", () => {
    expect(apiClient.defaults.baseURL).toBe(API_BASE_URL);
    const parsedBaseURL = new URL(API_BASE_URL);
    expect(parsedBaseURL.pathname.replace(/\/+$/, "")).toMatch(/\/api$/);
  });

  it("attaches the in-memory bearer token to requests", async () => {
    vi.stubGlobal("localStorage", {
      setItem: vi.fn(), removeItem: vi.fn(),
    });
    setToken("test-token");
    expect(localStorage.setItem).not.toHaveBeenCalledWith(expect.anything(), "test-token");

    const response = await apiClient.get("/profile", {
      adapter: async (config) => ({
        config,
        data: {},
        headers: {},
        status: 200,
        statusText: "OK",
      }),
    });

    expect(response.config.headers.Authorization).toBe("Bearer test-token");
  });
});

it("renews once for concurrent unauthorized responses and clears local access on logout", async () => {
  vi.stubGlobal("localStorage", { setItem: vi.fn(), removeItem: vi.fn() });
  const original = apiClient.defaults.adapter;
  let renewals = 0;
  apiClient.defaults.adapter = async config => {
    if (config.url.startsWith("/auth/")) {
      expect(config.withCredentials).toBe(true);
      expect(config.headers["X-SD-Session"]).toBe("1");
      if (config.url === "/auth/refresh") renewals++;
      return { config, status: 200, data: { token: "new" } };
    }
    if (config.headers.Authorization !== "Bearer new") {
      throw Object.assign(new Error("expired"), { config, response: { status: 401 } });
    }
    return { config, status: 200 };
  };
  try {
    setToken("expired");
    await Promise.all([apiClient.get("/profile"), apiClient.get("/dashboard")]);
    expect(renewals).toBe(1);
    await closeSession();
    expect(currentToken()).toBeNull();
  } finally {
    apiClient.defaults.adapter = original;
  }
});
