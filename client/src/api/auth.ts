import type { AuthResponse } from '../types/auth';

const API_URL = import.meta.env.VITE_API_URL as string;

export async function authRequest(
  mode: 'login' | 'register',
  username: string,
  password: string
): Promise<AuthResponse> {
  const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
  const res = await fetch(`${API_URL}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Błąd autoryzacji');
  }
  return data as AuthResponse;
}
