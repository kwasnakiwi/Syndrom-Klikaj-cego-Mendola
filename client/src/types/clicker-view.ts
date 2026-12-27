export interface Settings {
  effectsVolume: number;
  backgroundMusicVolume: number;
}

export interface FloatingText {
  id: number;
  x: number;
  y: number;
  value: number;
  isCrit?: boolean;
}
