import { useEffect, useRef, useState } from "react";
import { Upload, ArrowLeftRight, CheckCircle2, QrCode, X, Send, MessageSquare, Copy } from "lucide-react";
import QRCode from "qrcode";
import { api } from "@/lib/api";

interface LanMessage {
  id: string;
  text: string;
  sender: "desktop" | "android";
  sentAt: string;
}

interface TransferJob {
  id: string;
  fileName: string;
  sizeBytes: number;
  direction: "send" | "receive";
  status: "queued" | "completed";
  shareUrl: string;
}

export function TransfersView() {
  const [jobs, setJobs] = useState<TransferJob[]>([]);
  const [qrJob, setQrJob] = useState<TransferJob | null>(null);
  const [lanIp, setLanIp] = useState("");
  const [msgInput, setMsgInput] = useState("");
  const [messages, setMessages] = useState<LanMessage[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("nexus_lan_messages") ?? "[]");
    } catch {
      return [];
    }
  });
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    localStorage.setItem("nexus_lan_messages", JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    const syncFromLan = async () => {
      try {
        const res = await fetch("http://localhost:8765/messages");
        if (res.ok) {
          const data = (await res.json()) as Array<{
            id: string;
            text: string;
            sender: "desktop" | "android";
            sent_at: string;
          }>;
          setMessages(
            data.map((m) => ({
              id: m.id,
              text: m.text,
              sender: m.sender,
              sentAt: m.sent_at,
            }))
          );
        }
      } catch {
        // ignore in web-only preview
      }
    };
    syncFromLan();
    const timer = setInterval(syncFromLan, 3000);
    return () => clearInterval(timer);
  }, []);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgInput.trim()) return;
    const msg: LanMessage = {
      id: crypto.randomUUID(),
      text: msgInput.trim(),
      sender: "desktop",
      sentAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages([msg, ...messages]);
    setMsgInput("");
    try {
      await fetch("http://localhost:8765/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: msg.id,
          text: msg.text,
          sender: msg.sender,
          sent_at: msg.sentAt,
        }),
      });
    } catch {
      // ignore in web-only preview
    }
  };

  useEffect(() => {
    api.getLocalIp().then((ip) => setLanIp(ip));
  }, []);

  useEffect(() => {
    if (qrJob && canvasRef.current) {
      const url = `http://${lanIp}:8765/share/${qrJob.id.slice(0, 8)}/${encodeURIComponent(qrJob.fileName)}`;
      QRCode.toCanvas(canvasRef.current, url, { width: 220, margin: 2 }).catch(() => {});
    }
  }, [qrJob, lanIp]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const newJobs: TransferJob[] = [];
    for (const f of files) {
      let id = crypto.randomUUID().slice(0, 8);
      let status: "queued" | "completed" = "queued";
      try {
        const res = await fetch(
          `http://localhost:8765/files/upload?name=${encodeURIComponent(f.name)}&sender=desktop`,
          { method: "POST", body: await f.arrayBuffer() }
        );
        if (res.ok) {
          const data = await res.json();
          id = data.id;
          status = "completed";
        }
      } catch {
        // fallback to local queue in web preview
      }
      newJobs.push({
        id,
        fileName: f.name,
        sizeBytes: f.size,
        direction: "send",
        status,
        shareUrl: `http://${lanIp || "localhost"}:8765/share/${id}/${encodeURIComponent(f.name)}`,
      });
    }
    setJobs([...newJobs, ...jobs]);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-zinc-100">LAN File Transfer</h2>
          <p className="text-xs text-zinc-400 mt-1">
            Queue files to send to your paired Android device or share via QR code over local Wi-Fi.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-zinc-400">PC LAN IP:</span>
            <input
              type="text"
              value={lanIp}
              onChange={(e) => setLanIp(e.target.value)}
              className="w-32 px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 font-mono text-xs text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <label className="cursor-pointer px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white inline-flex items-center gap-2">
            <Upload className="h-4 w-4" />
            Select Files
            <input type="file" multiple className="hidden" onChange={handleFileSelect} />
          </label>
        </div>
      </div>

      <div className="space-y-2">
        {jobs.length === 0 ? (
          <div className="text-center py-12 text-sm text-zinc-500 border border-dashed border-zinc-800 rounded-xl">
            No active or recent file transfers.
          </div>
        ) : (
          jobs.map((j) => (
            <div
              key={j.id}
              className="flex items-center justify-between p-3.5 rounded-xl border border-zinc-800 bg-zinc-900/40"
            >
              <div className="flex items-center gap-3 min-w-0">
                <ArrowLeftRight className="h-4 w-4 text-indigo-400 shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-medium text-zinc-100 truncate">{j.fileName}</div>
                  <div className="text-xs text-zinc-500">
                    {(j.sizeBytes / 1024).toFixed(1)} KB • {j.direction.toUpperCase()}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setQrJob(j)}
                  className="px-2.5 py-1 rounded-md bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 inline-flex items-center gap-1"
                  title="Share via QR"
                >
                  <QrCode className="h-3.5 w-3.5 text-indigo-400" />
                  Share QR
                </button>
                <span className="inline-flex items-center gap-1 text-xs text-amber-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {j.status}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* LAN Quick Messages */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
          <MessageSquare className="h-4 w-4 text-indigo-400" />
          <span>LAN Quick Messages (Desktop ↔ Android)</span>
        </div>
        <form onSubmit={sendMessage} className="flex gap-2">
          <input
            type="text"
            value={msgInput}
            onChange={(e) => setMsgInput(e.target.value)}
            placeholder="Send a text message or link to your Android device..."
            className="flex-1 px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white inline-flex items-center gap-1.5"
          >
            <Send className="h-3.5 w-3.5" />
            Send
          </button>
        </form>
        {messages.length > 0 && (
          <div className="space-y-2 max-h-52 overflow-y-auto">
            {messages.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-zinc-950/70 border border-zinc-800/80"
              >
                <div className="min-w-0">
                  <div className="text-sm text-zinc-100 break-words">{m.text}</div>
                  <div className="text-[10px] text-zinc-500 mt-0.5">
                    {m.sender.toUpperCase()} • {m.sentAt}
                  </div>
                </div>
                <button
                  onClick={() => navigator.clipboard.writeText(m.text)}
                  className="p-1.5 rounded text-zinc-400 hover:text-zinc-100 shrink-0"
                  title="Copy message"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {qrJob && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setQrJob(null)}
        >
          <div
            className="w-full max-w-sm rounded-xl border border-zinc-800 bg-zinc-900 p-5 space-y-4 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-zinc-100 truncate">
                Share: {qrJob.fileName}
              </span>
              <button onClick={() => setQrJob(null)} className="text-zinc-500 hover:text-zinc-200">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex justify-center">
              <canvas ref={canvasRef} className="rounded-lg bg-white p-2" />
            </div>
            <div className="text-[11px] font-mono text-zinc-400 break-all bg-zinc-950 p-2 rounded-lg border border-zinc-800">
              {qrJob.shareUrl}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
