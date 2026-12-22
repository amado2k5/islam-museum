// The reader's light or dark choice, shared with ask.islam.museum (founder's instruction, 22 December 2026). The choice
// stays where it always was, in this browser's storage for islam.museum: no cookie, and nothing is sent to a server.
// Ask opens this page in a hidden frame, is told the choice, is told again when it changes in another tab, and may
// change it. Nothing else can be read or written, and no other site is answered.
(() => {
  const ask = document.referrer && (() => { try { return new URL(document.referrer).origin; } catch { return ""; } })();
  const known = /^https:\/\/(uat-)?ask\.islam\.museum$/.test(ask) || (location.hostname === "localhost" && /^http:\/\/localhost:\d+$/.test(ask));
  if (!known || parent === window) return;
  const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
  const tell = () => {
    const theme = read("theme"), white = read("a11y:surface") === "white" && theme !== "dark"; // the white page is a light one
    parent.postMessage({ museumTheme: white ? "light" : ["light", "dark"].includes(theme) ? theme : "system" }, ask);
  };
  addEventListener("storage", tell);
  addEventListener("message", (event) => {
    const theme = event.data?.setMuseumTheme;
    if (event.origin !== ask || event.source !== parent || !["light", "dark"].includes(theme)) return;
    try { localStorage.setItem("theme", theme); localStorage.removeItem("a11y:surface"); } catch { /* the choice then lasts on Ask alone */ }
    tell();
  });
  tell();
})();
