import { API_URL } from "./config";
import type { User } from "../types/auth";

export async function buyUpgrade(upgradeId: string, token: string): Promise<User> {
  const res = await fetch(`${API_URL}/api/upgrades/buy`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ upgradeId }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Cannot buy upgrade");
  return data as User;
}
