import { useState, type Dispatch, type SetStateAction } from "react";
import { images } from "../constants/images";
import type { User } from "../types/auth";
import "./../styles/ClickerView.css";
import { BottomDock, type DockPanel } from "./DockPanel";
import type { Settings } from "../types/clicker-view";

interface Props {
  user: User;
  clicks: number;
  onClick: () => void;
  onLogout: () => void;
  setSettings: Dispatch<SetStateAction<Settings>>;
  settings: Settings;
}

export function ClickerView({
  user,
  clicks,
  onClick,
  onLogout,
  setSettings,
  settings: { effectsVolume },
}: Props) {
  const [activePanel, setActivePanel] = useState<DockPanel>(null);

  const handleTogglePanel = (panel: Exclude<DockPanel, null>) => {
    setActivePanel((current) => (current === panel ? null : panel));
  };

  const closePanel = () => setActivePanel(null);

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
                <button
                  type="button"
                  className="logout-btn"
                  onClick={onLogout}
                >
                  Log out
                </button>
              </div>

              <hr className="modal-panel-line" />

              <div className="setting-wrapper">
                <div className="setting-top">
                  <label className="setting-name" htmlFor="effects-volume">
                    Sound effects volume (things like Mendol's "nigger")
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
                    } as React.CSSProperties
                  }
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      effectsVolume: Number(e.target.value),
                    }))
                  }
                />
              </div>
            </div>
          )}


          {activePanel === "upgrades" && (
            <div className="modal-panel">
              <h2>Upgrades</h2>
              <p>Coming soon...</p>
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
              onClick={onClick}
            />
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
