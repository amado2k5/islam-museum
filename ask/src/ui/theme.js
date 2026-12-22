// Light or dark. A small script of its own, run before the page is drawn, so that a dark page never flashes white. The
// choice is one with islam.museum's: a hidden frame of the museum (site/public/shell/theme/) reads and writes it there.
// Without that frame the choice still holds on this site. No cookie is used.
(() => {
  const root = document.documentElement, dark = matchMedia("(prefers-color-scheme: dark)");
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* storage is off */ } return null; };
  const isDark = () => (root.dataset.theme ? root.dataset.theme === "dark" : dark.matches);
  const show = (theme) => {
    if (theme === "light" || theme === "dark") root.dataset.theme = theme; else delete root.dataset.theme;
    const b = document.getElementById("theme"); if (b) b.setAttribute("aria-label", isDark() ? "Use light colours" : "Use dark colours");
  };
  show(store("theme"));
  const { hostname, port } = location, museum = hostname === "ask.islam.museum" ? "https://islam.museum" : hostname === "uat-ask.islam.museum" ? "https://uat.islam.museum" : hostname === "localhost" && port === "4871" ? "http://localhost:4321" : "";
  addEventListener("storage", (e) => { if (e.key === "theme" || e.key === null) show(store("theme")); });
  document.addEventListener("DOMContentLoaded", () => {
    const button = document.getElementById("theme"); button.hidden = false; show(store("theme")); dark.addEventListener("change", () => show(store("theme")));
    let frame = null;
    button.addEventListener("click", () => {
      const next = isDark() ? "light" : "dark"; store("theme", next); store("theme-unsent", "1"); show(next);
      frame?.contentWindow?.postMessage({ setMuseumTheme: next }, museum);
    });
    if (!museum) return;
    addEventListener("message", (e) => {
      if (e.origin !== museum || e.source !== frame?.contentWindow || !["light", "dark", "system"].includes(e.data?.museumTheme)) return;
      const mine = store("theme"), theirs = e.data.museumTheme;
      if (store("theme-unsent") && mine && mine !== theirs) return frame.contentWindow.postMessage({ setMuseumTheme: mine }, museum); // chosen here before the museum could be told
      store("theme-unsent", null); store("theme", theirs === "system" ? null : theirs); show(theirs);
    });
    frame = Object.assign(document.createElement("iframe"), { src: `${museum}/shell/theme/`, title: "The museum's light or dark setting", hidden: true, tabIndex: -1, referrerPolicy: "strict-origin" });
    frame.setAttribute("aria-hidden", "true"); document.body.append(frame);
  });
})();
