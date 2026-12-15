import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const readSource = (relativePath) =>
  readFileSync(new URL(relativePath, import.meta.url), "utf8");

describe("public form API configuration", () => {
  it("uses the shared API client instead of hardcoded Render hosts", () => {
    const contact = readSource("./pages/Contact.jsx");
    const feedback = readSource("./pages/Feedback.jsx");
    const frontendSource = `${contact}\n${feedback}`;

    expect(contact).toContain('apiClient.post("/contact"');
    expect(feedback).toContain('apiClient.post("/feedback"');
    expect(frontendSource).not.toMatch(/onrender\.com/i);
  });

  it("documents the shared API environment variable", () => {
    const example = readSource("../.env.example");
    expect(example).toContain("VITE_API_BASE_URL=");
  });
});
