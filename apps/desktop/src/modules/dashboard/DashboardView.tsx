import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Clock, CheckSquare, Bell, Bookmark as BookmarkIcon, ArrowRight, CloudSun } from "lucide-react";
import { api } from "@/lib/api";
import { useAppStore } from "@/stores/useAppStore";

export function DashboardView() {
  const setActiveRoute = useAppStore((s) => s.setActiveRoute);
  const [now, setNow] = useState(() => new Date());
  const [weather, setWeather] = useState<{ temp: string; label: string }>({
    temp: "--°C",
    label: "Offline / Local mode",
  });

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetch("https://api.open-meteo.com/v1/forecast?latitude=20.2961&longitude=85.8245&current_weather=true")
      .then((r) => r.json())
      .then((d) => {
        if (d?.current_weather?.temperature !== undefined) {
          setWeather({
            temp: `${Math.round(d.current_weather.temperature)}°C`,
            label: `Wind ${d.current_weather.windspeed} km/h`,
          });
        }
      })
      .catch(() => {});
  }, []);

  const { data: tasks = [] } = useQuery({
    queryKey: ["tasks"],
    queryFn: api.listTasks,
  });

  const { data: bookmarks = [] } = useQuery({
    queryKey: ["bookmarks"],
    queryFn: api.listBookmarks,
  });

  const { data: reminders = [] } = useQuery({
    queryKey: ["reminders"],
    queryFn: api.listReminders,
  });

  const pendingTasks = tasks.filter((t) => t.status !== "done");
  const completedTasks = tasks.filter((t) => t.status === "done");
  const favoriteBookmarks = bookmarks.filter((b) => b.is_favorite).slice(0, 5);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Weather Widget */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 flex flex-col justify-between">
          <div className="flex items-center gap-2 text-zinc-400 text-xs font-medium uppercase tracking-wider">
            <CloudSun className="h-4 w-4 text-sky-400" />
            <span>Weather</span>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-semibold text-zinc-100">{weather.temp}</div>
            <div className="text-xs text-zinc-400 mt-1">{weather.label}</div>
          </div>
        </div>
        {/* Clock Widget */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 flex flex-col justify-between">
          <div className="flex items-center gap-2 text-zinc-400 text-xs font-medium uppercase tracking-wider">
            <Clock className="h-4 w-4 text-indigo-400" />
            <span>Local Time</span>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-semibold tracking-tight text-zinc-100 tabular-nums">
              {now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
            </div>
            <div className="text-sm text-zinc-400 mt-1">
              {now.toLocaleDateString([], { weekday: "long", month: "short", day: "numeric", year: "numeric" })}
            </div>
          </div>
        </div>

        {/* Tasks Summary Widget */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-zinc-400 text-xs font-medium uppercase tracking-wider">
              <CheckSquare className="h-4 w-4 text-emerald-400" />
              <span>Tasks</span>
            </div>
            <button
              onClick={() => setActiveRoute("tasks")}
              className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              Open <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <div className="mt-3 flex items-baseline gap-6">
            <div>
              <div className="text-3xl font-semibold text-zinc-100">{pendingTasks.length}</div>
              <div className="text-xs text-zinc-400">Pending</div>
            </div>
            <div>
              <div className="text-2xl font-semibold text-zinc-400">{completedTasks.length}</div>
              <div className="text-xs text-zinc-500">Completed</div>
            </div>
          </div>
        </div>

        {/* Reminders Widget */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-zinc-400 text-xs font-medium uppercase tracking-wider">
              <Bell className="h-4 w-4 text-amber-400" />
              <span>Reminders</span>
            </div>
            <button
              onClick={() => setActiveRoute("tasks")}
              className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              Manage <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <div className="mt-3">
            {reminders.length === 0 ? (
              <p className="text-sm text-zinc-500">No upcoming reminders.</p>
            ) : (
              <ul className="space-y-1.5">
                {reminders.slice(0, 3).map((r) => (
                  <li key={r.id} className="text-sm text-zinc-200 truncate">
                    • {r.title}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Quick Bookmarks */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-zinc-300 text-sm font-semibold">
            <BookmarkIcon className="h-4 w-4 text-indigo-400" />
            <span>Pinned Bookmarks</span>
          </div>
          <button
            onClick={() => setActiveRoute("bookmarks")}
            className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
          >
            View all <ArrowRight className="h-3 w-3" />
          </button>
        </div>
        {favoriteBookmarks.length === 0 ? (
          <p className="text-sm text-zinc-500">
            Star bookmarks in the Bookmarks module to pin them here.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {favoriteBookmarks.map((b) => (
              <a
                key={b.id}
                href={b.url}
                target="_blank"
                rel="noreferrer"
                className="p-3 rounded-lg border border-zinc-800 bg-zinc-950/60 hover:border-indigo-500/40 transition-colors"
              >
                <div className="text-sm font-medium text-zinc-100 truncate">{b.title}</div>
                <div className="text-xs text-zinc-500 truncate mt-0.5">{b.url}</div>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
