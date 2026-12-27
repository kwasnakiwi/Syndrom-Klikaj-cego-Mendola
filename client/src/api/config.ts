const rawApiUrl = (import.meta.env.VITE_API_URL as string | undefined)?.trim();

export const API_URL = rawApiUrl
  ? rawApiUrl.replace(/\/+$/, "")
  : "http://localhost:3001";
