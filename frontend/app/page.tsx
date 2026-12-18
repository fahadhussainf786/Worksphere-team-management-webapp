"use client";

import Link from "next/link";
import { useEffect } from "react";
import ExploreLiveProjectButton from "@/components/ExploreLiveProjectButton";

// Features shown on the landing page. Every one of these exists
// in the product today — boards, roles, comments, dashboard, plans.
const FEATURES = [
  {
    title: "Boards that match your workflow",
    body: "Every project starts with To-do, In Progress, On Hold, In Review, Completed and Cancelled columns. Drag tasks as work moves, set priorities, due dates and assignees.",
  },
  {
    title: "Workspaces for every team",
    body: "Each team gets its own workspace with its own projects and members. Invite people by email and give them the right role — owner, project manager, member or client.",
  },
  {
    title: "Comments, activity and notifications",
    body: "Discuss a task where it lives, follow everything that changes in the workspace activity feed, and get notified when something needs your attention.",
  },
  {
    title: "A dashboard that shows progress",
    body: "See projects, open tasks and completed work across the workspace at a glance, so standups start with facts instead of status chasing.",
  },
];

// The public landing page: what WorkSphere is, and one click into
// the live project with no signup.
export default function Home() {
  // Quietly ping the API health endpoint when the page loads.
  // On a free backend that sleeps when idle, this wakes it up in
  // the background while the visitor reads, so "Explore live
  // project" feels instant. Fire-and-forget: no UI effect, and
  // errors are ignored on purpose.
  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/health`).catch(() => {});
  }, []);

  return (
    <div className="app-shell">
      <main className="mx-auto w-full max-w-5xl px-6 py-16">
        {/* Top bar: brand on the left, account links on the right. */}
        <header className="flex items-center justify-between">
          <p className="text-lg font-black tracking-tight">WorkSphere</p>
          <nav className="flex items-center gap-3 text-sm">
            <Link href="/login" className="btn btn-quiet">
              Log in
            </Link>
            <Link href="/register" className="btn btn-quiet">
              Create free account
            </Link>
          </nav>
        </header>

        {/* Hero: headline, one-line pitch, and the way in. */}
        <section className="fade-up mt-20 max-w-2xl">
          <p className="eyebrow">Project &amp; task management</p>
          <h1 className="page-title">Make work feel lighter.</h1>
          <p className="page-subtitle">
            WorkSphere brings your team&apos;s projects, tasks and conversations
            into one calm command center — so everyone knows what is happening,
            what is next, and who owns it.
          </p>

          {/* Primary action: straight into the live project.
              Secondary action: create a real account. */}
          <div className="mt-8 flex flex-wrap items-start gap-4">
            <ExploreLiveProjectButton showCaption className="w-56" />
            <Link href="/register" className="btn btn-quiet w-56">
              Create free account
            </Link>
          </div>
        </section>

        {/* Feature list. */}
        <section className="mt-20 grid gap-4 sm:grid-cols-2">
          {FEATURES.map((feature) => (
            <article key={feature.title} className="app-panel p-6">
              <h2 className="text-base font-extrabold tracking-tight">{feature.title}</h2>
              <p className="mt-2 text-sm leading-6 text-zinc-500">{feature.body}</p>
            </article>
          ))}
        </section>

        {/* Closing line with the account links again. */}
        <footer className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200 pt-8 text-sm text-zinc-500">
          <p>WorkSphere — projects, tasks and teams in one place.</p>
          <p>
            Already have an account?{" "}
            <Link href="/login" className="font-bold text-zinc-900 underline">
              Log in
            </Link>
          </p>
        </footer>
      </main>
    </div>
  );
}
