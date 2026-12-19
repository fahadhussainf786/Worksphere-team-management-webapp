"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { api } from "@/lib/api";
import { coverGradient } from "@/lib/covers";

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
      <Sidebar />

      {/* Main area: create form and workspace cards. */}
      <main className="app-main fade-up">
        <header className="topbar"><div><p className="eyebrow">Today in WorkSphere</p><h1 className="page-title">Your command center</h1><p className="page-subtitle">A clear view of the teams and work moving forward.</p></div><button className="btn btn-primary" onClick={() => document.querySelector<HTMLInputElement>("#new-workspace")?.focus()}>+ New workspace</button></header>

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
          <p className="mt-4 rounded-lg border border-sky-400/30 bg-blue-950/70 p-3 text-sm text-sky-100">
            {error}
          </p>
        )}

        {/* Create form. */}
        <form onSubmit={handleCreate} className="app-panel mt-6 flex max-w-xl gap-2 p-3">
          {/* Name input. */}
          <input
            id="new-workspace" value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New workspace name"
            required
            className="field flex-1"
          />
          {/* Create button. */}
          <button
            type="submit"
            className="btn btn-primary"
          >
            Create
          </button>
        </form>

        {/* Grid of workspace cards, each a link into that workspace. */}
        <section className="mt-8"><div className="mb-4 flex items-center justify-between"><div><p className="eyebrow">Your spaces</p><h2 className="mt-1 text-xl font-bold">Workspaces</h2></div><span className="pill pill-teal">{workspaces.length} active</span></div><div className="workspace-grid">
          {workspaces.map((w) => (
            <Link
              key={w.id}
              href={`/workspace/${w.id}`}
              className="board-tile"
              onMouseEnter={() => { api(`/workspaces/${w.id}/projects`).catch(() => {}); }}
            >
              {/* Trello-style color cover, no logo on the card. */}
              <div className="board-cover" style={{ background: coverGradient(w.name) }} />
              <div className="board-tile-body">
                <h3 className="board-tile-title">{w.name}</h3>
                {/* Meta: board/task counts and your role. */}
                <p className="board-meta">
                  <span>{w.stats?.projects ?? 0} boards</span>
                  <span>·</span>
                  <span>{w.stats?.tasks ?? 0} tasks</span>
                  <span className="pill pill-amber ml-auto">{w.role}</span>
                </p>
              </div>
            </Link>
          ))}
        </div></section>

        {/* Friendly empty state. */}
        {workspaces.length === 0 && (
          <p className="app-panel empty-state mt-6">
            You have no workspaces yet. Create one above to get started.
          </p>
        )}
      </main>
    </div>
  );
}
