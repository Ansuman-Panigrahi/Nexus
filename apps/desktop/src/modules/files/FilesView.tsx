import { useState } from "react";
import { FolderOpen, File, Search, FileText, Image as ImageIcon } from "lucide-react";

interface LocalEntry {
  name: string;
  size: number;
  type: string;
  lastModified: number;
  file: File;
}

export function FilesView() {
  const [entries, setEntries] = useState<LocalEntry[]>([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<LocalEntry | null>(null);
  const [previewText, setPreviewText] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const handlePickFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const list = files.map((f) => ({
      name: f.name,
      size: f.size,
      type: f.type || "file",
      lastModified: f.lastModified,
      file: f,
    }));
    setEntries(list);
    setSelected(null);
    setPreviewText(null);
    setPreviewImage(null);
  };

  const openPreview = async (entry: LocalEntry) => {
    setSelected(entry);
    setPreviewText(null);
    setPreviewImage(null);
    if (entry.type.startsWith("image/")) {
      setPreviewImage(URL.createObjectURL(entry.file));
    } else if (
      entry.type.startsWith("text/") ||
      /\.(json|md|ts|tsx|js|rs|toml|css|html|txt|log)$/i.test(entry.name)
    ) {
      const text = await entry.file.text();
      setPreviewText(text.slice(0, 8000));
    }
  };

  const filtered = entries.filter((e) =>
    e.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border border-zinc-800 bg-zinc-900/50">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
            <FolderOpen className="h-4 w-4 text-indigo-400" />
            <span>Local File Inspector</span>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">
            Select files to search, inspect metadata, and preview text, code, or images locally.
          </p>
        </div>
        <label className="cursor-pointer px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white">
          Open Files
          <input type="file" multiple className="hidden" onChange={handlePickFiles} />
        </label>
      </div>

      <div className="relative">
        <Search className="h-4 w-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Filter loaded files..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-2 rounded-lg bg-zinc-900/60 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-1.5 max-h-[460px] overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-sm text-zinc-500 border border-dashed border-zinc-800 rounded-xl">
              Click "Open Files" to inspect and preview files.
            </div>
          ) : (
            filtered.map((f, i) => (
              <button
                key={i}
                onClick={() => openPreview(f)}
                className={`w-full text-left flex items-center justify-between p-3 rounded-lg border transition-colors ${
                  selected?.name === f.name
                    ? "border-indigo-500/40 bg-indigo-500/10"
                    : "border-zinc-800 bg-zinc-900/40 hover:border-zinc-700"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {f.type.startsWith("image/") ? (
                    <ImageIcon className="h-4 w-4 text-sky-400 shrink-0" />
                  ) : (
                    <FileText className="h-4 w-4 text-zinc-400 shrink-0" />
                  )}
                  <span className="text-sm text-zinc-100 truncate">{f.name}</span>
                </div>
                <span className="text-xs text-zinc-500 shrink-0 ml-2">
                  {(f.size / 1024).toFixed(1)} KB
                </span>
              </button>
            ))
          )}
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 min-h-[260px] flex flex-col">
          {selected ? (
            <>
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-zinc-800">
                <div className="text-sm font-semibold text-zinc-100 truncate">{selected.name}</div>
                <div className="text-xs text-zinc-500">
                  {new Date(selected.lastModified).toLocaleDateString()}
                </div>
              </div>
              {previewImage && (
                <img src={previewImage} alt={selected.name} className="max-h-80 object-contain rounded-lg mx-auto" />
              )}
              {previewText !== null && (
                <pre className="flex-1 overflow-auto font-mono text-xs text-zinc-300 bg-zinc-950 p-3 rounded-lg border border-zinc-800 max-h-80">
                  {previewText}
                </pre>
              )}
              {!previewImage && previewText === null && (
                <div className="flex-1 flex items-center justify-center text-xs text-zinc-500">
                  <File className="h-4 w-4 mr-2" />
                  Binary file ({selected.type || "unknown"}, {(selected.size / 1024).toFixed(1)} KB)
                </div>
              )}
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-sm text-zinc-500">
              Select a file on the left to preview.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
