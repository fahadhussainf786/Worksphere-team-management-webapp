"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { api } from "@/lib/api";

type Notification = { id: number; message: string; read_at: string | null };

export default function NotificationsPage() {
  const [items, setItems] = useState<Notification[]>([]);

  useEffect(() => {
    let active = true;
    api("/notifications").then((data) => {
      if (active) setItems(data.notifications);
    }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  async function markRead(id: number) {
    await api(`/notifications/${id}/read`, "PATCH");
    const data = await api("/notifications");
    setItems(data.notifications);
  }

  return <div className="app-shell flex"><Sidebar /><main className="app-main fade-up">
    <p className="eyebrow">Stay in the loop</p><h1 className="page-title">Notifications</h1><p className="page-subtitle">Small updates from the work your team is moving.</p>
    <div className="app-panel page-section space-y-2 p-2">{items.map((item) => <button key={item.id} onClick={() => markRead(item.id)} className="block w-full rounded-xl border border-transparent p-4 text-left hover:border-white/15 hover:bg-white/5">
      {item.message} {!item.read_at && <span className="ml-2 text-xs text-sky-300">Unread</span>}
    </button>)}</div>
  </main></div>;
}
