/** @vitest-environment jsdom */
import { afterEach, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import NotFound from "./NotFound";

afterEach(cleanup);

it.each([["Go home", "/"], ["Log in", "/login"]])(
  "focuses the 404 heading and lets visitors choose %s",
  (label, path) => {
    render(
      <MemoryRouter initialEntries={["/missing/page"]}>
        <Routes>
          <Route path={path} element={<div>Destination</div>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </MemoryRouter>
    );

    expect(document.activeElement).toBe(
      screen.getByRole("heading", { level: 1, name: "404 Page not found" })
    );
    fireEvent.click(screen.getByRole("link", { name: label }));
    expect(screen.getByText("Destination")).toBeTruthy();
  }
);
