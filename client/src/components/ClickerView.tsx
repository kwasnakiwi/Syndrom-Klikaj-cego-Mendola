import {
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type Dispatch,
  type SetStateAction,
} from "react";
import { images } from "../constants/images";
import { UPGRADES } from "../constants/upgrades";
import type { User } from "../types/auth";
import "./../styles/ClickerView.css";
import { BottomDock, type DockPanel } from "./DockPanel";
import type { FloatingText, Settings } from "../types/clicker-view";

interface Props {
  user: User;
  clicks: number;
  clickPower: number;
  ownedUpgrades: string[];
  buyingUpgradeId: string | null;
  onClick: () => void;
  onLogout: () => void;
  onBuyUpgrade: (upgradeId: string) => void;
  setSettings: Dispatch<SetStateAction<Settings>>;
  settings: Settings;
}

export function ClickerView({
  user,
  clicks,
  clickPower,
  ownedUpgrades,
  buyingUpgradeId,
  onClick,
  onLogout,
  onBuyUpgrade,
  setSettings,
  settings: { effectsVolume, backgroundMusicVolume },
}: Props) {
  const [activePanel, setActivePanel] = useState<DockPanel>(null);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const nextIdRef = useRef(0);

  const handleTogglePanel = (panel: Exclude<DockPanel, null>) => {
    setActivePanel((current) => (current === panel ? null : panel));
  };

  const closePanel = () => setActivePanel(null);

  const handleImageClick = (e: ReactMouseEvent<HTMLImageElement>) => {
    onClick();

    const rect = e.currentTarget.parentElement?.getBoundingClientRect();
    if (!rect) return;

    const jitterX = (Math.random() - 0.5) * 24;
    const newItem: FloatingText = {
      id: nextIdRef.current++,
      x: e.clientX - rect.left + jitterX,
      y: e.clientY - rect.top,
      value: clickPower,
      isCrit: false,
    };

    setFloatingTexts((prev) => [...prev, newItem]);
  };

  const removeFloatingText = (id: number) => {
    setFloatingTexts((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <>
      {activePanel !== null && (
        <>
          <div className="back-overlay" onClick={closePanel} />

          {activePanel === "settings" && (
            <div className="modal-panel">
              <h2>Settings</h2>

              <div className="settings-header">
                <p className="settings-user">{user.username}</p>
                <button type="button" className="logout-btn" onClick={onLogout}>
                  Log out
                </button>
              </div>

              <hr className="modal-panel-line" />

              <div className="setting-wrapper">
                <div className="setting-top">
                  <label className="setting-name" htmlFor="effects-volume">
                    Sound effects volume (things like Mendol&apos;s
                    &quot;nigger&quot;)
                  </label>
                  <span className="setting-info" aria-live="polite">
                    {Math.round(effectsVolume * 100)}%
                  </span>
                </div>

                <input
                  className="modal-panel-input-range"
                  type="range"
                  id="effects-volume"
                  min={0}
                  max={1}
                  step={0.01}
                  value={effectsVolume}
                  style={
                    {
                      "--range-fill": `${effectsVolume * 100}%`,
                    } as CSSProperties
                  }
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      effectsVolume: Number(e.target.value),
                    }))
                  }
                />
              </div>
              <div className="setting-wrapper">
                <div className="setting-top">
                  <label className="setting-name" htmlFor="bgm-volume">
                    Background music volume
                  </label>
                  <span className="setting-info" aria-live="polite">
                    {Math.round(backgroundMusicVolume * 100)}%
                  </span>
                </div>

                <input
                  className="modal-panel-input-range"
                  type="range"
                  id="bgm-volume"
                  min={0}
                  max={1}
                  step={0.01}
                  value={backgroundMusicVolume}
                  style={
                    {
                      "--range-fill": `${backgroundMusicVolume * 100}%`,
                    } as CSSProperties
                  }
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      backgroundMusicVolume: Number(e.target.value),
                    }))
                  }
                />
              </div>
            </div>
          )}

          {activePanel === "upgrades" && (
            <div className="modal-panel">
              <h2>Upgrades</h2>
              <h3>Click upgrades</h3>
              <p>Current power: +{clickPower} / click</p>

              <div className="upgrades-list">
                {UPGRADES.map((upgrade) => {
                  const owned = ownedUpgrades.includes(upgrade.id);
                  const canAfford = clicks >= upgrade.cost;
                  const isBuying = buyingUpgradeId === upgrade.id;

                  return (
                    <div className="upgrade-card" key={upgrade.id}>
                      <div className="upgrade-meta">
                        <strong>{upgrade.name}</strong>
                        <span>
                          Cost: {upgrade.cost.toLocaleString("pl-PL")}
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={owned || !canAfford || isBuying}
                        onClick={() => onBuyUpgrade(upgrade.id)}
                      >
                        {owned ? "Owned" : isBuying ? "Buying..." : "Buy"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
      <main className="main-container">
        <div className="clicks-container">
          <div className="image-wrapper">
            <img
              className="mendol-img"
              src={images.mendol}
              alt="Mendol"
              onClick={handleImageClick}
              draggable={false}
            />
            {floatingTexts.map((item) => (
              <span
                key={item.id}
                className="floating-click"
                style={{ left: `${item.x}px`, top: `${item.y}px` }}
                onAnimationEnd={() => removeFloatingText(item.id)}
              >
                +{item.value}
              </span>
            ))}
          </div>
          <div className="clicks-wrapper">
            <p>{clicks.toLocaleString("pl-PL")}</p>
          </div>
        </div>
        <BottomDock
          activePanel={activePanel}
          onTogglePanel={handleTogglePanel}
        />
      </main>
    </>
  );
}
