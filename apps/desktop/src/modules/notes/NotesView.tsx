import { useState, useEffect } from "react";
import { Plus, Pin, Trash2, Search } from "lucide-react";

interface Note {
  id: string;
  title: string;
  content: string;
  is_pinned: boolean;
  updated_at: string;
}

const STORAGE_KEY = "nexus_notes";

function loadNotes(): Note[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function NotesView() {
  const [notes, setNotes] = useState<Note[]>(loadNotes);
  const [selectedId, setSelectedId] = useState<string | null>(notes[0]?.id ?? null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }, [notes]);

  const selected = notes.find((n) => n.id === selectedId) ?? null;

  const createNote = () => {
    const n: Note = {
      id: crypto.randomUUID(),
      title: "Untitled Note",
      content: "",
      is_pinned: false,
      updated_at: new Date().toISOString(),
    };
    setNotes([n, ...notes]);
    setSelectedId(n.id);
  };

  const updateSelected = (patch: Partial<Note>) => {
    if (!selected) return;
    setNotes(
      notes.map((n) =>
        n.id === selected.id ? { ...n, ...patch, updated_at: new Date().toISOString() } : n
      )
    );
  };

  const deleteNote = (id: string) => {
    const next = notes.filter((n) => n.id !== id);
    setNotes(next);
    if (selectedId === id) setSelectedId(next[0]?.id ?? null);
  };

  const filtered = notes
    .filter(
      (n) =>
        n.title.toLowerCase().includes(search.toLowerCase()) ||
        n.content.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => Number(b.is_pinned) - Number(a.is_pinned));

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4 h-[calc(100vh-8.5rem)]">
      <div className="flex flex-col border border-zinc-800 rounded-xl bg-zinc-900/40 overflow-hidden">
        <div className="p-3 border-b border-zinc-800 space-y-2">
          <button
            onClick={createNote}
            className="w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white flex items-center justify-center gap-1.5"
          >
            <Plus className="h-4 w-4" />
            New Note
          </button>
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filtered.map((n) => (
            <div
              key={n.id}
              onClick={() => setSelectedId(n.id)}
              className={`p-2.5 rounded-lg cursor-pointer flex items-center justify-between ${
                n.id === selectedId ? "bg-indigo-500/15 border border-indigo-500/30" : "hover:bg-zinc-800/60"
              }`}
            >
              <div className="min-w-0 pr-2">
                <div className="text-xs font-medium text-zinc-100 truncate">{n.title || "Untitled"}</div>
                <div className="text-[11px] text-zinc-500 truncate">{n.content || "Empty note"}</div>
              </div>
              {n.is_pinned && <Pin className="h-3 w-3 text-amber-400 shrink-0" />}
            </div>
          ))}
        </div>
      </div>

      <div className="md:col-span-2 flex flex-col border border-zinc-800 rounded-xl bg-zinc-900/40 overflow-hidden">
        {selected ? (
          <>
            <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800 gap-3">
              <input
                type="text"
                value={selected.title}
                onChange={(e) => updateSelected({ title: e.target.value })}
                className="flex-1 bg-transparent text-sm font-semibold text-zinc-100 focus:outline-none"
              />
              <button
                onClick={() => updateSelected({ is_pinned: !selected.is_pinned })}
                className={`p-1.5 rounded-md ${selected.is_pinned ? "text-amber-400" : "text-zinc-500 hover:text-zinc-200"}`}
                title="Pin note"
              >
                <Pin className="h-4 w-4" />
              </button>
              <button
                onClick={() => deleteNote(selected.id)}
                className="p-1.5 rounded-md text-zinc-500 hover:text-red-400"
                title="Delete note"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <textarea
              value={selected.content}
              onChange={(e) => updateSelected({ content: e.target.value })}
              placeholder="Write your Markdown note here..."
              className="flex-1 p-4 bg-transparent text-sm text-zinc-200 font-mono resize-none focus:outline-none"
            />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-sm text-zinc-500">
            Select or create a note to start writing.
          </div>
        )}
      </div>
    </div>
  );
}
