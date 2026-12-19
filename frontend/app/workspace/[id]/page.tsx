"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { api } from "@/lib/api";
import { coverGradient } from "@/lib/covers";

// One project (board) as the API returns it.
type Project = { id: number; name: string; workspace_id: number; background?: string; lists_count?: number; cards_count?: number };

// The page content. Split out so it can sit inside a Suspense boundary.
function WorkspaceContent() {
  // Read the workspace id from the URL, like /workspace/3.
  const params = useParams<{ id: string }>();
  // Keep the projects (boards) of this workspace.
  const [projects, setProjects] = useState<Project[]>([]);
  // Keep the name typed in the "new project" box.
  const [newName, setNewName] = useState("");
  // Keep an error message to show if something fails.
  const [error, setError] = useState("");

  // Load this workspace's projects from the API.
  const loadProjects = useCallback(async () => {
    try {
      // Ask the API for the projects inside this workspace.
      const data = await api(`/workspaces/${params.id}/projects`);
      // Save them so we can show the cards.
      setProjects(data.projects);
    } catch (err) {
      // Show the error message from the API (for example 403 if not a member).
      setError(err instanceof Error ? err.message : "Could not load projects");
    }
  }, [params.id]);

  // Run loadProjects once when the page opens.
  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  // Runs when the "new project" form is submitted.
  async function handleCreate(e: React.FormEvent) {
    // Stop the browser from reloading the page.
    e.preventDefault();
    // Clear any old error.
    setError("");

    try {
      // Ask the API to create the project inside this workspace.
      await api(`/workspaces/${params.id}/projects`, "POST", { name: newName });
      // Empty the input box.
      setNewName("");
      // Reload the list so the new project shows up.
      loadProjects();
    } catch (err) {
      // Show the error message from the API.
      setError(err instanceof Error ? err.message : "Could not create project");
    }
  }

  return (
    <div className="app-shell flex">
      {/* Left sidebar. */}
      <Sidebar />

      {/* Main area: create form and project cards. */}
      <main className="app-main fade-up">
        <header className="topbar"><div><p className="eyebrow">Workspace</p><h1 className="page-title">Projects</h1><p className="page-subtitle">Turn plans into visible, moving work.</p></div><span className="pill pill-teal">{projects.length} boards</span></header>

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
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New project name"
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

        {/* Grid of project cards, each a link to the board. */}
        <div className="workspace-grid mt-8">
          {projects.map((p) => (
            <Link
              key={p.id}
              href={`/project/${p.id}`}
              className="board-tile"
              onMouseEnter={() => { api(`/projects/${p.id}`).catch(() => {}); }}
            >
              {/* Trello-style color cover, no logo on the card. */}
              <div className="board-cover" style={{ background: coverGradient(p.name) }} />
              <div className="board-tile-body">
                <h3 className="board-tile-title">{p.name}</h3>
                {/* Meta: list/card counts when the API sends them. */}
                <p className="board-meta">
                  {p.lists_count !== undefined && <span>{p.lists_count} lists</span>}
                  {p.cards_count !== undefined && <><span>·</span><span>{p.cards_count} cards</span></>}
                  <span className="ml-auto text-sky-300">Open board →</span>
                </p>
              </div>
            </Link>
          ))}
        </div>

        {/* Friendly empty state. */}
        {projects.length === 0 && (
          <p className="app-panel empty-state mt-6">
            No projects yet. Create one above to get started.
          </p>
        )}
      </main>
    </div>
  );
}

// The page itself adds a Suspense boundary, because useParams needs one.
export default function WorkspacePage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-slate-300">Loading…</p>}>
      <WorkspaceContent />
    </Suspense>
  );
}
