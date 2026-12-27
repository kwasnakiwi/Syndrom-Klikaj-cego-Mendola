export interface User {
  id: number;
  username: string;
  clicks: number | string;
}

export interface AuthResponse {
  token: string;
  user: User;
}
