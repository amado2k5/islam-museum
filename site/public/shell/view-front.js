// The banner of view.islam.museum on the landing page (ViewMuseumFront.astro): plays its silent film while the pointer or
// the keyboard is on the banner, and goes back to the still picture when it leaves. The film is requested only then. It never
// plays for a reader who asks for less motion or fewer effects, here or in the system, or for less data. Escape stops it.
// Touch screens keep the still picture.
(() => {
  const box = document.querySelector(".vmf-box"), film = box && box.querySelector("video"), site = document.documentElement.dataset;
  if (!film) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const still = () => calm.matches || site.motion === "reduce" || site.effects === "reduced" || (navigator.connection && navigator.connection.saveData);
  let on = false, rest = 0, whole = false;
  const start = () => {
    if (on || still()) return;
    on = true;
    clearTimeout(rest);
    if (!film.src && !whole) film.src = film.dataset.src;
    film.play().catch(() => {});
  };
  const stop = () => {
    on = false;
    box.classList.remove("is-moving");
    clearTimeout(rest);
    rest = setTimeout(() => { if (!on) { film.pause(); if (film.readyState) film.currentTime = 0; } }, 500);
  };
  // Safari asks for a film piece by piece and refuses the whole file, which is what the site's server sends. Then the film is
  // fetched once and handed over in one piece, which Safari accepts. Where that fails too, the still picture stays.
  film.addEventListener("error", () => {
    if (whole) return;
    whole = true;
    fetch(film.dataset.src).then((r) => r.blob()).then((b) => { film.removeAttribute("src"); film.srcObject = b; if (on) return film.play(); }).catch(() => {});
  });
  film.addEventListener("playing", () => { if (on) box.classList.add("is-moving"); });
  box.addEventListener("pointerenter", (e) => { if (e.pointerType !== "touch") start(); });
  box.addEventListener("pointerleave", () => { if (!box.matches(":focus-visible")) stop(); });
  box.addEventListener("focus", () => { if (box.matches(":focus-visible")) start(); });
  box.addEventListener("blur", stop);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && on) stop(); });
  calm.addEventListener("change", () => { if (calm.matches) stop(); });
})();
