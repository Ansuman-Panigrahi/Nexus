import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Star, Trash2, ExternalLink, Search } from "lucide-react";
import { api } from "@/lib/api";

export function BookmarksView() {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [search, setSearch] = useState("");

  const { data: bookmarks = [] } = useQuery({
    queryKey: ["bookmarks"],
    queryFn: api.listBookmarks,
  });

  const createMutation = useMutation({
    mutationFn: () => api.createBookmark(title.trim(), url.trim()),
    onSuccess: () => {
      setTitle("");
      setUrl("");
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

  const filtered = bookmarks.filter(
    (b) =>
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.url.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (title.trim() && url.trim()) createMutation.mutate();
        }}
        className="flex flex-col sm:flex-row gap-3 p-4 rounded-xl border border-zinc-800 bg-zinc-900/50"
      >
        <input
          type="text"
          placeholder="Title (e.g. Tauri Docs)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="flex-1 px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
        />
        <input
          type="url"
          placeholder="https://..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="flex-1 px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white flex items-center justify-center gap-1.5 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Bookmark
        </button>
      </form>

      <div className="relative">
        <Search className="h-4 w-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Filter bookmarks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-2 rounded-lg bg-zinc-900/60 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
        />
      </div>

      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-sm text-zinc-500 border border-dashed border-zinc-800 rounded-xl">
            No bookmarks found. Add one above!
          </div>
        ) : (
          filtered.map((b) => (
            <div
              key={b.id}
              className="flex items-center justify-between p-3.5 rounded-xl border border-zinc-800 bg-zinc-900/40 hover:border-zinc-700 transition-colors"
            >
              <div className="min-w-0 pr-4">
                <div className="text-sm font-medium text-zinc-100 truncate">{b.title}</div>
                <div className="text-xs text-zinc-500 truncate">{b.url}</div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => favMutation.mutate(b.id)}
                  className={`p-1.5 rounded-md transition-colors ${
                    b.is_favorite ? "text-amber-400" : "text-zinc-500 hover:text-zinc-300"
                  }`}
                  title="Toggle favorite"
                >
                  <Star className="h-4 w-4" fill={b.is_favorite ? "currentColor" : "none"} />
                </button>
                <a
                  href={b.url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-100"
                  title="Open URL"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
                <button
                  onClick={() => deleteMutation.mutate(b.id)}
                  className="p-1.5 rounded-md text-zinc-500 hover:text-red-400 transition-colors"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
