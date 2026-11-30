import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, CheckCircle2, Circle, Trash2, Bell } from "lucide-react";
import { api } from "@/lib/api";

export function TasksView() {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");

  const [remTitle, setRemTitle] = useState("");
  const [remTime, setRemTime] = useState("");

  const { data: tasks = [] } = useQuery({
    queryKey: ["tasks"],
    queryFn: api.listTasks,
  });

  const { data: reminders = [] } = useQuery({
    queryKey: ["reminders"],
    queryFn: api.listReminders,
  });

  const createTask = useMutation({
    mutationFn: () =>
      api.createTask(title.trim(), priority, dueDate ? dueDate : null),
    onSuccess: () => {
      setTitle("");
      setDueDate("");
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  const toggleTask = useMutation({
    mutationFn: (id: string) => api.toggleTaskStatus(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
  });

  const deleteTask = useMutation({
    mutationFn: (id: string) => api.deleteTask(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
  });

  const createReminder = useMutation({
    mutationFn: () => api.createReminder(remTitle.trim(), remTime),
    onSuccess: () => {
      setRemTitle("");
      setRemTime("");
      queryClient.invalidateQueries({ queryKey: ["reminders"] });
    },
  });

  const deleteReminder = useMutation({
    mutationFn: (id: string) => api.deleteReminder(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["reminders"] }),
  });

  return (
    <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Tasks Column */}
      <div className="lg:col-span-2 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (title.trim()) createTask.mutate();
          }}
          className="flex flex-wrap gap-2.5 p-4 rounded-xl border border-zinc-800 bg-zinc-900/50"
        >
          <input
            type="text"
            placeholder="Add a new task..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="flex-1 min-w-[200px] px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-200 focus:outline-none focus:border-indigo-500"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <input
            type="date"
            value={dueDate}
            onClick={(e) => (e.currentTarget as HTMLInputElement).showPicker?.()}
            onChange={(e) => setDueDate(e.target.value)}
            className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white flex items-center gap-1.5"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        </form>

        <div className="space-y-2">
          {tasks.length === 0 ? (
            <div className="text-center py-10 text-sm text-zinc-500 border border-dashed border-zinc-800 rounded-xl">
              No tasks yet.
            </div>
          ) : (
            tasks.map((t) => {
              const done = t.status === "done";
              return (
                <div
                  key={t.id}
                  className="flex items-center justify-between p-3.5 rounded-xl border border-zinc-800 bg-zinc-900/40"
                >
                  <button
                    onClick={() => toggleTask.mutate(t.id)}
                    className="flex items-center gap-3 min-w-0 text-left"
                  >
                    {done ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="h-5 w-5 text-zinc-500 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div
                        className={`text-sm font-medium truncate ${
                          done ? "line-through text-zinc-500" : "text-zinc-100"
                        }`}
                      >
                        {t.title}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-zinc-500 mt-0.5">
                        <span className="capitalize">{t.priority}</span>
                        {t.due_date && <span>• Due {t.due_date}</span>}
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={() => deleteTask.mutate(t.id)}
                    className="p-1.5 rounded-md text-zinc-500 hover:text-red-400"
                    title="Delete task"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Reminders Column */}
      <div className="space-y-4">
        <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/50 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-200">
            <Bell className="h-4 w-4 text-amber-400" />
            <span>New Reminder</span>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (remTitle.trim() && remTime) createReminder.mutate();
            }}
            className="space-y-2.5"
          >
            <input
              type="text"
              placeholder="Remind me to..."
              value={remTitle}
              onChange={(e) => setRemTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
            <input
              type="datetime-local"
              value={remTime}
              onClick={(e) => (e.currentTarget as HTMLInputElement).showPicker?.()}
              onChange={(e) => setRemTime(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
            />
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const d = new Date(Date.now() + 3600_000);
                  setRemTime(new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16));
                }}
                className="flex-1 py-1 rounded bg-zinc-800/80 hover:bg-zinc-700 text-[11px] text-zinc-300"
              >
                +1 Hour
              </button>
              <button
                type="button"
                onClick={() => {
                  const d = new Date();
                  d.setDate(d.getDate() + 1);
                  d.setHours(9, 0, 0, 0);
                  setRemTime(new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16));
                }}
                className="flex-1 py-1 rounded bg-zinc-800/80 hover:bg-zinc-700 text-[11px] text-zinc-300"
              >
                Tomorrow 9 AM
              </button>
            </div>
            <button
              type="submit"
              className="w-full py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-sm font-medium text-zinc-100"
            >
              Set Reminder
            </button>
          </form>
        </div>

        <div className="space-y-2">
          {reminders.map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between p-3 rounded-xl border border-zinc-800 bg-zinc-900/40"
            >
              <div className="min-w-0 pr-2">
                <div className="text-sm text-zinc-100 truncate">{r.title}</div>
                <div className="text-xs text-zinc-500">
                  {new Date(r.remind_at).toLocaleString()}
                </div>
              </div>
              <button
                onClick={() => deleteReminder.mutate(r.id)}
                className="p-1 text-zinc-500 hover:text-red-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
