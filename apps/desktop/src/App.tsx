import { useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { DesktopShell } from "@/layouts/DesktopShell";
import { useAppStore } from "@/stores/useAppStore";
import { DashboardView } from "@/modules/dashboard/DashboardView";
import { BookmarksView } from "@/modules/bookmarks/BookmarksView";
import { TasksView } from "@/modules/tasks/TasksView";
import { DeveloperToolboxView } from "@/modules/developer/DeveloperToolboxView";
import { ClipboardView } from "@/modules/clipboard/ClipboardView";
import { NotesView } from "@/modules/notes/NotesView";
import { FilesView } from "@/modules/files/FilesView";
import { TransfersView } from "@/modules/transfers/TransfersView";
import { CreativeStudioView } from "@/modules/creative/CreativeStudioView";
import { TranslateView } from "@/modules/translate/TranslateView";
import { DevicesSyncView } from "@/modules/devices/DevicesSyncView";
import { SettingsView } from "@/modules/settings/SettingsView";
import { CommandPalette } from "@/command-palette/CommandPalette";
import { useReminderWatcher } from "@/hooks/useReminderWatcher";

const queryClient = new QueryClient();

function ModuleView() {
  const activeRoute = useAppStore((s) => s.activeRoute);

  switch (activeRoute) {
    case "dashboard":
      return <DashboardView />;
    case "bookmarks":
      return <BookmarksView />;
    case "tasks":
      return <TasksView />;
    case "developer":
      return <DeveloperToolboxView />;
    case "clipboard":
      return <ClipboardView />;
    case "notes":
      return <NotesView />;
    case "files":
      return <FilesView />;
    case "transfers":
      return <TransfersView />;
    case "creative":
      return <CreativeStudioView />;
    case "translate":
      return <TranslateView />;
    case "devices":
      return <DevicesSyncView />;
    case "settings":
      return <SettingsView />;
  }
}

function AppShell() {
  const { activeAlert, dismissAlert } = useReminderWatcher();

  return (
    <>
      <DesktopShell>
        <ModuleView />
      </DesktopShell>
      <CommandPalette />
      {activeAlert && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border border-amber-500/40 bg-zinc-900 p-4 shadow-2xl">
          <div className="text-xs font-semibold text-amber-400 uppercase tracking-wider">
            Reminder Due
          </div>
          <div className="text-sm font-medium text-zinc-100 mt-1">
            {activeAlert.title}
          </div>
          <button
            onClick={dismissAlert}
            className="mt-3 px-3 py-1 rounded-md bg-amber-500/20 hover:bg-amber-500/30 text-xs text-amber-300"
          >
            Dismiss
          </button>
        </div>
      )}
    </>
  );
}

export function App() {
  const { commandPaletteOpen, setCommandPaletteOpen } = useAppStore();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  return (
    <QueryClientProvider client={queryClient}>
      <AppShell />
    </QueryClientProvider>
  );
}

export default App;
