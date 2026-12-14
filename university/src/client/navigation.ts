// Only move the strip. scrollIntoView on a sticky child can cancel a document scroll.
export function revealLink(link: HTMLElement): void {
  const strip = link.parentElement;
  if (!strip) return;
  const a = strip.getBoundingClientRect(), b = link.getBoundingClientRect();
  if (b.left < a.left || b.right > a.right) strip.scrollLeft += (b.left + b.right - a.left - a.right) / 2;
}

export function initNavigation(): void {
  const root = document.documentElement;
  const bars = [...document.querySelectorAll<HTMLElement>("header.top, .st-bar, .jump, .ls-bar")];
  function measure() {
    const height = bars.reduce((h, el) => h + (getComputedStyle(el).position === "sticky" ? el.offsetHeight : 0), 0);
    root.style.setProperty("--anchor-offset", height + 12 + "px");
  }
  measure();
  const observer = new ResizeObserver(measure);
  bars.forEach(el => observer.observe(el));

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
    matchMedia("(max-width: 1080px)").addEventListener("change", () => setOpen(false));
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
