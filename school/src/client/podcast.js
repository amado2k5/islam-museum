// The episode page: speed buttons and "Play from here" on top of the browser's own audio player.
// The player works without this script; nothing starts by itself and nothing is sent anywhere.
export function initPodcast() {
  const box = document.querySelector("[data-player]");
  const audio = box?.querySelector("audio");
  if (!audio) return;
  const speeds = [...box.querySelectorAll("[data-speed]")];
  for (const b of speeds) {
    b.addEventListener("click", () => {
      audio.playbackRate = Number(b.dataset.speed);
      for (const x of speeds) x.setAttribute("aria-pressed", String(x === b));
    });
  }
  for (const b of document.querySelectorAll("[data-seek]")) {
    b.addEventListener("click", () => {
      const at = Number(b.dataset.seek);
      const go = () => { audio.currentTime = at; audio.play().catch(() => {}); };
      // The file is not loaded until the listener asks for it (preload="none").
      if (audio.readyState >= 1) go(); else { audio.addEventListener("loadedmetadata", go, { once: true }); audio.load(); }
    });
  }
}
