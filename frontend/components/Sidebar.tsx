"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Logo } from "@/components/Logo";

// The shape of the user object the API returns.
export type User = { id: number; name: string; email: string };
// The shape of one workspace in the list.
export type Workspace = { id: number; name: string; slug: string; role: string };

// The left sidebar shown on every logged-in page.
export default function Sidebar() {
  // Keep the logged-in user here.
  const [user, setUser] = useState<User | null>(null);
  // Keep the user's workspaces here.
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  // Used to move the user to another page.
  const router = useRouter();
  const pathname = usePathname();

  // Load the user and their workspaces once when the sidebar opens.
  useEffect(() => {
    // If there is no token, send the user to the login page.
    if (!localStorage.getItem("token")) {
      router.push("/login");
      return;
    }

    // One call for user + workspaces (the API includes the user
    // in /workspaces). Before this was /me + /workspaces on every
    // page, and the local server answers calls one at a time,
    // so each extra call made every page load slower.
    api("/workspaces")
      .then((list) => {
        // Save the user so we can show their name.
        setUser(list.user);
        // Save the workspace list.
        setWorkspaces(list.workspaces);
      })
      // If the token is bad, forget it and go to login.
      .catch(() => {
        localStorage.removeItem("token");
        router.push("/login");
      });
  }, [router]);

  // Runs when the logout button is clicked.
  async function handleLogout() {
    try {
      // Tell the API to delete the token.
      await api("/logout", "POST");
    } catch {
      // Even if it fails, we still log out locally below.
    }
    // Forget the token and go to the login page.
    localStorage.removeItem("token");
    router.push("/login");
  }

  return (
    <aside className="side-rail flex min-h-screen flex-col">
      {/* Brand, links back to the dashboard. */}
      <Link href="/dashboard" className="brand">
        <Logo size={36} /> WorkSphere
      </Link>

      {/* Workspace list heading. */}
      <p className="rail-label">
        Menu
      </p>

      {/* One row per workspace, each a link to that workspace. */}
      <nav className="rail-nav flex-1">
        <Link href="/dashboard" className={`rail-link ${pathname === "/dashboard" ? "rail-link-active" : ""}`}>
          <span className="rail-icon">⌂</span> Overview
        </Link>
        <Link href="/notifications" className={`rail-link ${pathname === "/notifications" ? "rail-link-active" : ""}`}>
          <span className="rail-icon">◌</span> Notifications
        </Link>
        <Link href="/subscription" className={`rail-link ${pathname === "/subscription" ? "rail-link-active" : ""}`}>
          <span className="rail-icon">◇</span> Subscription
        </Link>
        <Link href="/admin" className={`rail-link ${pathname === "/admin" ? "rail-link-active" : ""}`}>
          <span className="rail-icon">▦</span> Admin
        </Link>
        <p className="rail-label">Your spaces</p>
        {workspaces.length === 0 && <p className="px-2 py-2 text-sm leading-5 text-slate-300">None yet</p>}
        {workspaces.map((w) => (
          <Link
            key={w.id}
            href={`/workspace/${w.id}`}
            className="rail-link"
          >
            {/* Workspace name. */}
            <span className="rail-icon text-sky-400">●</span><span className="truncate font-medium">{w.name}</span>
            {/* Your role in it. */}
            <span className="ml-auto pl-2 text-xs leading-5 text-slate-500">
              {w.role}
            </span>
          </Link>
        ))}
      </nav>

      {/* Logged-in user and logout at the bottom. */}
      <div className="rail-user flex items-center gap-3">
        {/* Name and email. */}
        {/* Avatar initial comes from the user name (Alex -> A). */}
        <span className="avatar" aria-hidden="true">{(user?.name?.trim().charAt(0) || "?").toUpperCase()}</span>
        <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-white">{user?.name}</p>
        <p className="truncate text-xs text-slate-500">{user?.email}</p></div>
        {/* Logout button. */}
        <button
          onClick={handleLogout}
          className="text-xs text-slate-500 hover:text-white"
        >
          Log out
        </button>
      </div>
    </aside>
  );
}
