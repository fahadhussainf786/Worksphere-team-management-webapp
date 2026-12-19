"use client";
// Allows this page to use browser-side React features.

import { useEffect, useState } from "react";
// Imports React tools for state and loading data.

import Sidebar from "@/components/Sidebar";
// Imports the application sidebar.

import { api } from "@/lib/api";
// Imports the helper used to call the backend.

type Plan = { id: number; name: string; slug: string; price_cents: number };
// Describes the data received for one subscription plan.

type Workspace = { id: number; name: string };
// Describes the data received for one workspace.

export default function SubscriptionPage() {
  // Creates the subscription page component.

  const [plans, setPlans] = useState<Plan[]>([]);
  // Stores the available subscription plans.

  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  // Stores the selected workspace or no workspace.

  const [message, setMessage] = useState("");
  // Stores a success or error message for the user.

  useEffect(() => {
    // Loads subscription data when the page opens.

    Promise.all([api("/plans"), api("/workspaces")]).then(([p, w]) => {
      // Waits for plans and workspaces to load together.

      setPlans(p.plans);
      // Saves the returned plans in page state.

      setWorkspace(w.workspaces[0] ?? null);
      // Saves the first workspace or null when none exists.
    }).catch(() => setMessage("Could not load subscription"));
    // Shows an error when either request fails.
  }, []);
  // Runs the loading code only once after the page opens.

  async function choose(planId: number) {
    // Saves the selected plan for the current workspace.

    if (!workspace) return;
    // Stops when no workspace is available.

    await api(`/workspaces/${workspace.id}/subscription`, "POST", { plan_id: planId });
    // Sends the selected plan to the backend.

    setMessage("Plan updated");
    // Shows confirmation after the plan is saved.
  }

  return <div className="app-shell flex"><Sidebar/><main className="app-main fade-up">
    {/* Creates the page layout with a sidebar and animated content area. */}

    <p className="eyebrow">Plans for your pace</p>
    {/* Shows the small page introduction. */}

    <h1 className="page-title">Subscription</h1>
    {/* Shows the page title. */}

    <p className="page-subtitle">Choose the amount of room your workspace needs.</p>
    {/* Explains what the user should choose. */}

    {message && <p className="mt-3 text-sm leading-5 text-sky-300">{message}</p>}
    {/* Displays the current success or error message. */}

    <div className="workspace-grid page-section">{plans.map((plan) => <button key={plan.id} onClick={() => choose(plan.id)} className="workspace-card"><span className="block w-full self-start"><span className="pill pill-teal">{plan.slug}</span><h2 className="mt-3 text-lg font-bold leading-7 [overflow-wrap:anywhere]">{plan.name}</h2><p className="mt-2 text-xl font-extrabold leading-7">${plan.price_cents / 100}<span className="text-sm font-normal text-slate-300"> / month</span></p></span></button>)}</div>
    {/* Shows every plan as a clickable subscription card. */}

  </main></div>;
  // Closes the main page layout.
}
// Ends the subscription page component.
