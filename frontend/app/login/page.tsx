"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { api } from "@/lib/api";
import ExploreLiveProjectButton from "@/components/ExploreLiveProjectButton";
import { Logo } from "@/components/Logo";

// The login form. Split out so it can sit inside a Suspense boundary.
function LoginForm() {
  // Keep what the user types in the two fields.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // Read the URL query, like /login?expired=1.
  const searchParams = useSearchParams();
  // If we were sent here because the token died, start with a helpful message.
  const [error, setError] = useState(
    searchParams.get("expired") ? "Your session expired. Please log in again." : ""
  );
  // Used to move the user to another page after login.
  const router = useRouter();

  // Runs when the form is submitted.
  async function handleSubmit(e: React.FormEvent) {
    // Stop the browser from reloading the page.
    e.preventDefault();
    // Clear any old error.
    setError("");

    try {
      // Ask the API to log us in.
      const data = await api("/login", "POST", { email, password });
      // Save the token so later requests can use it.
      localStorage.setItem("token", data.token);
      // Go to the dashboard.
      router.push("/dashboard");
    } catch (err) {
      // Show the error message from the API.
      setError(err instanceof Error ? err.message : "Login failed");
    }
  }

  return (
    <main className="auth-card app-panel">
      <p className="eyebrow">Welcome back</p><h1 className="page-title text-3xl">Log in</h1>

      {/* Show the error if there is one. */}
      {error && (
        <p className="mt-4 rounded-xl border border-sky-400/30 bg-blue-950/70 px-4 py-3 text-sm leading-5 text-sky-100">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Email field. */}
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="field"
        />
        {/* Password field. */}
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="field"
        />
        {/* Submit button. */}
        <button
          type="submit"
          className="btn btn-primary w-full"
        >
          Log in
        </button>
      </form>

      {/* One-click entry to the live project, no account needed. */}
      <div className="mt-6 border-t border-white/10 pt-6">
        <ExploreLiveProjectButton showCaption />
      </div>

      {/* Link to the register page for new users. */}
      <p className="mt-4 text-center text-sm text-slate-300">
        No account?{" "}
        <Link href="/register" className="text-slate-50 underline decoration-sky-400 underline-offset-4 hover:text-sky-300">
          Register
        </Link>
      </p>
    </main>
  );
}

// The page itself just centers the form and gives it a Suspense boundary,
// because useSearchParams needs one.
export default function LoginPage() {
  return (
    <div className="auth-shell">
      <aside className="auth-art"><Logo size={44} /><p className="eyebrow text-sky-400" style={{ marginTop: 16 }}>WorkSphere</p><h1>Make work feel lighter.</h1><p>Bring projects, tasks, and teams into one calm command center.</p></aside><div className="auth-form-wrap">
      <Suspense fallback={<main className="w-full max-w-sm p-6 text-sm text-slate-300">Loading…</main>}>
        <LoginForm />
      </Suspense></div>
    </div>
  );
}
