import { useState } from "react";
import { apiClient } from "../lib/apiClient";

export default function EmployeeForm() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    try {
      const { data } = await apiClient.post("/profile/employees", Object.fromEntries(new FormData(form)));
      form.reset();
      setMessage(data.message);
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not add employee.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="mt-8 grid gap-4 border-t pt-6">
      <h2 className="text-xl font-semibold">Add employee</h2>
      <p>Employees can view and change business records. Check the email address carefully. The employee uses Forgot password to set up access.</p>
      <label>Full name<input className="block w-full rounded border p-2" name="fullName" required maxLength={100} /></label>
      <label>Email<input className="block w-full rounded border p-2" name="email" type="email" required maxLength={254} /></label>
      <label>Mobile (10 digits)<input className="block w-full rounded border p-2" name="mobile" type="tel" required pattern="[0-9]{10}" /></label>
      <button disabled={busy} className="rounded bg-blue-900 p-3 text-white">{busy ? "Adding..." : "Add employee"}</button>
      <p role="status">{message}</p>
    </form>
  );
}
