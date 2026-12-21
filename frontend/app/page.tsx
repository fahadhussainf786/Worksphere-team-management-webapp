"use client";

import Link from "next/link";
import { useEffect } from "react";
import ExploreLiveProjectButton from "@/components/ExploreLiveProjectButton";
import LandingGlow from "@/components/LandingGlow";
import { Logo } from "@/components/Logo";
import Reveal from "@/components/Reveal";
import { API_URL } from "@/lib/api";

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
    fetch(`${API_URL}/api/v1/health`).catch(() => {});
  }, []);

  return (
    <div className="app-shell landing-shell">
      {/* One soft glow behind the hero, drifting slowly with
          the mouse. Restraint is the premium look here. */}
      <LandingGlow />
      <main className="relative z-10 mx-auto w-full max-w-5xl px-6 py-16">
        {/* Top bar: brand on the left, account links on the right. */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <p className="brand" style={{ padding: 0 }}><Logo size={38} /> WorkSphere</p>
          <nav className="flex flex-wrap items-center gap-3 text-sm">
            <Link href="/login" className="btn btn-quiet">
              Log in
            </Link>
            <Link href="/register" className="btn btn-quiet">
              Create free account
            </Link>
          </nav>
        </header>

        {/* Hero: headline, one-line pitch, and the way in. */}
        <section className="mt-24 max-w-3xl">
          <p className="eyebrow fade-up">Project &amp; task management</p>
          <h1 className="page-title serif-headline fade-up d1" style={{ fontSize: "clamp(48px, 8vw, 88px)", lineHeight: 0.98 }}>
            Make work feel <span className="serif-accent">lighter.</span>
          </h1>
          <p className="page-subtitle fade-up d2" style={{ fontSize: 17, lineHeight: 1.7 }}>
            WorkSphere brings your team&apos;s projects, tasks and conversations
            into one calm command center — so everyone knows what is happening,
            what is next, and who owns it.
          </p>

          {/* Primary action: straight into the live project.
              Secondary action: create a real account. */}
          <div className="fade-up d3 mt-10 flex flex-wrap items-start gap-4">
            <ExploreLiveProjectButton showCaption className="w-56" />
            <Link href="/register" className="btn btn-quiet w-56">
              Create free account
            </Link>
          </div>
        </section>

        {/* Feature list. */}
        <section className="mt-20 grid gap-4 sm:grid-cols-2">
          {FEATURES.map((feature, index) => (
            <Reveal key={feature.title} delay={index * 90}>
              <article className="app-panel workspace-card h-full">
                <p className="eyebrow">0{index + 1}</p>
                <h2 className="mt-3 text-lg font-extrabold tracking-tight">{feature.title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-300">{feature.body}</p>
              </article>
            </Reveal>
          ))}
        </section>

        {/* Closing line with the account links again. */}
        <footer className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-8 text-sm text-slate-500">
          <p>WorkSphere — projects, tasks and teams in one place.</p>
          <p>
            Already have an account?{" "}
            <Link href="/login" className="font-bold text-slate-50 underline decoration-sky-400 underline-offset-4 hover:text-sky-300">
              Log in
            </Link>
          </p>
        </footer>
      </main>
    </div>
  );
}
