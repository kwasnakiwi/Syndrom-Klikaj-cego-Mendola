import { icons } from "../constants/icons";
import { images } from "../constants/images";
import type { User } from "../types/auth";
import "./../styles/ClickerView.css";

interface Props {
  user: User;
  clicks: number;
  onClick: () => void;
  onLogout: () => void;
}

export function ClickerView({ user, clicks, onClick, onLogout }: Props) {
  return (
    <main className="main-container">
      <div className="settings-wrapper">
        <img src={icons.gear} alt="" />
        <p>Ustawienia</p>
      </div>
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
          <p>{clicks}</p>
        </div>
        <button onClick={onLogout}>Wyloguj</button>
      </div>
    </main>
  );
}
