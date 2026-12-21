"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { api } from "@/lib/api";

type Notification = { id: number; message: string; read_at: string | null };

export default function NotificationsPage() {
  const [items, setItems] = useState<Notification[]>([]);
  // True once the first load finished, so the empty state never flashes early.
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    api("/notifications").then((data) => {
      if (active) { setItems(data.notifications); setLoaded(true); }
    }).catch(() => { if (active) setLoaded(true); });
    return () => { active = false; };
  }, []);

  async function markRead(id: number) {
    await api(`/notifications/${id}/read`, "PATCH");
    const data = await api("/notifications");
    setItems(data.notifications);
  }

  return <div className="app-shell flex"><Sidebar /><main className="app-main fade-up">
    <p className="eyebrow">Stay in the loop</p><h1 className="page-title">Notifications</h1><p className="page-subtitle">Small updates from the work your team is moving.</p>
    {loaded && items.length === 0
      ? <p className="app-panel empty-state">No notifications yet. Updates from your team will appear here.</p>
      : <div className="app-panel page-section space-y-2 p-2">{items.map((item) => <button key={item.id} onClick={() => markRead(item.id)} className="flex w-full items-start justify-between gap-3 rounded-xl border border-transparent p-4 text-left text-sm leading-5 hover:border-[var(--line-strong)] hover:bg-[var(--panel)]">
      <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{item.message}</span>{!item.read_at && <span className="shrink-0 whitespace-nowrap text-xs font-bold leading-5 text-sky-300">Unread</span>}
    </button>)}</div>}
  </main></div>;
}
