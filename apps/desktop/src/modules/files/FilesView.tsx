import { useState } from "react";
import { FolderOpen, File, Search } from "lucide-react";

interface LocalEntry {
  name: string;
  size: number;
  type: string;
}

export function FilesView() {
  const [entries, setEntries] = useState<LocalEntry[]>([]);
  const [search, setSearch] = useState("");

  const handlePickFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    setEntries(
      files.map((f) => ({
        name: f.name,
        size: f.size,
        type: f.type || "file",
      }))
    );
  };

  const filtered = entries.filter((e) =>
    e.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex items-center justify-between gap-4 p-4 rounded-xl border border-zinc-800 bg-zinc-900/50">
        <div className="flex items-center gap-2 text-sm text-zinc-300">
          <FolderOpen className="h-4 w-4 text-indigo-400" />
          <span>Local File Workspace</span>
        </div>
        <label className="cursor-pointer px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white">
          Inspect Files
          <input type="file" multiple className="hidden" onChange={handlePickFiles} />
        </label>
      </div>

      <div className="relative">
        <Search className="h-4 w-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Filter files..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-2 rounded-lg bg-zinc-900/60 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
        />
      </div>

      <div className="space-y-1.5">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-sm text-zinc-500 border border-dashed border-zinc-800 rounded-xl">
            Select files to inspect or search.
          </div>
        ) : (
          filtered.map((f, i) => (
            <div
              key={i}
              className="flex items-center justify-between p-3 rounded-lg border border-zinc-800 bg-zinc-900/40"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <File className="h-4 w-4 text-zinc-400 shrink-0" />
                <span className="text-sm text-zinc-100 truncate">{f.name}</span>
              </div>
              <span className="text-xs text-zinc-500">{(f.size / 1024).toFixed(1)} KB</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
