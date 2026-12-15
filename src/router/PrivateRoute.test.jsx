/** @vitest-environment jsdom */
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PrivateRoute from "./PrivateRoute";

vi.mock("../context/AuthContext", () => ({
  useAuth: vi.fn(),
}));

const renderDashboardRoute = () =>
  render(
    <MemoryRouter initialEntries={["/dashboard"]}>
      <Routes>
        <Route element={<PrivateRoute />}>
          <Route path="/dashboard" element={<div>Dashboard</div>} />
        </Route>
        <Route path="/login" element={<div>Login page</div>} />
      </Routes>
    </MemoryRouter>
  );

afterEach(() => {
  vi.clearAllMocks();
});

describe("PrivateRoute approval gate", () => {
  it("redirects pending users away from the dashboard", async () => {
    useAuth.mockReturnValue({
      user: { role: "user", isApproved: false },
      loading: false,
    });

    renderDashboardRoute();

    expect(await screen.findByText("Login page")).toBeTruthy();
    expect(screen.queryByText("Dashboard")).toBeNull();
  });

  it("keeps approved users able to access the dashboard", () => {
    useAuth.mockReturnValue({
      user: { role: "user", isApproved: true },
      loading: false,
    });

    renderDashboardRoute();

    expect(screen.getByText("Dashboard")).toBeTruthy();
  });
});
