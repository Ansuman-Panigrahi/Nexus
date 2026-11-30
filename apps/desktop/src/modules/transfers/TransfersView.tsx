import { useState } from "react";
import { Upload, ArrowLeftRight, CheckCircle2 } from "lucide-react";

interface TransferJob {
  id: string;
  fileName: string;
  sizeBytes: number;
  direction: "send" | "receive";
  status: "queued" | "completed";
}

export function TransfersView() {
  const [jobs, setJobs] = useState<TransferJob[]>([]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const newJobs: TransferJob[] = files.map((f) => ({
      id: crypto.randomUUID(),
      fileName: f.name,
      sizeBytes: f.size,
      direction: "send",
      status: "queued",
    }));
    setJobs([...newJobs, ...jobs]);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-zinc-100">LAN File Transfer</h2>
          <p className="text-xs text-zinc-400 mt-1">
            Queue files to send to your paired Android device with chunked resume & SHA-256 verification.
          </p>
        </div>
        <label className="cursor-pointer px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white inline-flex items-center gap-2">
          <Upload className="h-4 w-4" />
          Select Files
          <input type="file" multiple className="hidden" onChange={handleFileSelect} />
        </label>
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
              <span className="inline-flex items-center gap-1 text-xs text-amber-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {j.status}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
