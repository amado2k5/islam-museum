// Only move the strip. scrollIntoView on a sticky child can cancel a document scroll.
export function revealLink(link: HTMLElement): void {
  const strip = link.parentElement;
  if (!strip) return;
  const a = strip.getBoundingClientRect(), b = link.getBoundingClientRect();
  if (b.left < a.left || b.right > a.right) strip.scrollLeft += (b.left + b.right - a.left - a.right) / 2;
}

export function initNavigation(): void {
  const nav = document.getElementById("nav"), toggle = document.querySelector<HTMLButtonElement>(".nav-toggle");
  if (nav && toggle) {
    const setOpen = (on: boolean) => {
      nav.classList.toggle("open", on);
      toggle.setAttribute("aria-expanded", String(on));
      if (on) nav.querySelector("a")?.focus({ preventScroll: true });
    };
    toggle.addEventListener("click", () => setOpen(!nav.classList.contains("open")));
    document.addEventListener("click", e => {
      const target = e.target as Element;
      if (!toggle.contains(target) && (!nav.contains(target) || target.closest("a"))) setOpen(false);
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && nav.classList.contains("open")) {
        setOpen(false);
        toggle.focus({ preventScroll: true });
      }
    });
    const compact = matchMedia("(max-width: 100em)");
    const closeOnResize = (): void => setOpen(false);
    if (typeof compact.addEventListener === "function") compact.addEventListener("change", closeOnResize);
    else compact.addListener?.(closeOnResize);
  }
  // Keep the focused label visible while moving only its existing horizontal strip.
  for (const link of document.querySelectorAll<HTMLAnchorElement>(".steps a, .jump a")) {
    link.addEventListener("focus", () => revealLink(link));
  }
  const links = [...document.querySelectorAll<HTMLAnchorElement>(".jump a")];
  function mark() {
    for (const a of links) {
      if (a.hash === location.hash) {
        a.setAttribute("aria-current", "location");
        revealLink(a);
      } else a.removeAttribute("aria-current");
    }
  }
  mark();
  window.addEventListener("hashchange", mark);
}
