import React from "react";
import {
  LayoutDashboard,
  Bookmark,
  CheckSquare,
  Wrench,
  Clipboard,
  FileText,
  FolderOpen,
  ArrowLeftRight,
  Image,
  Languages,
  Laptop,
  Settings,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { NAV_ITEMS, type NavRouteId } from "@/navigation/routes";
import { useAppStore } from "@/stores/useAppStore";

const ICONS: Record<NavRouteId, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  bookmarks: Bookmark,
  tasks: CheckSquare,
  developer: Wrench,
  clipboard: Clipboard,
  notes: FileText,
  files: FolderOpen,
  transfers: ArrowLeftRight,
  creative: Image,
  translate: Languages,
  devices: Laptop,
  settings: Settings,
};

interface DesktopShellProps {
  children: React.ReactNode;
}

export function DesktopShell({ children }: DesktopShellProps) {
  const {
    activeRoute,
    sidebarCollapsed,
    setActiveRoute,
    toggleSidebar,
    setCommandPaletteOpen,
  } = useAppStore();

  return (
    <div className="flex h-screen w-screen bg-zinc-950 text-zinc-100 overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`flex flex-col border-r border-zinc-800/80 bg-zinc-900/60 transition-all duration-200 ${
          sidebarCollapsed ? "w-16" : "w-60"
        }`}
      >
        <div className="flex h-14 items-center justify-between px-3 border-b border-zinc-800/80">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2 px-1">
              <div className="h-6 w-6 rounded-md bg-indigo-500 flex items-center justify-center font-bold text-xs text-white">
                N
              </div>
              <span className="font-semibold tracking-tight text-sm">Nexus</span>
            </div>
          )}
          <button
            onClick={toggleSidebar}
            className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = ICONS[item.id];
            const isActive = activeRoute === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveRoute(item.id)}
                title={sidebarCollapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-indigo-500/15 text-indigo-400 border border-indigo-500/20"
                    : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60 border border-transparent"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-14 border-b border-zinc-800/80 bg-zinc-950/80 flex items-center justify-between px-6 shrink-0">
          <h1 className="text-sm font-semibold text-zinc-200 capitalize">
            {NAV_ITEMS.find((i) => i.id === activeRoute)?.label ?? "Nexus"}
          </h1>
          <button
            onClick={() => setCommandPaletteOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-400 hover:text-zinc-200 hover:border-zinc-700 transition-colors"
          >
            <Search className="h-3.5 w-3.5" />
            <span>Search or run command...</span>
            <kbd className="ml-2 px-1.5 py-0.5 text-[10px] font-mono bg-zinc-800 text-zinc-400 rounded">
              Ctrl+K
            </kbd>
          </button>
        </header>

        {/* Module Viewport */}
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
