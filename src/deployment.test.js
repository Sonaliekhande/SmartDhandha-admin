import { describe, it, expect } from "vitest";
import config from "../vercel.json";

describe("SPA hosting", () => {
  it("serves deep links through the entry point with transport and frame protection", () => {
    expect(config.rewrites).toContainEqual({ source: "/(.*)", destination: "/index.html" });
    const headers = config.headers.find(rule => rule.source === "/(.*)").headers;
    expect(headers).toContainEqual({ key: "X-Frame-Options", value: "DENY" });
    expect(headers).toContainEqual({ key: "Strict-Transport-Security", value: "max-age=31536000" });
  });
});
