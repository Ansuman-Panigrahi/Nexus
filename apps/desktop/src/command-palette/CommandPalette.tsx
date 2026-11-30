import { useEffect, useState } from "react";
import { Search, Bookmark, CheckSquare } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { NAV_ITEMS } from "@/navigation/routes";
import { useAppStore } from "@/stores/useAppStore";
import { api } from "@/lib/api";

export function CommandPalette() {
  const { commandPaletteOpen, setCommandPaletteOpen, setActiveRoute } =
    useAppStore();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!commandPaletteOpen) setQuery("");
  }, [commandPaletteOpen]);

  const { data: bookmarks = [] } = useQuery({
    queryKey: ["bookmarks"],
    queryFn: api.listBookmarks,
    enabled: commandPaletteOpen,
  });

  const { data: tasks = [] } = useQuery({
    queryKey: ["tasks"],
    queryFn: api.listTasks,
    enabled: commandPaletteOpen,
  });

  if (!commandPaletteOpen) return null;

  const q = query.toLowerCase();
  const filteredModules = NAV_ITEMS.filter((item) =>
    item.label.toLowerCase().includes(q)
  );
  const filteredBookmarks = q
    ? bookmarks.filter(
        (b) =>
          b.title.toLowerCase().includes(q) || b.url.toLowerCase().includes(q)
      ).slice(0, 4)
    : [];
  const filteredTasks = q
    ? tasks.filter((t) => t.title.toLowerCase().includes(q)).slice(0, 4)
    : [];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-start justify-center pt-24 px-4"
      onClick={() => setCommandPaletteOpen(false)}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-zinc-800 bg-zinc-900 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-800">
          <Search className="h-4 w-4 text-zinc-400" />
          <input
            autoFocus
            type="text"
            placeholder="Jump to module..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setCommandPaletteOpen(false);
              if (e.key === "Enter" && filteredModules[0]) {
                setActiveRoute(filteredModules[0].id);
                setCommandPaletteOpen(false);
              }
            }}
            className="flex-1 bg-transparent text-sm text-zinc-100 focus:outline-none"
          />
        </div>
        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filteredModules.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveRoute(item.id);
                setCommandPaletteOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm text-zinc-200 hover:bg-indigo-500/15 hover:text-indigo-300 transition-colors"
            >
              {item.label}
            </button>
          ))}
          {filteredBookmarks.map((b) => (
            <button
              key={b.id}
              onClick={() => {
                setActiveRoute("bookmarks");
                setCommandPaletteOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm text-zinc-300 hover:bg-zinc-800 flex items-center gap-2"
            >
              <Bookmark className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
              <span className="truncate">{b.title}</span>
            </button>
          ))}
          {filteredTasks.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setActiveRoute("tasks");
                setCommandPaletteOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm text-zinc-300 hover:bg-zinc-800 flex items-center gap-2"
            >
              <CheckSquare className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
              <span className="truncate">{t.title}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
