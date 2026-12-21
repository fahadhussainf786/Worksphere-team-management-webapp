"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { api } from "@/lib/api";
import { ProjectTile } from "@/components/Logo";

// The shape of one workspace in the list.
type Workspace = { id: number; name: string; slug: string; role: string; stats?: Stats };
type Stats = { projects: number; tasks: number; open_tasks: number; completed_tasks: number };

export default function DashboardPage() {
  // Keep the user's workspaces here.
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  // Keep the name typed in the "new workspace" box.
  const [newName, setNewName] = useState("");
  // Keep an error message to show if something fails.
  const [error, setError] = useState("");
  const [stats, setStats] = useState<Stats | null>(null);

  // Load the user's workspaces from the API.
  const loadWorkspaces = useCallback(async () => {
    try {
      // Ask the API for the workspaces we belong to.
      const data = await api("/workspaces");
      // Save the list so we can draw the cards.
      setWorkspaces(data.workspaces);
      setStats(data.workspaces[0]?.stats ?? null);
    } catch (err) {
      // Show the error message from the API.
      setError(err instanceof Error ? err.message : "Could not load workspaces");
    }
  }, []);

  // Run loadWorkspaces once when the page opens.
  useEffect(() => {
    loadWorkspaces();
  }, [loadWorkspaces]);

  // Runs when the "Create" form is submitted.
  async function handleCreate(e: React.FormEvent) {
    // Stop the browser from reloading the page.
    e.preventDefault();
    // Clear any old error.
    setError("");

    try {
      // Ask the API to create the workspace.
      await api("/workspaces", "POST", { name: newName });
      // Empty the input box.
      setNewName("");
      // Reload the list so the new workspace shows up.
      loadWorkspaces();
    } catch (err) {
      // Show the error message from the API.
      setError(err instanceof Error ? err.message : "Could not create workspace");
    }
  }

  return (
    <div className="app-shell flex">
      {/* Left sidebar, shared with the other pages. */}
      <Sidebar/>
    
      {/* Main area: create form and workspace cards. */}
      <main className="app-main fade-up">
        <header className="topbar"><div><p className="eyebrow">Today in WorkSphere</p>
        <h1 className="page-title">Your command center</h1>
        <p className="page-subtitle">A clear view of the teams and work moving forward.</p>
        </div> 
       <button className="btn btn-primary" onClick={() => document.querySelector<HTMLInputElement>("#new-workspace")?.focus()}>+ New workspace</button></header>

        {stats && (
          <div className="kpi-grid">
            {Object.entries(stats).map(([label, value]) => (
              <div key={label} className="app-panel kpi-card">
                <p className="kpi-label">{label.replaceAll("_", " ")}</p><p className="kpi-value">{value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Show the error if there is one. */}
        {error && (
          <p className="form-error">
            {error}
          </p>
        )}

        {/* Create form. */}
        <form onSubmit={handleCreate} className="app-panel create-form flex flex-nowrap items-center gap-2 p-2">
          {/* Name input. */}
          <input
            id="new-workspace" value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New workspace name"
            required
            className="field min-w-0 flex-1"
          />
          {/* Create button. */}
          <button
            type="submit"
            className="btn btn-primary shrink-0"
          >
            Create
          </button>
        </form>

        {/* Grid of workspace cards, each a link into that workspace. */}
        <section className="page-section"><div className="section-head"><p className="e">Your spaces</p><div className="section-title-row"><h2 className="section-title">Workspaces</h2><span className="pill pill-teal">{workspaces.length} active</span></div></div><div className="workspace-grid">
          {workspaces.map((w) => (
            <Link
              key={w.id}
              href={`/workspace/${w.id}`}
              className="workspace-card"
              onMouseEnter={() => { api(`/workspaces/${w.id}/projects`).catch(() => {}); }}
            >
              {/* Compact row: small tile, title + slug, role pill. */}
              <span className="card-row">
                <ProjectTile name={w.name} />
                <span className="min-w-0 flex-1">
                  <h3 className="card-title">{w.name}</h3>
                  <p className="card-meta">{w.slug}</p>
                </span>
                {/* Role badge. */}
                <span className="pill pill-amber shrink-0">{w.role}</span>
              </span>
            </Link>
          ))}
        </div></section>

        {/* Friendly empty state. */}
        {workspaces.length === 0 && (
          <p className="app-panel empty-state">
            You have no workspaces yet. Create one above to get started.
          </p>
        )}
      </main>
    </div>
  );
}
