"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { Logo } from "@/components/Logo";

export default function RegisterPage() {
  // Keep what the user types in the three fields.
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // Keep an error message to show if register fails.
  const [error, setError] = useState("");
  // Used to move the user to another page after register.
  const router = useRouter();

  // Runs when the form is submitted.
  async function handleSubmit(e: React.FormEvent) {
    // Stop the browser from reloading the page.
    e.preventDefault();
    // Clear any old error.
    setError("");

    try {
      // Ask the API to create the account.
      const data = await api("/register", "POST", { name, email, password });
      // Save the token so later requests can use it.
      localStorage.setItem("token", data.token);
      // Go to the dashboard.
      router.push("/dashboard");
    } catch (err) {
      // Show the error message from the API.
      setError(err instanceof Error ? err.message : "Register failed");
    }
  }

  return (
    <div className="auth-shell">
      <aside className="auth-art"><Logo size={44} /><p className="eyebrow text-sky-400" style={{ marginTop: 16 }}>WorkSphere</p><h1>Build momentum together.</h1><p>Start a shared space where every task has a home and every team member knows what matters.</p></aside><div className="auth-form-wrap"><main className="auth-card app-panel">
        <p className="eyebrow">Start here</p><h1 className="page-title text-3xl">Create account</h1>

        {/* Show the error if there is one. */}
        {error && (
          <p className="mt-4 rounded-xl border border-sky-400/30 bg-blue-950/70 px-4 py-3 text-sm leading-5 text-sky-100">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Name field. */}
          <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="field"
          />
          {/* Email field. */}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="field"
          />
          {/* Password field; the API needs at least 8 characters. */}
          <input
            type="password"
            placeholder="Password (8+ characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            className="field"
          />
          {/* Submit button. */}
          <button
            type="submit"
            className="btn btn-primary w-full"
          >
            Create account
          </button>
        </form>

        {/* Link to the login page for existing users. */}
        <p className="mt-4 text-center text-sm text-slate-300">
          Already have an account?{" "}
          <Link href="/login" className="text-slate-50 underline decoration-sky-400 underline-offset-4 hover:text-sky-300">
            Log in
          </Link>
        </p>
      </main></div>
    </div>
  );
}
