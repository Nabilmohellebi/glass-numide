// Rappels simples de pesée, d'hydratation et de séance. Aucun serveur push.

import type { AppState } from "./store";
import { todayISO } from "./store";

export function notificationsSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

export function notificationPermission(): NotificationPermission | "unsupported" {
  if (!notificationsSupported()) return "unsupported";
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!notificationsSupported()) return "denied";
  return Notification.requestPermission();
}

function fire(title: string, body: string) {
  if (!notificationsSupported() || Notification.permission !== "granted") return;
  try {
    new Notification(title, { body, tag: title });
  } catch {
    // Certains navigateurs ne permettent les notifications que dans une PWA installée.
  }
}

const firedToday = new Set<string>();
let lastCheckedDay = todayISO();

/** À appeler régulièrement tant que l'application est ouverte. */
export function checkReminders(s: AppState) {
  if (!s.reminders.enabled || !notificationsSupported() || Notification.permission !== "granted") return;
  const iso = todayISO();
  if (iso !== lastCheckedDay) {
    firedToday.clear();
    lastCheckedDay = iso;
  }
  const now = new Date();
  const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  if (s.reminders.weighIn && hhmm === s.reminders.weighInTime && !s.weights[iso]) {
    const key = `weigh-${iso}`;
    if (!firedToday.has(key)) {
      firedToday.add(key);
      fire("Pesée du matin", "Pense à noter ton poids dans des conditions comparables.");
    }
  }

  if (s.reminders.water) {
    for (const time of s.reminders.waterTimes) {
      if (hhmm !== time) continue;
      const key = `water-${iso}-${time}`;
      if (!firedToday.has(key)) {
        firedToday.add(key);
        fire("Pause hydratation", "Pense à boire régulièrement selon tes besoins.");
      }
    }
  }

  if (s.reminders.workout && hhmm === s.reminders.workoutTime && !s.gymSessions[iso]?.done) {
    const key = `workout-${iso}`;
    if (!firedToday.has(key)) {
      firedToday.add(key);
      fire("Suivi de séance", "Pense à enregistrer ta séance ou ton activité du jour.");
    }
  }
}
