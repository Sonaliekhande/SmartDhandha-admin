import React, { useState } from "react";
import { apiClient } from "../lib/apiClient";

const Feedback = () => {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const data = {
      name: e.target.name.value.trim(),
      website: e.target.website.value,
      email: e.target.email.value.trim(),
      mobile: e.target.mobile.value.trim(),
      feedback: e.target.feedback.value.trim(),
    };

    try {
      await apiClient.post("/feedback", data);
      setSubmitted(true);
      e.target.reset();
      setTimeout(() => setSubmitted(false), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to submit your feedback. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#00264B] via-[#0173AE] to-[#B0D6E9] p-6">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-8">
        <h1 className="text-3xl font-bold text-[#00264B] text-center">SmartDhandha</h1>
        <p className="text-gray-500 text-center mt-1">Feedback</p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <input hidden name="website" tabIndex={-1} autoComplete="off" />
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Full Name</label>
            <input
              type="text"
              name="name" maxLength={100}
              placeholder="Enter your full name"
              required
              className="mt-1 w-full border rounded-lg p-2.5 focus:border-[#0173AE] focus:ring-[#0173AE]"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              name="email" maxLength={254}
              placeholder="Enter your email"
              required
              className="mt-1 w-full border rounded-lg p-2.5 focus:border-[#0173AE] focus:ring-[#0173AE]"
            />
          </div>

          {/* Mobile */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Mobile Number</label>
            <input
              type="tel"
              name="mobile" maxLength={20}
              placeholder="Enter your mobile number (optional)"
              className="mt-1 w-full border rounded-lg p-2.5 focus:border-[#0173AE] focus:ring-[#0173AE]"
            />
          </div>

          {/* Feedback */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Feedback</label>
            <textarea
              name="feedback" maxLength={2000}
              placeholder="Share your feedback..."
              required
              rows={4}
              className="mt-1 w-full border rounded-lg p-2.5 focus:border-[#0173AE] focus:ring-[#0173AE]"
            ></textarea>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-gradient-to-r from-[#00264B] via-[#0173AE] to-[#66C6E6] text-white font-semibold py-2.5 rounded-lg shadow hover:opacity-90 transition disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Submitting..." : "Submit"}
          </button>

          {submitted && (
            <p className="text-center text-green-600 font-medium mt-2">
              Feedback submitted successfully!
            </p>
          )}
          {error && (
            <p className="text-center text-red-600 font-medium mt-2">
              {error}
            </p>
          )}
        </form>
      </div>
    </div>
  );
};

export default Feedback;
