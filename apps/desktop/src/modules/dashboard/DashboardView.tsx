import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Clock,
  CheckSquare,
  Bell,
  Bookmark as BookmarkIcon,
  ArrowRight,
  CloudSun,
  Droplets,
} from "lucide-react";
import { api } from "@/lib/api";
import { useAppStore } from "@/stores/useAppStore";

const CITIES = [
  { name: "Bhubaneswar", lat: 20.2961, lon: 85.8245 },
  { name: "Bengaluru", lat: 12.9716, lon: 77.5946 },
  { name: "Mumbai", lat: 19.076, lon: 72.8777 },
  { name: "New Delhi", lat: 28.6139, lon: 77.209 },
  { name: "Kolkata", lat: 22.5726, lon: 88.3639 },
  { name: "Chennai", lat: 13.0827, lon: 80.2707 },
  { name: "Hyderabad", lat: 17.385, lon: 78.4867 },
  { name: "Pune", lat: 18.5204, lon: 73.8567 },
  { name: "Tokyo", lat: 35.6762, lon: 139.6503 },
];

interface WeatherData {
  temp: string;
  rain: string;
  wind: string;
  days: { date: string; max: number; min: number; rainProb: number }[];
}

export function DashboardView() {
  const setActiveRoute = useAppStore((s) => s.setActiveRoute);
  const [now, setNow] = useState(() => new Date());
  const [selectedCity, setSelectedCity] = useState(CITIES[0]);
  const [cityQuery, setCityQuery] = useState("");
  const [cityResults, setCityResults] = useState<typeof CITIES>([]);
  const [weather, setWeather] = useState<WeatherData>({
    temp: "--°C",
    rain: "-- mm",
    wind: "Offline",
    days: [],
  });

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!cityQuery.trim()) {
      setCityResults([]);
      return;
    }
    const t = setTimeout(() => {
      fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          cityQuery
        )}&count=5&language=en&format=json`
      )
        .then((r) => r.json())
        .then((d) => {
          if (d?.results) {
            setCityResults(
              d.results.map((r: { name: string; admin1?: string; latitude: number; longitude: number }) => ({
                name: r.admin1 ? `${r.name}, ${r.admin1}` : r.name,
                lat: r.latitude,
                lon: r.longitude,
              }))
            );
          }
        })
        .catch(() => {});
    }, 300);
    return () => clearTimeout(t);
  }, [cityQuery]);

  useEffect(() => {
    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${selectedCity.lat}&longitude=${selectedCity.lon}&current=temperature_2m,precipitation,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=3`
    )
      .then((r) => r.json())
      .then((d) => {
        if (d?.current) {
          const days = (d.daily?.time ?? []).map((t: string, i: number) => ({
            date: new Date(t).toLocaleDateString([], { weekday: "short" }),
            max: Math.round(d.daily.temperature_2m_max[i]),
            min: Math.round(d.daily.temperature_2m_min[i]),
            rainProb: d.daily.precipitation_probability_max[i] ?? 0,
          }));
          setWeather({
            temp: `${Math.round(d.current.temperature_2m)}°C`,
            rain: `${d.current.precipitation ?? 0} mm`,
            wind: `${d.current.wind_speed_10m} km/h`,
            days,
          });
        }
      })
      .catch(() => {});
  }, [selectedCity]);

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
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-zinc-400 text-xs font-medium uppercase tracking-wider">
              <CloudSun className="h-4 w-4 text-sky-400" />
              <span>Weather</span>
            </div>
            <div className="relative">
              <input
                type="text"
                value={cityQuery}
                onChange={(e) => setCityQuery(e.target.value)}
                placeholder={selectedCity.name}
                className="w-28 bg-zinc-950 border border-zinc-800 rounded px-2 py-0.5 text-[11px] text-zinc-200 placeholder:text-zinc-300 focus:outline-none focus:border-indigo-500"
              />
              {cityResults.length > 0 && (
                <div className="absolute right-0 mt-1 w-44 rounded-lg border border-zinc-800 bg-zinc-950 shadow-xl z-20 overflow-hidden">
                  {cityResults.map((c) => (
                    <button
                      key={`${c.name}-${c.lat}`}
                      onClick={() => {
                        setSelectedCity(c);
                        setCityQuery("");
                        setCityResults([]);
                      }}
                      className="w-full text-left px-2.5 py-1.5 text-[11px] text-zinc-200 hover:bg-indigo-500/20 truncate"
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="mt-2">
            <div className="flex items-baseline justify-between">
              <div className="text-3xl font-semibold text-zinc-100">{weather.temp}</div>
              <div className="text-xs text-sky-300 flex items-center gap-1">
                <Droplets className="h-3 w-3" /> {weather.rain}
              </div>
            </div>
            <div className="text-[11px] text-zinc-400 mt-0.5">Wind {weather.wind}</div>
            {weather.days.length > 0 && (
              <div className="mt-2.5 pt-2 border-t border-zinc-800/80 grid grid-cols-3 gap-1 text-center">
                {weather.days.map((day) => (
                  <div key={day.date} className="text-[10px]">
                    <div className="text-zinc-400">{day.date}</div>
                    <div className="text-zinc-200 font-medium">
                      {day.max}°/{day.min}°
                    </div>
                    <div className="text-sky-400">{day.rainProb}%</div>
                  </div>
                ))}
              </div>
            )}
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
