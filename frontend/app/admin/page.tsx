"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { api } from "@/lib/api";

type Metrics = { users: number; workspaces: number; projects: number; tasks: number };
type Workspace = { id: number; name: string; role: string; projects: number; members: number };

export default function AdminPage() {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [scope, setScope] = useState("workspace");
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [error, setError] = useState("");
  useEffect(() => { api("/admin/overview").then((data) => { setMetrics(data.metrics); setScope(data.scope); setWorkspaces(data.workspaces); }).catch((e) => setError(e.message)); }, []);

  return <div className="app-shell flex"><Sidebar /><main className="app-main fade-up">
    <header className="topbar"><div><p className="eyebrow">{scope === "platform" ? "Platform pulse" : "Workspace control"}</p><h1 className="page-title">Admin overview</h1><p className="page-subtitle">Manage your teams and see the work that needs attention.</p></div></header>{error && <p className="form-error">{error}</p>}
    {metrics && <div className="kpi-grid">{Object.entries(metrics).map(([name, value]) => <div key={name} className="app-panel kpi-card"><p className="kpi-label">{name}</p><p className="kpi-value">{value}</p></div>)}</div>}
    <section className="page-section"><div className="section-head"><p className="eyebrow">Management</p><div className="section-title-row"><h2 className="section-title">Your workspaces</h2><span className="pill pill-teal">{workspaces.length} spaces</span></div></div><div className="workspace-grid">{workspaces.map((workspace) => <a key={workspace.id} href={`/workspace/${workspace.id}`} className="workspace-card"><span className="card-row"><span className="min-w-0 flex-1"><h3 className="card-title">{workspace.name}</h3><p className="card-meta">{workspace.projects} projects · {workspace.members} members</p></span><span className="pill pill-amber shrink-0">{workspace.role}</span></span></a>)}</div>{metrics && workspaces.length === 0 && <p className="app-panel empty-state">No workspaces yet. Create one from the dashboard to get started.</p>}</section>
    <section className="page-section grid gap-4 md:grid-cols-3"><div className="app-panel p-5"><p className="text-xl leading-5">👥</p><h3 className="mt-3 text-sm font-bold leading-5">Team access</h3><p className="mt-2 text-sm leading-6 text-slate-300">Invite members and manage workspace roles.</p></div><div className="app-panel p-5"><p className="text-xl leading-5">▦</p><h3 className="mt-3 text-sm font-bold leading-5">Project control</h3><p className="mt-2 text-sm leading-6 text-slate-300">Open a workspace to manage its boards.</p></div><div className="app-panel p-5"><p className="text-xl leading-5">◈</p><h3 className="mt-3 text-sm font-bold leading-5">Plan status</h3><p className="mt-2 text-sm leading-6 text-slate-300">Review workspace limits and subscription.</p></div></section>
  </main></div>;
}
