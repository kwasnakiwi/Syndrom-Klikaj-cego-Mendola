import { useState } from "react";
import { authRequest } from "../api/auth";
import type { AuthResponse } from "../types/auth";
import "./../styles/AuthForm.css";

interface Props {
  onSuccess: (auth: AuthResponse) => void;
}

export function AuthForm({ onSuccess }: Props) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    try {
      setIsLoading(true);
      const auth = await authRequest(mode, username, password);
      setPassword("");
      onSuccess(auth);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Błąd autoryzacji");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-form-wrapper">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2 className="auth-form-title">
          {mode === "login" ? "Login" : "Register"}
        </h2>
        <div className="auth-input-box">
          <label htmlFor="nick">Nickname</label>
          <input
            type="text"
            id="nick"
            className="auth-input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>
        <div className="auth-input-box">
          <label htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            className="auth-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {error && <p className="error-text">{error}</p>}
        <button className="auth-button" type="submit">
          {isLoading
            ? "Loading..."
            : mode === "login"
              ? "Log in"
              : "Create an account"}
        </button>
        <button
          type="button"
          className="auth-button"
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setError("");
          }}
        >
          {mode === "login"
            ? "You dont have account? Register now"
            : "You have an account? Log in now"}
        </button>
      </form>
    </div>
  );
}
