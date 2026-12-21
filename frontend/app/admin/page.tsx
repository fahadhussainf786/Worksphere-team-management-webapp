"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { api } from "@/lib/api";

type Metrics = { users: number; workspaces: number; projects: number; tasks: number };
type Workspace = { id: number; name: string; role: string; projects: number; members: number };
type Project = { id: number; name: string; workspace: string };

export default function AdminPage() {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [scope, setScope] = useState("workspace");
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draftName, setDraftName] = useState("");
  const [error, setError] = useState("");

  // Load counts, workspaces and manageable projects once.
  useEffect(() => {
    api("/admin/overview")
      .then((data) => {
        setMetrics(data.metrics);
        setScope(data.scope);
        setWorkspaces(data.workspaces);
        setProjects(data.projects || []);
      })
      .catch((e) => setError(e.message));
  }, []);

  // Save a new project name, then update the list on screen.
  async function renameProject(id: number) {
    try {
      await api(`/projects/${id}`, "PATCH", { name: draftName.trim() });
      setProjects(projects.map((p) => (p.id === id ? { ...p, name: draftName.trim() } : p)));
      setEditingId(null);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not rename project.");
    }
  }

  // Delete after confirmation, then remove it from the list.
  async function deleteProject(project: Project) {
    if (!window.confirm(`Delete "${project.name}" with all its lists and tasks?`)) return;
    try {
      await api(`/projects/${project.id}`, "DELETE");
      setProjects(projects.filter((p) => p.id !== project.id));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete project.");
    }
  }

  return (
    <div className="app-shell flex">
      <Sidebar />
      <main className="app-main fade-up">
        <header className="topbar">
          <div>
            <p className="eyebrow">{scope === "platform" ? "Platform pulse" : "Workspace control"}</p>
            <h1 className="page-title">Admin overview</h1>
            <p className="page-subtitle">Manage your teams and see the work that needs attention.</p>
          </div>
        </header>
        {error && <p className="form-error">{error}</p>}

        {metrics && (
          <div className="kpi-grid">
            {Object.entries(metrics).map(([name, value]) => (
              <div key={name} className="app-panel kpi-card">
                <p className="kpi-label">{name}</p>
                <p className="kpi-value">{value}</p>
              </div>
            ))}
          </div>
        )}

        <section className="page-section">
          <div className="section-head">
            <p className="eyebrow">Management</p>
            <div className="section-title-row">
              <h2 className="section-title">Your workspaces</h2>
              <span className="pill pill-teal">{workspaces.length} spaces</span>
            </div>
          </div>
          <div className="workspace-grid">
            {workspaces.map((workspace) => (
              <a key={workspace.id} href={`/workspace/${workspace.id}`} className="workspace-card">
                <span className="card-row">
                  <span className="min-w-0 flex-1">
                    <h3 className="card-title">{workspace.name}</h3>
                    <p className="card-meta">{workspace.projects} projects · {workspace.members} members</p>
                  </span>
                  <span className="pill pill-amber shrink-0">{workspace.role}</span>
                </span>
              </a>
            ))}
          </div>
          {metrics && workspaces.length === 0 && (
            <p className="app-panel empty-state">No workspaces yet. Create one from the dashboard to get started.</p>
          )}
        </section>

        <section className="page-section">
          <div className="section-head">
            <p className="eyebrow">Project control</p>
            <div className="section-title-row">
              <h2 className="section-title">Projects</h2>
              <span className="pill pill-teal">{projects.length} projects</span>
            </div>
          </div>
          <div className="app-panel divide-y divide-white/10">
            {projects.map((project) => (
              <div key={project.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
                <div className="min-w-0 flex-1">
                  {editingId === project.id ? (
                    <input
                      className="field w-full max-w-sm"
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      aria-label="Project name"
                    />
                  ) : (
                    <>
                      <p className="truncate text-sm font-bold leading-5">{project.name}</p>
                      <p className="text-xs leading-5 text-slate-400">{project.workspace}</p>
                    </>
                  )}
                </div>
                {editingId === project.id ? (
                  <>
                    <button className="btn btn-primary" onClick={() => renameProject(project.id)} disabled={!draftName.trim()}>
                      Save
                    </button>
                    <button className="btn btn-quiet" onClick={() => setEditingId(null)}>
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <a className="btn btn-quiet" href={`/project/${project.id}`}>
                      Open
                    </a>
                    <button
                      className="btn btn-quiet"
                      onClick={() => {
                        setEditingId(project.id);
                        setDraftName(project.name);
                      }}
                    >
                      Edit
                    </button>
                    <button className="btn btn-quiet" onClick={() => deleteProject(project)}>
                      Delete
                    </button>
                  </>
                )}
              </div>
            ))}
            {metrics && projects.length === 0 && <p className="empty-state">No projects yet.</p>}
          </div>
        </section>
      </main>
    </div>
  );
}
