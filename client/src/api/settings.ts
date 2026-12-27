import type { Settings } from "../types/clicker-view";

const API_URL = import.meta.env.VITE_API_URL as string;

export async function fetchSettings(token: string): Promise<Settings> {
  const res = await fetch(`${API_URL}/api/settings`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Błąd pobierania ustawień");
  return data as Settings;
}

export async function saveSettings(settings: Settings, token: string): Promise<Settings> {
  const res = await fetch(`${API_URL}/api/settings`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(settings),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Błąd zapisu ustawień");
  return data as Settings;
}
