import { useState, useEffect } from "react";
import { Plus, Copy, Check, Trash2, Search, Code2 } from "lucide-react";

interface Snippet {
  id: string;
  title: string;
  content: string;
  language: string;
}

const STORAGE_KEY = "nexus_snippets";

export function ClipboardView() {
  const [snippets, setSnippets] = useState<Snippet[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    } catch {
      return [];
    }
  });
  const [title, setTitle] = useState("");
  const [language, setLanguage] = useState("text");
  const [content, setContent] = useState("");
  const [search, setSearch] = useState("");
  const [langFilter, setLangFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snippets));
  }, [snippets]);

  const addSnippet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setSnippets([
      { id: crypto.randomUUID(), title: title.trim(), content, language },
      ...snippets,
    ]);
    setTitle("");
    setContent("");
    setShowForm(false);
  };

  const copySnippet = (s: Snippet) => {
    navigator.clipboard.writeText(s.content);
    setCopiedId(s.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const filtered = snippets.filter((s) => {
    if (langFilter !== "all" && s.language !== langFilter) return false;
    const q = search.toLowerCase();
    return (
      s.title.toLowerCase().includes(q) || s.content.toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search snippets..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-zinc-900/70 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <select
            value={langFilter}
            onChange={(e) => setLangFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-zinc-900/70 border border-zinc-800 text-xs text-zinc-200"
          >
            <option value="all">All Languages</option>
            <option value="text">Text</option>
            <option value="bash">Bash / PowerShell</option>
            <option value="sql">SQL</option>
            <option value="json">JSON</option>
            <option value="typescript">TypeScript</option>
          </select>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white inline-flex items-center gap-1.5"
        >
          <Plus className="h-4 w-4" />
          New Snippet
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={addSnippet}
          className="p-4 rounded-xl border border-indigo-500/30 bg-zinc-900/70 space-y-3"
        >
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="Snippet title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-200"
            >
              <option value="text">Text</option>
              <option value="bash">Bash / PowerShell</option>
              <option value="sql">SQL</option>
              <option value="json">JSON</option>
              <option value="typescript">TypeScript</option>
            </select>
          </div>
          <textarea
            placeholder="Paste snippet content..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full h-28 p-3 rounded-lg bg-zinc-950 border border-zinc-800 font-mono text-xs text-zinc-100 focus:outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white"
          >
            Save Snippet
          </button>
        </form>
      )}

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-sm text-zinc-500 border border-dashed border-zinc-800 rounded-xl">
          <Code2 className="h-8 w-8 text-zinc-700 mx-auto mb-2" />
          No snippets found. Click "New Snippet" to save reusable commands or code.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((s) => (
            <div
              key={s.id}
              className="flex flex-col justify-between p-4 rounded-xl border border-zinc-800 bg-zinc-900/40 hover:border-zinc-700 transition-colors space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-sm font-semibold text-zinc-100 truncate">
                    {s.title}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-indigo-500/15 text-[10px] font-mono text-indigo-300 shrink-0">
                    {s.language}
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => copySnippet(s)}
                    className="px-2.5 py-1 rounded-md bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 inline-flex items-center gap-1"
                  >
                    {copiedId === s.id ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copiedId === s.id ? "Copied" : "Copy"}
                  </button>
                  <button
                    onClick={() => setSnippets(snippets.filter((x) => x.id !== s.id))}
                    className="p-1.5 rounded-md text-zinc-500 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <pre className="p-3 rounded-lg bg-zinc-950 border border-zinc-800/80 font-mono text-xs text-zinc-300 overflow-x-auto max-h-40">
                {s.content}
              </pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
