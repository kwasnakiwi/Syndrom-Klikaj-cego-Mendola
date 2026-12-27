import { useEffect, useRef, useState } from "react";
import { addClicks } from "./api/clicks";
import { AuthForm } from "./components/AuthForm";
import { ClickerView } from "./components/ClickerView";
import type { AuthResponse, User } from "./types/auth";

export default function App() {
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem("user");
    return raw ? (JSON.parse(raw) as User) : null;
  });
  const [clicks, setClicks] = useState<number>(() => Number(user?.clicks ?? 0));
  const pendingRef = useRef<number>(0);

  const syncClicks = async () => {
    const delta = pendingRef.current;
    const token = localStorage.getItem("token");
    if (!delta || !token) return;

    pendingRef.current = 0;

    try {
      const updatedUser = await addClicks(delta, token);
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setUser(updatedUser);
      setClicks(Number(updatedUser.clicks) + pendingRef.current);
    } catch {
      pendingRef.current += delta;
    }
  };

  useEffect(() => {
    if (!user) return;
    const timer = setInterval(syncClicks, 3000);

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (pendingRef.current === 0) return;
      e.preventDefault();
      e.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      clearInterval(timer);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [user?.id]);

  const handleAuthSuccess = ({ token, user: loggedUser }: AuthResponse) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(loggedUser));
    setUser(loggedUser);
    setClicks(Number(loggedUser.clicks));
    pendingRef.current = 0;
  };

  const handleLogout = async () => {
    await syncClicks();
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setClicks(0);
    pendingRef.current = 0;
  };

  const handleClick = () => {
    setClicks((c) => c + 1);
    pendingRef.current += 1;
  };

  if (!user) {
    return (
      <main className="main-container">
        <AuthForm onSuccess={handleAuthSuccess} />
      </main>
    );
  }

  return (
    <ClickerView
      user={user}
      clicks={clicks}
      onClick={handleClick}
      onLogout={handleLogout}
    />
  );
}
