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
    <p className="eyebrow">{scope === "platform" ? "Platform pulse" : "Workspace control"}</p><h1 className="page-title">Admin overview</h1><p className="page-subtitle">Manage your teams and see the work that needs attention.</p>{error && <p className="mt-4 rounded-xl border border-sky-400/30 bg-blue-950/70 p-4 text-sky-100">{error}</p>}
    {metrics && <div className="kpi-grid">{Object.entries(metrics).map(([name, value]) => <div key={name} className="app-panel kpi-card"><p className="kpi-label">{name}</p><p className="kpi-value">{value}</p></div>)}</div>}
    <section className="mt-8"><div className="mb-4 flex items-center justify-between"><div><p className="eyebrow">Management</p><h2 className="mt-1 text-xl font-bold">Your workspaces</h2></div><span className="pill pill-teal">{workspaces.length} spaces</span></div><div className="workspace-grid">{workspaces.map((workspace) => <a key={workspace.id} href={`/workspace/${workspace.id}`} className="workspace-card"><span className="pill pill-amber">{workspace.role}</span><h3 className="mt-3 truncate text-base font-bold">{workspace.name}</h3><p className="mt-1 text-xs text-slate-300">{workspace.projects} projects · {workspace.members} members</p><p className="mt-3 text-xs font-bold text-sky-300">Open workspace →</p></a>)}</div></section>
    <section className="mt-8 grid gap-4 md:grid-cols-3"><div className="app-panel p-4"><p className="text-xl">👥</p><h3 className="mt-2 text-sm font-bold">Team access</h3><p className="mt-1 text-sm text-slate-300">Invite members and manage workspace roles.</p></div><div className="app-panel p-4"><p className="text-xl">▦</p><h3 className="mt-2 text-sm font-bold">Project control</h3><p className="mt-1 text-sm text-slate-300">Open a workspace to manage its boards.</p></div><div className="app-panel p-4"><p className="text-xl">◈</p><h3 className="mt-2 text-sm font-bold">Plan status</h3><p className="mt-1 text-sm text-slate-300">Review workspace limits and subscription.</p></div></section>
  </main></div>;
}
