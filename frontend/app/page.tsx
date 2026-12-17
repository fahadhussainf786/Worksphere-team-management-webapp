"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Health = {
  app: string;
  status: string;
  database: string;
  time: string;
};
// export default function home
export default function Home() {
  const [health, setHealth] = useState<Health | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/health`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(setHealth)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="w-full max-w-sm rounded-xl bg-white p-6 shadow-sm dark:bg-zinc-900">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          WorkSphere
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Backend API status
        </p>

        {error && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
            Cannot reach API: {error}
          </p>
        )}

        {health && (
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-zinc-500 dark:text-zinc-400">App</dt>
              <dd className="font-medium">{health.app}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-500 dark:text-zinc-400">Status</dt>
              <dd className="font-medium text-green-600 dark:text-green-400">
                {health.status}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-500 dark:text-zinc-400">Database</dt>
              <dd
                className={
                  health.database === "connected"
                    ? "font-medium text-green-600 dark:text-green-400"
                    : "font-medium text-red-600 dark:text-red-400"
                }
              >
                {health.database}
              </dd>
            </div>
          </dl>
        )}

        {!health && !error && (
          <p className="mt-4 text-sm text-zinc-500">Checking…</p>
        )}

        {/* Links to the auth pages. */}
        <div className="mt-6 flex gap-3 text-sm">
          <Link href="/login" className="flex-1 rounded-lg bg-zinc-900 px-3 py-2 text-center font-medium text-white dark:bg-zinc-50 dark:text-zinc-900">
            Log in
          </Link>
          <Link href="/register" className="flex-1 rounded-lg border border-zinc-300 px-3 py-2 text-center font-medium dark:border-zinc-700">
            Register
          </Link>
        </div>
      </main>
    </div>
  );
}
