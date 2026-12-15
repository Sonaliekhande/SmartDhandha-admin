/** @vitest-environment jsdom */
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { registerUser } from "../services/authService";
import Register from "./Register";

vi.mock("../services/authService", () => ({
  registerUser: vi.fn(),
}));

const pendingMessage =
  "Registration successful! Your account is pending admin approval. You will be able to log in after your account is approved.";

const renderRegistrationPage = () =>
  render(
    <MemoryRouter initialEntries={["/register"]}>
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<div>Login page</div>} />
        <Route path="/dashboard" element={<div>Dashboard</div>} />
      </Routes>
    </MemoryRouter>
  );

const fillForm = () => {
  const fields = {
    "Full Name": "Pending User",
    "Business Name": "Test Business",
    "Email Address": "pending@example.com",
    "10-digit Mobile Number": "1234567890",
    Password: "abcdef1!",
    "Confirm Password": "abcdef1!",
  };

  for (const [placeholder, value] of Object.entries(fields)) {
    fireEvent.change(screen.getByPlaceholderText(placeholder), {
      target: { value },
    });
  }
};

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  localStorage.clear();
});

describe("pending registration", () => {
  it("shows approval confirmation and login navigation without storing a token or redirecting", async () => {
    registerUser.mockResolvedValue({ message: pendingMessage, token: "unexpected-token" });
    const setItem = vi.spyOn(Storage.prototype, "setItem");
    renderRegistrationPage();
    fillForm();

    fireEvent.submit(screen.getByPlaceholderText("Full Name").closest("form"));

    expect(await screen.findByText(pendingMessage)).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe(pendingMessage);
    expect(screen.queryByPlaceholderText("Password")).toBeNull();
    expect(screen.queryByRole("button", { name: "Create Account" })).toBeNull();
    expect(screen.queryByText("Dashboard")).toBeNull();
    expect(setItem).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("link", { name: "Go to Login" }));
    expect(await screen.findByText("Login page")).toBeTruthy();
  });

  it("ignores duplicate submissions while the request is pending", async () => {
    let resolveRegistration;
    registerUser.mockReturnValue(
      new Promise((resolve) => {
        resolveRegistration = resolve;
      })
    );
    renderRegistrationPage();
    fillForm();
    const form = screen.getByPlaceholderText("Full Name").closest("form");

    fireEvent.submit(form);
    fireEvent.submit(form);

    await waitFor(() => expect(registerUser).toHaveBeenCalledTimes(1));
    resolveRegistration({ message: pendingMessage });
    expect(await screen.findByText(pendingMessage)).toBeTruthy();
  });
});

it.each([
  ["mobile","123456789","Mobile number must be exactly 10 digits."],
  ["mobile","12345678901","Mobile number must be exactly 10 digits."],
  ["mobile","123456789a","Mobile number must be exactly 10 digits."],
  ["mobile","123456789!","Mobile number must be exactly 10 digits."],
  ["mobile","123456789 ","Mobile number must be exactly 10 digits."],
  ["mobile"," 1234567890","Mobile number must be exactly 10 digits."],
  ["email","bad@.com","Enter a valid email address."],
  ["password","abcdefgh!","Include a number (0-9)."],
  ["password","abcdefgh1","Include a special character (@#$%&*!)."],
  ["password","1234567!","Include a letter (A-Z or a-z)."],
  ["password","ab1!","Use at least 8 characters."],
  ["confirmPassword","Abcdef1!","Passwords do not match."]
])("blocks invalid %s (%#)", (field, value, message) => {
  renderRegistrationPage();
  fillForm();
  const input = document.querySelector('[name="' + field + '"]');
  if (field === "mobile") fireEvent.change(input, { target: { value: "" } });
  fireEvent.change(input, { target: { value } });
  expect(screen.getByText(message)).toBeTruthy();
  expect(screen.getByRole("button", { name: "Create Account" }).disabled).toBe(true);
  fireEvent.submit(input.form);
  expect(registerUser).not.toHaveBeenCalled();
});

it("keeps ten digits when typing an eleventh", () => {
  renderRegistrationPage();
  fillForm();
  const mobile = screen.getByPlaceholderText("10-digit Mobile Number");
  fireEvent.change(mobile, { target: { value: "12345678901" } });
  expect(mobile.value).toBe("1234567890");
});

it("normalizes email, sends confirmation and clears duplicate feedback on edit", async () => {
  const message = "This email address is already registered.";
  registerUser.mockRejectedValueOnce({ response: { data: { field: "email", message } } });
  renderRegistrationPage();
  fillForm();
  const email = screen.getByPlaceholderText("Email Address");
  fireEvent.change(email, { target: { value: " Owner@Example.COM " } });
  const button = screen.getByRole("button", { name: "Create Account" });
  fireEvent.click(button);
  expect(await screen.findByText(message)).toBeTruthy();
  expect(registerUser).toHaveBeenCalledWith(expect.objectContaining({
    email: "owner@example.com", confirmPassword: "abcdef1!",
  }));
  expect(button.disabled).toBe(true);
  fireEvent.change(email, { target: { value: "other@example.com" } });
  expect(button.disabled).toBe(false);
});
