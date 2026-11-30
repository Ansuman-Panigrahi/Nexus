import { useEffect, useRef, useState } from "react";
import { Braces, Clock, KeyRound, Regex, Copy, Check, QrCode, Download } from "lucide-react";
import QRCode from "qrcode";

type ToolTab = "json" | "datetime" | "encoders" | "regex" | "qr";

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="px-2.5 py-1 rounded-md bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 inline-flex items-center gap-1"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

function JsonTool() {
  const [input, setInput] = useState('{"nexus":"ready","version":1}');
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const format = (spaces: number) => {
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, spaces));
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <button onClick={() => format(2)} className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white">
          Format (2 spaces)
        </button>
        <button onClick={() => format(0)} className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-200">
          Minify
        </button>
        {output && <CopyButton text={output} />}
      </div>
      {error && <div className="text-xs text-red-400 bg-red-950/40 border border-red-900/50 p-2.5 rounded-lg">{error}</div>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste JSON here..."
          className="h-80 p-3 rounded-xl bg-zinc-950 border border-zinc-800 font-mono text-xs text-zinc-100 focus:outline-none focus:border-indigo-500"
        />
        <textarea
          readOnly
          value={output}
          placeholder="Formatted output..."
          className="h-80 p-3 rounded-xl bg-zinc-950 border border-zinc-800 font-mono text-xs text-emerald-300 focus:outline-none"
        />
      </div>
    </div>
  );
}

function DateTimeTool() {
  const [epochInput, setEpochInput] = useState(() => String(Math.floor(Date.now() / 1000)));
  const num = Number(epochInput);
  const dateObj = !Number.isNaN(num) ? new Date(epochInput.length > 10 ? num : num * 1000) : null;
  const isValid = dateObj && !Number.isNaN(dateObj.getTime());

  return (
    <div className="space-y-4 max-w-xl">
      <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-950/60 flex items-center justify-between">
        <div>
          <div className="text-xs text-zinc-400">Current Unix Timestamp (seconds)</div>
          <div className="text-xl font-mono text-zinc-100 mt-1">{Math.floor(Date.now() / 1000)}</div>
        </div>
        <button
          onClick={() => setEpochInput(String(Math.floor(Date.now() / 1000)))}
          className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200"
        >
          Use Now
        </button>
      </div>
      <div className="space-y-2">
        <label className="text-xs text-zinc-400">Unix Timestamp (s or ms)</label>
        <input
          type="text"
          value={epochInput}
          onChange={(e) => setEpochInput(e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 font-mono text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
        />
      </div>
      {isValid ? (
        <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/50 space-y-1.5 text-sm">
          <div><span className="text-zinc-400">UTC:</span> <span className="font-mono text-zinc-100">{dateObj.toUTCString()}</span></div>
          <div><span className="text-zinc-400">ISO 8601:</span> <span className="font-mono text-zinc-100">{dateObj.toISOString()}</span></div>
          <div><span className="text-zinc-400">Local:</span> <span className="font-mono text-zinc-100">{dateObj.toLocaleString()}</span></div>
        </div>
      ) : (
        <div className="text-xs text-red-400">Invalid timestamp</div>
      )}
    </div>
  );
}

function EncodersTool() {
  const [text, setText] = useState("Hello Nexus");
  const [uuid, setUuid] = useState(() => crypto.randomUUID());
  const [sha256, setSha256] = useState("");

  const computeHash = async () => {
    const data = new TextEncoder().encode(text);
    const hash = await crypto.subtle.digest("SHA-256", data);
    setSha256(Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, "0")).join(""));
  };

  let base64 = "";
  try {
    base64 = btoa(text);
  } catch {
    base64 = "Invalid input for Base64";
  }

  return (
    <div className="space-y-4 max-w-2xl">
      <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/40 flex items-center justify-between">
        <div>
          <div className="text-xs text-zinc-400">UUID v4</div>
          <div className="font-mono text-sm text-zinc-100 mt-0.5">{uuid}</div>
        </div>
        <div className="flex items-center gap-2">
          <CopyButton text={uuid} />
          <button
            onClick={() => setUuid(crypto.randomUUID())}
            className="px-3 py-1 rounded-md bg-indigo-600 hover:bg-indigo-500 text-xs text-white"
          >
            Regenerate
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-xs text-zinc-400">Input Text</label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full h-24 p-3 rounded-xl bg-zinc-950 border border-zinc-800 font-mono text-xs text-zinc-100 focus:outline-none focus:border-indigo-500"
        />
      </div>

      <div className="grid grid-cols-1 gap-3">
        <div className="p-3 rounded-xl border border-zinc-800 bg-zinc-950/60">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-zinc-400">Base64</span>
            <CopyButton text={base64} />
          </div>
          <div className="font-mono text-xs text-zinc-200 break-all">{base64}</div>
        </div>
        <div className="p-3 rounded-xl border border-zinc-800 bg-zinc-950/60">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-zinc-400">URL Encoded</span>
            <CopyButton text={encodeURIComponent(text)} />
          </div>
          <div className="font-mono text-xs text-zinc-200 break-all">{encodeURIComponent(text)}</div>
        </div>
        <div className="p-3 rounded-xl border border-zinc-800 bg-zinc-950/60">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-zinc-400">SHA-256</span>
            <button onClick={computeHash} className="px-2.5 py-1 rounded-md bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200">
              Compute
            </button>
          </div>
          <div className="font-mono text-xs text-emerald-300 break-all">{sha256 || "Click Compute"}</div>
        </div>
      </div>
    </div>
  );
}

