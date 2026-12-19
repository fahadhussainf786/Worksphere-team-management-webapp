"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { api } from "@/lib/api";

type Card = { id: number; title: string; description: string | null; status: string };
type Column = { id: number; name: string; key: string; cards: Card[] };
type Project = { id: number; name: string; workspace_id: number; background: string; lists: Column[] };

// Map saved background names to visual gradients.
const backgrounds: Record<string, string> = {
  aurora: "radial-gradient(circle at 85% 0%,rgba(227,6,19,.4) 0,transparent 45%),linear-gradient(150deg,#17171a 0%,#050505 65%)",
  forest: "radial-gradient(circle at 15% 0%,rgba(46,125,90,.45) 0,transparent 45%),linear-gradient(150deg,#101613 0%,#050505 65%)",
  sunset: "radial-gradient(circle at 85% 10%,rgba(227,6,19,.5) 0,transparent 50%),linear-gradient(150deg,#1c0a10 0%,#050505 70%)",
  ocean: "radial-gradient(circle at 15% 0%,rgba(28,120,165,.45) 0,transparent 45%),linear-gradient(150deg,#08131c 0%,#050505 65%)",
  midnight: "radial-gradient(circle at 50% -10%,rgba(255,255,255,.14) 0,transparent 45%),linear-gradient(150deg,#131316 0%,#050505 70%)",
};

