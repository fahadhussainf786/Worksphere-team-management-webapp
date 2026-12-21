"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Logo } from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";

// The shape of the user object the API returns.
export type User = { id: number; name: string; email: string; is_super_admin?: boolean };
// The shape of one workspace in the list.
export type Workspace = { id: number; name: string; slug: string; role: string };

// The left sidebar shown on every logged-in page.
export default function Sidebar() {
  const [user, setUser] = useState<User | null>(null);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  // Used to move the user to another page.
  const router = useRouter();
  const pathname = usePathname();

  // Load the user and their workspaces once when the sidebar opens.
  useEffect(() => {
    // If there is no token, send the user to the login page.
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    // Show the saved sidebar copy at once, so the Admin link does
    // not disappear while the API answers. The copy is tied to
    // this token, so another user's copy is never shown. Reading
    // it here (after mount) also avoids a hydration mismatch.
    try {
      const cached = JSON.parse(sessionStorage.getItem("sidebar-cache") || "null");
      if (cached?.token === token) {
        setUser(cached.user);
        setWorkspaces(cached.workspaces);
      }
    } catch { /* Bad saved copy: ignore it, API below fills in. */ }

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
        // Keep a copy for instant sidebar on the next page.
        sessionStorage.setItem("sidebar-cache", JSON.stringify({ ...list, token }));
      })
      // If the token is bad, forget it and go to login.
      .catch(() => {
        localStorage.removeItem("token");
        sessionStorage.removeItem("sidebar-cache");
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
    sessionStorage.removeItem("sidebar-cache");
    router.push("/login");
  }

  return (
    <aside className="side-rail flex flex-col">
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
        {/* Admin link only for super admin or workspace owner/admin. */}
        {(user?.is_super_admin || workspaces.some((w) => w.role === "owner" || w.role === "admin")) && (
          <Link href="/admin" className={`rail-link ${pathname === "/admin" ? "rail-link-active" : ""}`}>
            <span className="rail-icon">▦</span> Admin
          </Link>
        )}
        <p className="rail-label">Your spaces</p>
        {workspaces.length === 0 && <p className="px-3 py-2 text-sm leading-5 text-slate-300">None yet</p>}
        {workspaces.map((w) => (
          <Link
            key={w.id}
            href={`/workspace/${w.id}`}
            className="rail-link"
          >
            {/* Workspace name. */}
            <span className="rail-icon text-sky-400">●</span><span className="min-w-0 flex-1 font-medium [overflow-wrap:anywhere]">{w.name}</span>
            {/* Your role in it. */}
            <span className="ml-auto shrink-0 whitespace-nowrap pl-2 text-xs leading-5 text-slate-500">
              {w.role}
            </span>
          </Link>
        ))}
      </nav>

      {/* Dark/light mode button, above the user box. */}
      <div className="px-3 pb-2"><ThemeToggle /></div>

      {/* Logged-in user and logout at the bottom. */}
      <div className="rail-user flex items-center gap-3">
        {/* Name and email. */}
        {/* Avatar initial comes from the user name (Alex -> A). */}
        <span className="avatar" aria-hidden="true">{(user?.name?.trim().charAt(0) || "?").toUpperCase()}</span>
        <div className="min-w-0 flex-1"><p className="text-sm font-bold leading-5 text-white [overflow-wrap:anywhere]">{user?.name}</p>
        <p className="text-xs leading-4 text-slate-500 [overflow-wrap:anywhere]">{user?.email}</p></div>
        {/* Logout button. */}
        <button
          onClick={handleLogout}
          className="shrink-0 whitespace-nowrap text-xs leading-5 text-slate-500 hover:text-white"
        >
          Log out
        </button>
      </div>
    </aside>
  );
}
