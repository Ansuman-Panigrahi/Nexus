import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type Reminder } from "@/lib/api";

export function useReminderWatcher() {
  const queryClient = useQueryClient();
  const [activeAlert, setActiveAlert] = useState<Reminder | null>(null);

  const { data: reminders = [] } = useQuery({
    queryKey: ["reminders"],
    queryFn: api.listReminders,
    refetchInterval: 5000,
  });

  useEffect(() => {
    const check = () => {
      const now = Date.now();
      const due = reminders.find(
        (r) => !r.is_triggered && new Date(r.remind_at).getTime() <= now
      );
      if (!due) return;

      // Mark triggered in localStorage if in web mode
      try {
        const raw = localStorage.getItem("nexus_reminders");
        if (raw) {
          const list = JSON.parse(raw) as Reminder[];
          localStorage.setItem(
            "nexus_reminders",
            JSON.stringify(
              list.map((item) =>
                item.id === due.id ? { ...item, is_triggered: true } : item
              )
            )
          );
          queryClient.invalidateQueries({ queryKey: ["reminders"] });
        }
      } catch {
        // ignore
      }

      setActiveAlert(due);

      if (typeof window !== "undefined" && "Notification" in window) {
        if (Notification.permission === "granted") {
          new Notification("Nexus Reminder", { body: due.title });
        } else if (Notification.permission !== "denied") {
          Notification.requestPermission().then((perm) => {
            if (perm === "granted") {
              new Notification("Nexus Reminder", { body: due.title });
            }
          });
        }
      }
    };

    check();
    const timer = setInterval(check, 5000);
    return () => clearInterval(timer);
  }, [reminders, queryClient]);

  return { activeAlert, dismissAlert: () => setActiveAlert(null) };
}
