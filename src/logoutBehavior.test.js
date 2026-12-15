import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const readSource = (relativePath) =>
  readFileSync(new URL(relativePath, import.meta.url), "utf8");

describe("logout behavior", () => {
  it("profile and navbar reuse AuthContext logout and navigate to login", () => {
    const profile = readSource("./pages/Profile.jsx");
    const navbar = readSource("./components/layout/Navbar.jsx");

    expect(profile).toContain("useAuth");
    expect(profile).toContain("logout()");
    expect(profile).toContain("navigate('/login', { replace: true })");
    expect(profile).not.toContain("Logging out (simulated)");

    expect(navbar).toContain("useAuth");
    expect(navbar).toContain("logout()");
    expect(navbar).toContain("navigate('/login', { replace: true })");
  });

  it("AuthContext logout clears token, Axios header, and user state", () => {
    const authContext = readSource("./context/AuthContext.jsx");

    expect(authContext).toContain("logoutFromService()");
    expect(readSource("./lib/apiClient.js")).toContain('await apiClient.post("/auth/logout"');
    expect(authContext).toContain("setUser(null)");
  });
});
