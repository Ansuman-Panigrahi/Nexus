import { useState, useEffect } from "react";
import { Plus, Copy, Check, Trash2 } from "lucide-react";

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
  };

  const copySnippet = (s: Snippet) => {
    navigator.clipboard.writeText(s.content);
    setCopiedId(s.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <form onSubmit={addSnippet} className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/50 space-y-3">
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
            className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-200 focus:outline-none focus:border-indigo-500"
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
          className="w-full h-24 p-3 rounded-lg bg-zinc-950 border border-zinc-800 font-mono text-xs text-zinc-100 focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white inline-flex items-center gap-1.5"
        >
          <Plus className="h-4 w-4" />
          Save Snippet
        </button>
      </form>

      <div className="space-y-3">
        {snippets.map((s) => (
          <div key={s.id} className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/40 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-zinc-100">{s.title}</span>
                <span className="px-2 py-0.5 rounded bg-zinc-800 text-[10px] font-mono text-zinc-400">
                  {s.language}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => copySnippet(s)}
                  className="px-2.5 py-1 rounded-md bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 inline-flex items-center gap-1"
                >
                  {copiedId === s.id ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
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
            <pre className="p-3 rounded-lg bg-zinc-950 border border-zinc-800/80 font-mono text-xs text-zinc-300 overflow-x-auto">
              {s.content}
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
}
