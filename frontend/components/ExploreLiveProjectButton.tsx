"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";

// The "Explore live project" button.
//
// Clicking it asks the API for a demo session (POST /demo-login),
// saves the returned token exactly like a normal login does, and
// sends the visitor to the dashboard. No signup, no password.
//
// Used on the landing page and on the login page. Pass
// showCaption to render the small "Sample workspace" line under it.
export default function ExploreLiveProjectButton({
  showCaption = false,
  className = "",
}: {
  showCaption?: boolean;
  className?: string;
}) {
  // True while the demo login request is in flight.
  const [loading, setLoading] = useState(false);
  // Error message to show if the demo login fails.
  const [error, setError] = useState("");
  // Used to move the visitor into the app after login.
  const router = useRouter();

  // Runs when the button is clicked.
  async function handleClick() {
    // Ignore double-clicks while a request is already running.
    if (loading) return;
    setLoading(true);
    setError("");

    try {
      // Ask the API to sign us in as the demo account.
      const data = await api("/demo-login", "POST");
      // Save the token so later requests can use it (same as login).
      localStorage.setItem("token", data.token);
      // Go straight into the app.
      router.push("/dashboard");
    } catch (err) {
      // Show the error and let the visitor try again.
      setError(err instanceof Error ? err.message : "Could not open the live project. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className={className}>
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className="btn btn-primary w-full disabled:cursor-wait disabled:opacity-70"
      >
        {loading ? "Opening…" : "Explore live project"}
      </button>

      {/* Small reassurance under the button, when asked for. */}
      {showCaption && (
        <p className="mt-2 text-center text-xs text-zinc-500">
          Sample workspace — no signup needed
        </p>
      )}

      {/* Show the error if there is one. */}
      {error && (
        <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
