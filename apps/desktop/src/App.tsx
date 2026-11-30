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
      <DesktopShell>
        <ModuleView />
      </DesktopShell>
      <CommandPalette />
    </QueryClientProvider>
  );
}

export default App;
