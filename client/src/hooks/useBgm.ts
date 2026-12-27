import { useEffect, useRef } from "react";

export function useBgm(src: string, volume: number, enabled = true) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const clampedVolume = Math.max(0, Math.min(1, volume));

  useEffect(() => {
    const audio = new Audio(src);
    audio.loop = true;
    audio.volume = clampedVolume;
    audioRef.current = audio;

    const tryPlay = () => {
      if (!audioRef.current || !enabled || audioRef.current.volume <= 0) return;
      audioRef.current.play().catch(() => {});
    };

    if (enabled && clampedVolume > 0) {
      tryPlay();
    }

    window.addEventListener("pointerdown", tryPlay, { once: true });
    window.addEventListener("keydown", tryPlay, { once: true });

    return () => {
      window.removeEventListener("pointerdown", tryPlay);
      window.removeEventListener("keydown", tryPlay);
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
  }, [src]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = clampedVolume;

    if (enabled && clampedVolume > 0) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [enabled, clampedVolume]);
}
