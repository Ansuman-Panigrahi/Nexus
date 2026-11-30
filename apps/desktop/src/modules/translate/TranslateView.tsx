import { useState } from "react";
import { Languages } from "lucide-react";

export function TranslateView() {
  const [sourceLang, setSourceLang] = useState("en");
  const [targetLang, setTargetLang] = useState("es");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");

  const handleTranslate = () => {
    if (!input.trim()) return;
    setOutput(
      `[Offline preview: ${sourceLang.toUpperCase()} → ${targetLang.toUpperCase()}] ${input}`
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="flex items-center gap-3 p-4 rounded-xl border border-zinc-800 bg-zinc-900/50">
        <Languages className="h-4 w-4 text-indigo-400" />
        <select
          value={sourceLang}
          onChange={(e) => setSourceLang(e.target.value)}
          className="px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-200"
        >
          <option value="en">English</option>
          <option value="es">Spanish</option>
          <option value="fr">French</option>
          <option value="de">German</option>
          <option value="hi">Hindi</option>
        </select>
        <span className="text-zinc-500 text-xs">→</span>
        <select
          value={targetLang}
          onChange={(e) => setTargetLang(e.target.value)}
          className="px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-200"
        >
          <option value="es">Spanish</option>
          <option value="en">English</option>
          <option value="fr">French</option>
          <option value="de">German</option>
          <option value="hi">Hindi</option>
        </select>
        <button
          onClick={handleTranslate}
          className="ml-auto px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white"
        >
          Translate
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter text to translate..."
          className="h-56 p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
        />
        <textarea
          readOnly
          value={output}
          placeholder="Translation output..."
          className="h-56 p-3.5 rounded-xl bg-zinc-900/40 border border-zinc-800 text-sm text-zinc-200 focus:outline-none"
        />
      </div>
    </div>
  );
}
