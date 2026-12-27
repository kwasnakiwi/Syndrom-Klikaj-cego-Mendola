const audioCache = new Map<string, HTMLAudioElement>();

interface PlaySoundOptions {
  volume?: number;
  startAt?: number;
}

export function playSound(src: string, options: PlaySoundOptions = {}) {
  const { volume = 0.6, startAt = 0 } = options;

  let base = audioCache.get(src);
  if (!base) {
    base = new Audio(src);
    base.preload = "auto";
    audioCache.set(src, base);
  }

  const instance = base.cloneNode(true) as HTMLAudioElement;
  instance.volume = volume;

  const startPlayback = () => {
    if (startAt > 0) {
      try {
        instance.currentTime = startAt;
      } catch {
        // Niektóre pliki/przeglądarki wymagają pełnego załadowania zakresu
      }
    }
    void instance.play().catch(() => {});
  };

  if (instance.readyState >= 1) {
    startPlayback();
  } else {
    instance.addEventListener("loadedmetadata", startPlayback, { once: true });
  }
}
