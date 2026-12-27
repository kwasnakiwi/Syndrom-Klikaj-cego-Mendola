import { icons } from "../constants/icons";

export type DockPanel = "upgrades" | "settings" | null;

interface Props {
  activePanel: DockPanel;
  onTogglePanel: (panel: Exclude<DockPanel, null>) => void;
}

export function BottomDock({ activePanel, onTogglePanel }: Props) {
  return (
    <nav className="bottom-dock" aria-label="Nawigacja gry">
      <div className="bottom-dock-group">
        <button
          type="button"
          className={`dock-btn ${activePanel === "upgrades" ? "is-active" : ""}`}
          onClick={() => onTogglePanel("upgrades")}
        >
          <img className="dock-panel-icon" src={icons.upgrades} alt="" />
        </button>
      </div>

      <span className="bottom-dock-divider" aria-hidden="true" />

      <div className="bottom-dock-group">
        <button
          type="button"
          className={`dock-btn ${activePanel === "settings" ? "is-active" : ""}`}
          onClick={() => onTogglePanel("settings")}
          aria-label="Ustawienia"
        >
          <img className="dock-panel-icon" src={icons.gear} alt="" />
        </button>
      </div>
    </nav>
  );
}
