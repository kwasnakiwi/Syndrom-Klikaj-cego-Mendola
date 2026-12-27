export interface User {
  id: number;
  username: string;
  clicks: number | string;
  upgrades?: string[];
}

export interface AuthResponse {
  token: string;
  user: User;
}
