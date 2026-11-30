export type NavRouteId =
  | "dashboard"
  | "bookmarks"
  | "tasks"
  | "developer"
  | "clipboard"
  | "notes"
  | "files"
  | "transfers"
  | "creative"
  | "translate"
  | "devices"
  | "settings";

export interface NavItem {
  id: NavRouteId;
  label: string;
  section: "core" | "tools" | "system";
}

export const NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Dashboard", section: "core" },
  { id: "bookmarks", label: "Bookmarks", section: "core" },
  { id: "tasks", label: "Tasks", section: "core" },
  { id: "notes", label: "Notes", section: "core" },
  { id: "developer", label: "Developer Toolbox", section: "tools" },
  { id: "clipboard", label: "Clipboard", section: "tools" },
  { id: "files", label: "Files", section: "tools" },
  { id: "transfers", label: "Transfers", section: "tools" },
  { id: "creative", label: "Creative Studio", section: "tools" },
  { id: "translate", label: "Translate", section: "tools" },
  { id: "devices", label: "Devices & Sync", section: "system" },
  { id: "settings", label: "Settings", section: "system" },
];