function BoardContent() {
  // Read the project ID from the URL.
  const params = useParams<{ id: string }>();
  // Store the board returned by Laravel.
  const [project, setProject] = useState<Project | null>(null);
  // Store the selected board tab.
  const [tab, setTab] = useState("board");
  // Store the current error message.
  const [error, setError] = useState("");
  // Store new card text for each column.
  const [newCard, setNewCard] = useState<Record<number, string>>({});
  // Control the background menu.
  const [showBackgrounds, setShowBackgrounds] = useState(false);

  // Load the board once for the current project.
  const loadBoard = useCallback(async () => {
    try {
      // Request project, columns, and cards together.
      const data = await api(`/projects/${params.id}`);
      // Show the returned board immediately.
      setProject(data.project);
    } catch (err) {
      // Explain a loading failure to the user.
      setError(err instanceof Error ? err.message : "Could not load board");
    }
  }, [params.id]);

  // Load the board when the project changes.
  useEffect(() => { loadBoard(); }, [loadBoard]);

  // Save a selected background.
  async function changeBackground(background: string) {
    try {
      // Persist the selected theme.
      const data = await api(`/projects/${params.id}`, "PATCH", { background });
      // Update the visual theme without reloading the board.
      setProject((old) => old ? { ...old, background: data.project.background } : old);
      // Close the background menu.
      setShowBackgrounds(false);
    } catch (err) {
      // Show the background error.
      setError(err instanceof Error ? err.message : "Could not change background");
    }
  }

  // Add a card and insert it into the visible column immediately.
  async function addCard(event: React.FormEvent, listId: number) {
    // Stop the browser from refreshing.
    event.preventDefault();
    // Read and trim the new title.
    const title = newCard[listId]?.trim();
    // Ignore empty titles.
    if (!title) return;
    try {
      // Create the card on the server.
      const data = await api(`/lists/${listId}/cards`, "POST", { title });
      // Clear the input field.
      setNewCard((old) => ({ ...old, [listId]: "" }));
      // Add the returned card locally without another GET request.
      setProject((old) => old ? { ...old, lists: old.lists.map((column) => column.id === listId ? { ...column, cards: [...column.cards, data.card] } : column) } : old);
    } catch (err) {
      // Show the creation error.
      setError(err instanceof Error ? err.message : "Could not add card");
    }
  }

  // Move a card immediately, then save the move.
  async function moveCard(event: React.DragEvent, listId: number) {
    // Allow the drop target to receive the card.
    event.preventDefault();
    // Read the dragged card ID.
    const cardId = Number(event.dataTransfer.getData("cardId"));
    // Stop when no card was dragged.
    if (!cardId || !project) return;
    // Keep the old board for rollback if the API fails.
    const previous = project;
    // Remove the card from its old column and add it to the new column.
    setProject((old) => {
      if (!old) return old;
      let moved: Card | undefined;
      const lists = old.lists.map((column) => ({ ...column, cards: column.cards.filter((card) => { if (card.id === cardId) moved = card; return card.id !== cardId; }) }));
      const target = lists.find((column) => column.id === listId);
      if (moved && target) target.cards = [moved, ...target.cards];
      return { ...old, lists };
    });
    try {
      // Save the new column on the server.
      await api(`/cards/${cardId}/move`, "PATCH", { project_list_id: listId, position: 0 });
    } catch (err) {
      // Restore the old board when saving fails.
      setProject(previous);
      setError(err instanceof Error ? err.message : "Could not move card");
    }
  }

  // Delete a card immediately, then confirm with the API.
  async function deleteCard(cardId: number) {
    if (!project) return;
    // Keep the old board for rollback.
    const previous = project;
    // Remove the card from every visible column.
    setProject((old) => old ? { ...old, lists: old.lists.map((column) => ({ ...column, cards: column.cards.filter((card) => card.id !== cardId) })) } : old);
    try {
      // Delete the card on the server.
      await api(`/cards/${cardId}`, "DELETE");
    } catch (err) {
      // Restore the card when deletion fails.
      setProject(previous);
      setError(err instanceof Error ? err.message : "Could not delete card");
    }
  }

  // Show a loading state while the board request is running.
  if (!project) return <div className="app-shell flex"><Sidebar /><main className="app-main"><div className="app-panel p-8 text-zinc-400">Loading board…</div></main></div>;

  return <div className="flex min-h-screen bg-[#050505] text-zinc-50">
    <Sidebar />
    <main className="relative min-w-0 flex-1 overflow-hidden" style={{ background: backgrounds[project.background] ?? backgrounds.aurora }}>
      <div className="absolute inset-0 bg-black/40" />
      <div className="relative flex min-h-screen flex-col">
        {/* Board header and actions. */}
        <header className="border-b border-white/10 bg-black/40 px-5 py-4 backdrop-blur-xl sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4"><div className="flex items-center gap-3"><Link href={`/workspace/${project.workspace_id}`} className="text-2xl text-white/60 hover:text-white">←</Link><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-red-400">Project board</p><h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">{project.name}</h1></div></div><button className="rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-xs font-bold text-white transition hover:bg-white/20" onClick={() => setShowBackgrounds((old) => !old)}>Background</button></div>
          {showBackgrounds && <div className="mt-4 flex flex-wrap gap-2 rounded-xl border border-white/15 bg-black/70 p-3 backdrop-blur-xl">{Object.entries(backgrounds).map(([name, value]) => <button key={name} aria-label={`Use ${name} background`} onClick={() => changeBackground(name)} className="h-9 w-14 rounded-lg border-2 border-white/30 transition hover:scale-105" style={{ background: value }} />)}</div>}
          <nav className="mt-5 flex gap-5 text-sm font-bold text-white/60"><button className={tab === "board" ? "border-b-2 border-[#e30613] pb-2 text-white" : "pb-2 hover:text-white"} onClick={() => setTab("board")}>Board</button><button className={tab === "planner" ? "border-b-2 border-[#e30613] pb-2 text-white" : "pb-2 hover:text-white"} onClick={() => setTab("planner")}>Planner</button><button className={tab === "activity" ? "border-b-2 border-[#e30613] pb-2 text-white" : "pb-2 hover:text-white"} onClick={() => setTab("activity")}>Activity</button></nav>
        </header>
        {error && <p className="mx-5 mt-4 rounded-xl border border-red-300/30 bg-red-950/70 p-3 text-sm text-red-100 sm:mx-8">{error}</p>}
        {tab !== "board" ? <div className="m-5 rounded-2xl border border-white/15 bg-white/10 p-8 text-white/75 backdrop-blur-xl sm:m-8">{tab === "planner" ? "Planner view will show tasks by date." : "Activity will show the latest project changes."}</div> : <div className="flex-1 overflow-x-auto p-5 sm:p-8"><div className="flex min-w-max items-start gap-4">
          {project.lists.map((column, index) => <section key={column.id} onDragOver={(event) => event.preventDefault()} onDrop={(event) => moveCard(event, column.id)} className="w-[285px] rounded-[18px] border border-white/10 bg-black/55 p-3 text-zinc-100 shadow-2xl shadow-black/50 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-white/20">
            <div className="flex items-center justify-between px-2 py-2"><div className="flex items-center gap-2"><span className={`h-2.5 w-2.5 rounded-full ${index === 4 ? "bg-emerald-500" : index === 5 ? "bg-rose-500" : "bg-[#e30613]"}`} /><h2 className="font-extrabold">{column.name}</h2></div><span className="rounded-full bg-white/10 px-2 py-1 text-xs font-bold text-zinc-400">{column.cards.length}</span></div>
            <div className="min-h-16 space-y-2 pt-2">{column.cards.map((card) => <article key={card.id} draggable onDragStart={(event) => event.dataTransfer.setData("cardId", String(card.id))} className="group animate-[rise_.35s_ease] rounded-xl border border-white/10 bg-white/[0.06] p-3 shadow-lg shadow-black/30 transition duration-200 hover:-translate-y-1 hover:border-red-600/40 hover:bg-white/[0.09] active:cursor-grabbing"><div className="flex items-start justify-between gap-2"><p className="text-sm font-bold leading-5">{card.title}</p><button onClick={() => deleteCard(card.id)} aria-label={`Delete ${card.title}`} className="rounded-lg px-2 py-1 text-lg leading-none text-zinc-500 transition hover:bg-red-500/15 hover:text-red-400">×</button></div></article>)}</div>
            <form onSubmit={(event) => addCard(event, column.id)} className="mt-3 flex items-center gap-2 rounded-xl border border-dashed border-white/15 bg-white/[0.04] p-2 transition focus-within:border-red-600/50"><span className="text-lg text-zinc-500">+</span><input value={newCard[column.id] ?? ""} onChange={(event) => setNewCard((old) => ({ ...old, [column.id]: event.target.value }))} placeholder="Add a card" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-zinc-500" /></form>
          </section>)}
        </div></div>}
        <footer className="border-t border-white/15 bg-black/40 px-5 py-3 text-xs font-bold text-white/60 backdrop-blur-xl sm:px-8">Drag cards between columns · {project.lists.reduce((total, column) => total + column.cards.length, 0)} cards on this board</footer>
      </div>
    </main>
  </div>;
}

export default function BoardPage() {
  return <Suspense fallback={<p className="p-8">Loading board…</p>}><BoardContent /></Suspense>;
}