function RegexTool() {
  const [pattern, setPattern] = useState("\\b\\w{5}\\b");
  const [flags, setFlags] = useState("g");
  const [sample, setSample] = useState("Nexus builds local first tools.");

  let matches: string[] = [];
  let error = "";
  try {
    const re = new RegExp(pattern, flags);
    matches = Array.from(sample.matchAll(re.global ? re : new RegExp(pattern, flags + "g"))).map((m) => m[0]);
  } catch (e) {
    error = (e as Error).message;
  }

  return (
    <div className="space-y-3 max-w-2xl">
      <div className="flex gap-2">
        <input
          type="text"
          value={pattern}
          onChange={(e) => setPattern(e.target.value)}
          placeholder="Regex pattern"
          className="flex-1 px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 font-mono text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
        />
        <input
          type="text"
          value={flags}
          onChange={(e) => setFlags(e.target.value)}
          placeholder="Flags"
          className="w-20 px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 font-mono text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
        />
      </div>
      {error && <div className="text-xs text-red-400">{error}</div>}
      <textarea
        value={sample}
        onChange={(e) => setSample(e.target.value)}
        className="w-full h-32 p-3 rounded-xl bg-zinc-950 border border-zinc-800 font-mono text-xs text-zinc-100 focus:outline-none focus:border-indigo-500"
      />
      <div className="p-3 rounded-xl border border-zinc-800 bg-zinc-900/50">
        <div className="text-xs text-zinc-400 mb-2">Matches ({matches.length})</div>
        <div className="flex flex-wrap gap-1.5">
          {matches.map((m, i) => (
            <span key={i} className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono text-xs">
              {m}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function QrTool() {
  const [text, setText] = useState("https://nexus.local");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current && text.trim()) {
      QRCode.toCanvas(canvasRef.current, text, { width: 220, margin: 2 }).catch(() => {});
    }
  }, [text]);

  const downloadPng = () => {
    if (!canvasRef.current) return;
    const a = document.createElement("a");
    a.href = canvasRef.current.toDataURL("image/png");
    a.download = "nexus-qr.png";
    a.click();
  };

  return (
    <div className="max-w-xl space-y-4">
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Enter URL or text to encode..."
        className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
      />
      <div className="p-6 rounded-xl border border-zinc-800 bg-zinc-900/50 flex flex-col items-center gap-4">
        <canvas ref={canvasRef} className="rounded-lg bg-white p-2" />
        <button
          onClick={downloadPng}
          className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white inline-flex items-center gap-1.5"
        >
          <Download className="h-4 w-4" />
          Download PNG
        </button>
      </div>
    </div>
  );
}

export function DeveloperToolboxView() {
  const [tab, setTab] = useState<ToolTab>("json");

  const tabs: { id: ToolTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "json", label: "JSON", icon: Braces },
    { id: "datetime", label: "Date & Time", icon: Clock },
    { id: "encoders", label: "Encoders & Hash", icon: KeyRound },
    { id: "regex", label: "Regex Tester", icon: Regex },
    { id: "qr", label: "QR Generator", icon: QrCode },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="flex flex-wrap gap-2 border-b border-zinc-800 pb-3">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                active
                  ? "bg-indigo-500/15 text-indigo-300 border border-indigo-500/30"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 border border-transparent"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === "json" && <JsonTool />}
      {tab === "datetime" && <DateTimeTool />}
      {tab === "encoders" && <EncodersTool />}
      {tab === "regex" && <RegexTool />}
      {tab === "qr" && <QrTool />}
    </div>
  );
}
