// The banner of view.islam.museum on the landing page (ViewMuseumFront.astro): plays its silent film while the pointer or
// the keyboard is on the banner, and goes back to the still picture when it leaves. The film is requested only then. It never
// plays for a reader who asks for less motion, here or in the system, or for less data. Touch screens keep the still picture.
(() => {
  const box = document.querySelector(".vmf-box"), film = box && box.querySelector("video");
  if (!film) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const still = () => calm.matches || document.documentElement.dataset.motion === "reduce" || (navigator.connection && navigator.connection.saveData);
  let on = false, rest = 0;
  const start = () => {
    if (on || still()) return;
    on = true;
    clearTimeout(rest);
    if (!film.src) film.src = film.dataset.src;
    film.play().catch(() => {});
  };
  const stop = () => {
    on = false;
    box.classList.remove("is-moving");
    clearTimeout(rest);
    rest = setTimeout(() => { if (!on) { film.pause(); if (film.readyState) film.currentTime = 0; } }, 500);
  };
  film.addEventListener("playing", () => { if (on) box.classList.add("is-moving"); });
  box.addEventListener("pointerenter", (e) => { if (e.pointerType !== "touch") start(); });
  box.addEventListener("pointerleave", () => { if (!box.matches(":focus-visible")) stop(); });
  box.addEventListener("focus", () => { if (box.matches(":focus-visible")) start(); });
  box.addEventListener("blur", stop);
  calm.addEventListener("change", () => { if (calm.matches) stop(); });
})();
