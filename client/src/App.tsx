import { useEffect, useRef, useState } from "react";
import { addClicks } from "./api/clicks";
import { fetchSettings, saveSettings } from "./api/settings";
import { buyUpgrade } from "./api/upgrades";
import { AuthForm } from "./components/AuthForm";
import { ClickerView } from "./components/ClickerView";
import type { AuthResponse, User } from "./types/auth";
import { playSound } from "./utils/sounds";
import { sounds } from "./constants/sounds";
import { UPGRADES } from "./constants/upgrades";
import type { Settings } from "./types/clicker-view";
import { useBgm } from "./hooks/useBgm";

const DEFAULT_SETTINGS: Settings = {
  effectsVolume: 0.6,
  backgroundMusicVolume: 0.3,
};

export default function App() {
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem("user");
    return raw ? (JSON.parse(raw) as User) : null;
  });
  const [clicks, setClicks] = useState<number>(() => Number(user?.clicks ?? 0));
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [buyingUpgradeId, setBuyingUpgradeId] = useState<string | null>(null);
  const pendingRef = useRef<number>(0);
  const settingsHydratedRef = useRef<boolean>(false);

  useBgm(
    sounds.background_music,
    settings.backgroundMusicVolume,
    Boolean(user),
  );

  const ownedUpgrades = user?.upgrades ?? [];
  const clickPower =
    1 +
    UPGRADES.reduce(
      (sum, upgrade) =>
        ownedUpgrades.includes(upgrade.id) ? sum + upgrade.bonus : sum,
      0,
    );

  const syncClicks = async () => {
    const delta = pendingRef.current;
    const token = localStorage.getItem("token");
    if (!delta || !token) return;

    pendingRef.current = 0;

    try {
      const updatedUser = await addClicks(delta, token);
      setUser((prev) => {
        const mergedUser: User = {
          ...updatedUser,
          upgrades: updatedUser.upgrades ?? prev?.upgrades ?? [],
        };
        localStorage.setItem("user", JSON.stringify(mergedUser));
        return mergedUser;
      });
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

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!user || !token) {
      settingsHydratedRef.current = false;
      return;
    }

    let cancelled = false;
    settingsHydratedRef.current = false;

    fetchSettings(token)
      .then((dbSettings) => {
        if (cancelled) return;
        setSettings(dbSettings);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) settingsHydratedRef.current = true;
      });

    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!user || !token || !settingsHydratedRef.current) return;

    const timeout = setTimeout(() => {
      void saveSettings(settings, token).catch(() => {});
    }, 400);

    return () => clearTimeout(timeout);
  }, [settings, user?.id]);

  const handleAuthSuccess = ({ token, user: loggedUser }: AuthResponse) => {
    const normalizedUser: User = {
      ...loggedUser,
      upgrades: loggedUser.upgrades ?? [],
    };
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(normalizedUser));
    setUser(normalizedUser);
    setClicks(Number(normalizedUser.clicks));
    pendingRef.current = 0;
  };

  const handleLogout = async () => {
    await syncClicks();
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setClicks(0);
    setSettings(DEFAULT_SETTINGS);
    pendingRef.current = 0;
    settingsHydratedRef.current = false;
  };

  const handleClick = () => {
    playSound(sounds.mendol_nigger, {
      volume: settings.effectsVolume,
      startAt: 0.7,
    });
    setClicks((c) => c + clickPower);
    pendingRef.current += clickPower;
  };

  const handleBuyUpgrade = async (upgradeId: string) => {
    const token = localStorage.getItem("token");
    if (!token || buyingUpgradeId) return;

    setBuyingUpgradeId(upgradeId);
    try {
      await syncClicks();
      const updatedUser = await buyUpgrade(upgradeId, token);
      const mergedUser: User = {
        ...updatedUser,
        upgrades: updatedUser.upgrades ?? [],
      };
      localStorage.setItem("user", JSON.stringify(mergedUser));
      setUser(mergedUser);
      setClicks(Number(mergedUser.clicks) + pendingRef.current);
    } catch {
      // brak klików albo już kupione
    } finally {
      setBuyingUpgradeId(null);
    }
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
      clickPower={clickPower}
      ownedUpgrades={ownedUpgrades}
      buyingUpgradeId={buyingUpgradeId}
      onClick={handleClick}
      onLogout={handleLogout}
      onBuyUpgrade={handleBuyUpgrade}
      setSettings={setSettings}
      settings={settings}
    />
  );
}
