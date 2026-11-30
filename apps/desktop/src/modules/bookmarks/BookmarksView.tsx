import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Star,
  Trash2,
  ExternalLink,
  Search,
  Folder,
  LayoutGrid,
  List,
  Globe,
} from "lucide-react";
import { api } from "@/lib/api";

function getDomain(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

export function BookmarksView() {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [search, setSearch] = useState("");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showAddForm, setShowAddForm] = useState(false);

  const { data: bookmarks = [] } = useQuery({
    queryKey: ["bookmarks"],
    queryFn: api.listBookmarks,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      api.createBookmark(title.trim(), url.trim(), description.trim()),
    onSuccess: () => {
      setTitle("");
      setUrl("");
      setDescription("");
      setShowAddForm(false);
      queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
    },
  });

  const favMutation = useMutation({
    mutationFn: (id: string) => api.toggleBookmarkFavorite(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["bookmarks"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.deleteBookmark(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["bookmarks"] }),
  });

  const filtered = bookmarks.filter((b) => {
    if (onlyFavorites && !b.is_favorite) return false;
    const q = search.toLowerCase();
    return (
      b.title.toLowerCase().includes(q) ||
      b.url.toLowerCase().includes(q) ||
      (b.description ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search bookmarks by title, URL, or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-zinc-900/70 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <button
            onClick={() => setOnlyFavorites(!onlyFavorites)}
            className={`px-3 py-2 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
              onlyFavorites
                ? "bg-amber-500/15 border-amber-500/30 text-amber-300"
                : "bg-zinc-900/70 border-zinc-800 text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Star className="h-3.5 w-3.5" fill={onlyFavorites ? "currentColor" : "none"} />
            Favorites
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg border border-zinc-800 bg-zinc-900/70 p-0.5">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-md ${
                viewMode === "grid" ? "bg-zinc-800 text-zinc-100" : "text-zinc-500 hover:text-zinc-300"
              }`}
              title="Grid view"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-1.5 rounded-md ${
                viewMode === "list" ? "bg-zinc-800 text-zinc-100" : "text-zinc-500 hover:text-zinc-300"
              }`}
              title="List view"
            >
              <List className="h-4 w-4" />
            </button>
          </div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white inline-flex items-center gap-1.5 transition-colors"
          >
            <Plus className="h-4 w-4" />
            New Bookmark
          </button>
        </div>
      </div>

      {/* Collapsible Add Form */}
      {showAddForm && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (title.trim() && url.trim()) createMutation.mutate();
          }}
          className="p-4 rounded-xl border border-indigo-500/30 bg-zinc-900/70 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Title (e.g. Tauri 2 Docs)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
            <input
              type="url"
              placeholder="https://..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Optional description or notes..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white"
            >
              Save Bookmark
            </button>
          </div>
        </form>
      )}

      {/* Bookmarks Grid / List */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-sm text-zinc-500 border border-dashed border-zinc-800 rounded-xl">
          <Folder className="h-8 w-8 text-zinc-700 mx-auto mb-2" />
          No bookmarks match your filter.
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((b) => (
            <div
              key={b.id}
              className="group flex flex-col justify-between p-4 rounded-xl border border-zinc-800 bg-zinc-900/40 hover:border-indigo-500/40 hover:bg-zinc-900/70 transition-all"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="h-8 w-8 rounded-lg bg-zinc-800/80 flex items-center justify-center shrink-0">
                      <Globe className="h-4 w-4 text-indigo-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-zinc-100 truncate">
                        {b.title}
                      </div>
                      <div className="text-[11px] text-zinc-500 truncate">
                        {getDomain(b.url)}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => favMutation.mutate(b.id)}
                    className={`p-1 rounded-md transition-colors ${
                      b.is_favorite ? "text-amber-400" : "text-zinc-600 hover:text-zinc-300"
                    }`}
                    title="Toggle favorite"
                  >
                    <Star className="h-4 w-4" fill={b.is_favorite ? "currentColor" : "none"} />
                  </button>
                </div>
                {b.description && (
                  <p className="text-xs text-zinc-400 mt-3 line-clamp-2">{b.description}</p>
                )}
              </div>

              <div className="flex items-center justify-between mt-4 pt-3 border-t border-zinc-800/60">
                <a
                  href={b.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-indigo-400 hover:text-indigo-300 inline-flex items-center gap-1 font-medium"
                >
                  Open Link <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  onClick={() => deleteMutation.mutate(b.id)}
                  className="p-1 rounded-md text-zinc-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Delete"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((b) => (
            <div
              key={b.id}
              className="flex items-center justify-between p-3.5 rounded-xl border border-zinc-800 bg-zinc-900/40 hover:border-zinc-700 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0 pr-4">
                <Globe className="h-4 w-4 text-indigo-400 shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-medium text-zinc-100 truncate">{b.title}</div>
                  <div className="text-xs text-zinc-500 truncate">{b.url}</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => favMutation.mutate(b.id)}
                  className={`p-1.5 rounded-md ${
                    b.is_favorite ? "text-amber-400" : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  <Star className="h-4 w-4" fill={b.is_favorite ? "currentColor" : "none"} />
                </button>
                <a
                  href={b.url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-100"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
                <button
                  onClick={() => deleteMutation.mutate(b.id)}
                  className="p-1.5 rounded-md text-zinc-500 hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
