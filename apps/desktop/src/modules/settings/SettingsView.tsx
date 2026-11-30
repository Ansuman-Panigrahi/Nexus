import { Download } from "lucide-react";
import { api } from "@/lib/api";

export function SettingsView() {
  const handleExportBackup = async () => {
    const [bookmarks, tasks, reminders] = await Promise.all([
      api.listBookmarks(),
      api.listTasks(),
      api.listReminders(),
    ]);
    const payload = {
      exportedAt: new Date().toISOString(),
      version: "0.1.0",
      bookmarks,
      tasks,
      reminders,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nexus-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-zinc-100">
            Data & Backup
          </h2>
          <p className="text-sm text-zinc-400 mt-1">
            All Nexus data is stored locally in SQLite on your Windows machine.
          </p>
        </div>
        <button
          onClick={handleExportBackup}
          className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white inline-flex items-center gap-2"
        >
          <Download className="h-4 w-4" />
          Export JSON Backup
        </button>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
        <h2 className="text-base font-semibold text-zinc-100">About Nexus</h2>
        <p className="text-sm text-zinc-400 mt-1">
          Nexus Personal Productivity Suite v0.1.0 — Windows Desktop (Tauri 2 + Rust + React).
        </p>
      </div>
    </div>
  );
}
