import type { User } from "../types/auth";

const API_URL = import.meta.env.VITE_API_URL as string;

export async function addClicks(delta: number, token: string): Promise<User> {
  const res = await fetch(`${API_URL}/api/clicks`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ delta }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Błąd zapisu kliknięć");
  }
  return data as User;
}
