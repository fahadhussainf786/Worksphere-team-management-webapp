"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { api } from "@/lib/api";

type Card = { id: number; title: string; description: string | null; status: string; priority?: string | null; due_date?: string | null; assignee?: { id: number; name: string } | null };
type Column = { id: number; name: string; key: string; cards: Card[] };
type Project = { id: number; name: string; workspace_id: number; background: string; lists: Column[] };

// Map saved background names to rich Trello-style board colors.
// Bright and saturated like trello.com boards, so the light
// lists and white cards pop against them.
const backgrounds: Record<string, string> = {
  aurora: "linear-gradient(135deg, #0c66e4 0%, #0747a6 55%, #09326c 100%)",
  forest: "linear-gradient(135deg, #0284c7 0%, #075985 55%, #082f49 100%)",
  sunset: "linear-gradient(135deg, #4f46e5 0%, #3730a3 55%, #1e1b6e 100%)",
  ocean: "linear-gradient(135deg, #0891b2 0%, #155e75 55%, #083344 100%)",
  midnight: "linear-gradient(135deg, #1e40af 0%, #172554 60%, #0a1730 100%)",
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
  if (!project) return <div className="app-shell flex"><Sidebar /><main className="app-main"><div className="app-panel p-8 text-slate-300">Loading board…</div></main></div>;

  return <div className="flex min-h-screen bg-[#050b1e] text-slate-50">
    <Sidebar />
    <main className="relative min-w-0 flex-1 overflow-hidden" style={{ background: backgrounds[project.background] ?? backgrounds.aurora }}>
      <div className="relative flex min-h-screen flex-col">
        {/* Board header and actions. */}
        <header className="bg-black/25 px-5 py-4 backdrop-blur-md sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4"><div className="flex items-center gap-3"><Link href={`/workspace/${project.workspace_id}`} className="text-2xl text-white/60 hover:text-white">←</Link><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-sky-300">Project board</p><h1 className="board-title text-2xl sm:text-3xl">{project.name}</h1></div></div><button className="rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-xs font-bold text-white transition hover:bg-white/20" onClick={() => setShowBackgrounds((old) => !old)}>Background</button></div>
          {showBackgrounds && <div className="mt-4 flex flex-wrap gap-2 rounded-xl border border-white/15 bg-black/70 p-3 backdrop-blur-xl">{Object.entries(backgrounds).map(([name, value]) => <button key={name} aria-label={`Use ${name} background`} onClick={() => changeBackground(name)} className="h-9 w-14 rounded-lg border-2 border-white/30 transition hover:scale-105" style={{ background: value }} />)}</div>}
          <nav className="mt-5 flex gap-5 text-sm font-bold text-white/60"><button className={tab === "board" ? "border-b-2 border-[#38bdf8] pb-2 text-white" : "pb-2 hover:text-white"} onClick={() => setTab("board")}>Board</button><button className={tab === "planner" ? "border-b-2 border-[#38bdf8] pb-2 text-white" : "pb-2 hover:text-white"} onClick={() => setTab("planner")}>Planner</button><button className={tab === "activity" ? "border-b-2 border-[#38bdf8] pb-2 text-white" : "pb-2 hover:text-white"} onClick={() => setTab("activity")}>Activity</button></nav>
        </header>
        {error && <p className="mx-5 mt-4 rounded-xl border border-sky-300/30 bg-blue-950/70 p-3 text-sm text-sky-100 sm:mx-8">{error}</p>}
        {tab !== "board" ? <div className="m-5 rounded-2xl border border-white/15 bg-white/10 p-8 text-white/75 backdrop-blur-xl sm:m-8">{tab === "planner" ? "Planner view will show tasks by date." : "Activity will show the latest project changes."}</div> : <div className="flex-1 overflow-x-auto p-5 sm:p-8"><div className="flex min-w-max items-start gap-4">
          {project.lists.map((column) => <section key={column.id} onDragOver={(event) => event.preventDefault()} onDrop={(event) => moveCard(event, column.id)} className="trello-list">
            {/* List header: title left, card count right. */}
            <div className="trello-list-head"><h2 className="trello-list-title">{column.name}</h2><span className="trello-count">{column.cards.length}</span></div>
            <div className="trello-cards">{column.cards.map((card) => <article key={card.id} draggable onDragStart={(event) => event.dataTransfer.setData("cardId", String(card.id))} className="trello-card group">
              {/* Priority chip for high/low only (medium is the default, showing it everywhere is noise). */}
              {card.priority && card.priority !== "medium" && <span className={`trello-chip trello-chip-${card.priority.toLowerCase()} mb-2`}>{card.priority}</span>}
              <div className="flex items-start justify-between gap-2"><p className="trello-card-title">{card.title}</p><button onClick={() => deleteCard(card.id)} aria-label={`Delete ${card.title}`} className="rounded px-1.5 text-lg leading-none text-slate-400 opacity-0 transition hover:bg-slate-100 hover:text-slate-700 group-hover:opacity-100">×</button></div>
              {/* Meta row: due date and assignee, when present. */}
              {(card.due_date || card.assignee) && <div className="trello-card-meta">{card.due_date && <span>◷ {new Date(card.due_date).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>}{card.assignee && <span className="trello-avatar" title={card.assignee.name}>{card.assignee.name.slice(0, 1).toUpperCase()}</span>}</div>}
            </article>)}</div>
            {/* Add-a-card row at the list bottom, Trello style. */}
            <form onSubmit={(event) => addCard(event, column.id)} className="trello-add"><span className="text-lg leading-none">+</span><input value={newCard[column.id] ?? ""} onChange={(event) => setNewCard((old) => ({ ...old, [column.id]: event.target.value }))} placeholder="Add a card" /></form>
          </section>)}
        </div></div>}
        <footer className="bg-black/25 px-5 py-3 backdrop-blur-md text-xs font-bold text-white/60 backdrop-blur-xl sm:px-8">Drag cards between columns · {project.lists.reduce((total, column) => total + column.cards.length, 0)} cards on this board</footer>
      </div>
    </main>
  </div>;
}

export default function BoardPage() {
  return <Suspense fallback={<p className="p-8">Loading board…</p>}><BoardContent /></Suspense>;
}
