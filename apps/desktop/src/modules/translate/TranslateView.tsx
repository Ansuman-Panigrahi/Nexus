import { useState } from "react";
import { Languages, ArrowLeftRight, Loader2 } from "lucide-react";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "Hindi (हिन्दी)" },
  { code: "or", label: "Odia (ଓଡ଼ିଆ)" },
  { code: "ja", label: "Japanese (日本語)" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
];

export function TranslateView() {
  const [sourceLang, setSourceLang] = useState("en");
  const [targetLang, setTargetLang] = useState("hi");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleTranslate = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
          input
        )}&langpair=${sourceLang}|${targetLang}`
      );
      const data = await res.json();
      if (data?.responseData?.translatedText) {
        setOutput(data.responseData.translatedText);
      } else {
        setError("Translation unavailable.");
      }
    } catch {
      setError("Offline or network error. Could not reach translation service.");
    } finally {
      setLoading(false);
    }
  };

  const swapLanguages = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setInput(output);
    setOutput(input);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center gap-3 p-4 rounded-xl border border-zinc-800 bg-zinc-900/50">
        <Languages className="h-4 w-4 text-indigo-400" />
        <select
          value={sourceLang}
          onChange={(e) => setSourceLang(e.target.value)}
          className="px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-200"
        >
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>
              {l.label}
            </option>
          ))}
        </select>
        <button
          onClick={swapLanguages}
          className="p-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
          title="Swap languages"
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
        </button>
        <select
          value={targetLang}
          onChange={(e) => setTargetLang(e.target.value)}
          className="px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-200"
        >
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>
              {l.label}
            </option>
          ))}
        </select>
        <button
          onClick={handleTranslate}
          disabled={loading}
          className="ml-auto px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-medium text-white inline-flex items-center gap-1.5"
        >
          {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          Translate
        </button>
      </div>

      {error && (
        <div className="text-xs text-amber-400 bg-amber-950/30 border border-amber-900/50 px-3 py-2 rounded-lg">
          {error}
        </div>
      )}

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
