import { invoke } from "@tauri-apps/api/core";

export interface Bookmark {
  id: string;
  title: string;
  url: string;
  description: string;
  folder_id?: string | null;
  is_favorite: boolean;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: "todo" | "done" | string;
  priority: "low" | "medium" | "high" | string;
  due_date?: string | null;
  completed_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Reminder {
  id: string;
  title: string;
  remind_at: string;
  is_triggered: boolean;
  task_id?: string | null;
  created_at: string;
}

const isTauri = () =>
  typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

function readLocal<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, data: T[]) {
  localStorage.setItem(key, JSON.stringify(data));
}

export const api = {
  async listBookmarks(): Promise<Bookmark[]> {
    if (isTauri()) return invoke<Bookmark[]>("list_bookmarks");
    return readLocal<Bookmark>("nexus_bookmarks", []);
  },
  async createBookmark(
    title: string,
    url: string,
    description?: string
  ): Promise<Bookmark> {
    if (isTauri()) {
      return invoke<Bookmark>("create_bookmark", { title, url, description });
    }
    const items = readLocal<Bookmark>("nexus_bookmarks", []);
    const now = new Date().toISOString();
    const item: Bookmark = {
      id: crypto.randomUUID(),
      title,
      url,
      description: description ?? "",
      is_favorite: false,
      created_at: now,
      updated_at: now,
    };
    writeLocal("nexus_bookmarks", [item, ...items]);
    return item;
  },
  async toggleBookmarkFavorite(id: string): Promise<void> {
    if (isTauri()) return invoke("toggle_bookmark_favorite", { id });
    const items = readLocal<Bookmark>("nexus_bookmarks", []);
    writeLocal(
      "nexus_bookmarks",
      items.map((b) =>
        b.id === id ? { ...b, is_favorite: !b.is_favorite } : b
      )
    );
  },
  async deleteBookmark(id: string): Promise<void> {
    if (isTauri()) return invoke("delete_bookmark", { id });
    const items = readLocal<Bookmark>("nexus_bookmarks", []);
    writeLocal(
      "nexus_bookmarks",
      items.filter((b) => b.id !== id)
    );
  },

  async listTasks(): Promise<Task[]> {
    if (isTauri()) return invoke<Task[]>("list_tasks");
    return readLocal<Task>("nexus_tasks", []);
  },
  async createTask(
    title: string,
    priority?: string,
    due_date?: string | null
  ): Promise<Task> {
    if (isTauri()) {
      return invoke<Task>("create_task", {
        title,
        priority,
        dueDate: due_date ?? null,
      });
    }
    const items = readLocal<Task>("nexus_tasks", []);
    const now = new Date().toISOString();
    const item: Task = {
      id: crypto.randomUUID(),
      title,
      description: "",
      status: "todo",
      priority: priority ?? "medium",
      due_date: due_date ?? null,
      completed_at: null,
      created_at: now,
      updated_at: now,
    };
    writeLocal("nexus_tasks", [item, ...items]);
    return item;
  },
  async toggleTaskStatus(id: string): Promise<void> {
    if (isTauri()) return invoke("toggle_task_status", { id });
    const items = readLocal<Task>("nexus_tasks", []);
    writeLocal(
      "nexus_tasks",
      items.map((t) =>
        t.id === id
          ? {
              ...t,
              status: t.status === "done" ? "todo" : "done",
              completed_at:
                t.status === "done" ? null : new Date().toISOString(),
            }
          : t
      )
    );
  },
  async deleteTask(id: string): Promise<void> {
    if (isTauri()) return invoke("delete_task", { id });
    const items = readLocal<Task>("nexus_tasks", []);
    writeLocal(
      "nexus_tasks",
      items.filter((t) => t.id !== id)
    );
  },

  async listReminders(): Promise<Reminder[]> {
    if (isTauri()) return invoke<Reminder[]>("list_reminders");
    return readLocal<Reminder>("nexus_reminders", []);
  },
  async createReminder(title: string, remind_at: string): Promise<Reminder> {
    if (isTauri()) {
      return invoke<Reminder>("create_reminder", {
        title,
        remindAt: remind_at,
      });
    }
    const items = readLocal<Reminder>("nexus_reminders", []);
    const item: Reminder = {
      id: crypto.randomUUID(),
      title,
      remind_at,
      is_triggered: false,
      created_at: new Date().toISOString(),
    };
    writeLocal("nexus_reminders", [item, ...items]);
    return item;
  },
  async deleteReminder(id: string): Promise<void> {
    if (isTauri()) return invoke("delete_reminder", { id });
    const items = readLocal<Reminder>("nexus_reminders", []);
    writeLocal(
      "nexus_reminders",
      items.filter((r) => r.id !== id)
    );
  },
  async getLocalIp(): Promise<string> {
    if (isTauri()) return invoke<string>("get_local_ip");
    const host = window.location.hostname;
    return host && host !== "localhost" && host !== "127.0.0.1"
      ? host
      : "your-pc-lan-ip";
  },
};
