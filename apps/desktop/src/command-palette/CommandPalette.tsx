import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { NAV_ITEMS } from "@/navigation/routes";
import { useAppStore } from "@/stores/useAppStore";

export function CommandPalette() {
  const { commandPaletteOpen, setCommandPaletteOpen, setActiveRoute } =
    useAppStore();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!commandPaletteOpen) setQuery("");
  }, [commandPaletteOpen]);

  if (!commandPaletteOpen) return null;

  const filtered = NAV_ITEMS.filter((item) =>
    item.label.toLowerCase().includes(query.toLowerCase())
  );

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
              if (e.key === "Enter" && filtered[0]) {
                setActiveRoute(filtered[0].id);
                setCommandPaletteOpen(false);
              }
            }}
            className="flex-1 bg-transparent text-sm text-zinc-100 focus:outline-none"
          />
        </div>
        <div className="max-h-72 overflow-y-auto p-2 space-y-1">
          {filtered.map((item) => (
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
        </div>
      </div>
    </div>
  );
}
