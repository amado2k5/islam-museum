// The Sayings Explorer's interactions (site/src/pages/[lang]/quotes/): the voices shelf, the form filter and the
// search box narrow the wall together, and the shuffle lifts a random visible saying into the minbar panel without a
// reload — its wording, speaker and meta are cloned from the card itself, so no second copy of the corpus is shipped.
// Without JavaScript the whole wall is simply on the page.
const norm = (s: string) => s.normalize("NFKC").replace(/[ً-ٰٟـ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();

const wall = document.querySelector<HTMLElement>("[data-qex-wall]");
const cards = [...document.querySelectorAll<HTMLElement>("[data-qex-card]")];
const voices = [...document.querySelectorAll<HTMLButtonElement>("[data-voice].qex-voice")];
const search = document.querySelector<HTMLInputElement>("[data-qex-search]");
const mode = document.querySelector<HTMLSelectElement>("[data-qex-mode]");
const showing = document.querySelector<HTMLOutputElement>("[data-qex-showing]");
const none = document.querySelector<HTMLElement>("[data-qex-none]");
const shuffleBtn = document.querySelector<HTMLButtonElement>("[data-shuffle]");

let voice = "";

const visibleCards = (): HTMLElement[] => cards.filter((c) => !c.hidden);

function render() {
  const q = norm(search?.value ?? "");
  const m = mode?.value ?? "";
  let shown = 0;
  for (const card of cards) {
    const hit =
      (voice === "" || card.dataset.voice === voice) &&
      (m === "" || card.dataset.mode === m) &&
      (q === "" || norm(card.dataset.search ?? "").includes(q));
    card.hidden = !hit;
    if (hit) shown++;
  }
  if (none) none.hidden = shown > 0;
  if (showing) {
    const tpl = showing.dataset.tpl ?? "{n} of {total}";
    const locale = showing.dataset.locale ?? "en-GB";
    showing.textContent = tpl
      .replace("{n}", shown.toLocaleString(locale))
      .replace("{total}", cards.length.toLocaleString(locale));
  }
}

for (const btn of voices) {
  btn.addEventListener("click", () => {
    voice = btn.dataset.voice ?? "";
    for (const other of voices) {
      const active = other === btn;
      other.classList.toggle("is-active", active);
      other.setAttribute("aria-selected", active ? "true" : "false");
    }
    render();
  });
}
search?.addEventListener("input", render);
mode?.addEventListener("change", render);

// The minbar's featured saying: clone the wording, speaker and meta of a random visible card.
const heroText = document.querySelector<HTMLElement>("[data-hero-text]");
const heroSpeaker = document.querySelector<HTMLAnchorElement>("[data-hero-speaker]");
const heroMeta = document.querySelector<HTMLElement>("[data-hero-meta]");
const heroOpen = document.querySelector<HTMLAnchorElement>("[data-hero-open]");

function shuffle() {
  const pool = visibleCards();
  if (!pool.length || !heroText || !heroSpeaker || !heroOpen) return;
  const card = pool[Math.floor(Math.random() * pool.length)];
  const text = card.querySelector<HTMLElement>(".qex-card-text");
  const speaker = card.querySelector<HTMLAnchorElement>(".qex-card-speaker");
  const meta = card.querySelector<HTMLElement>(".qex-card-meta");
  const link = card.querySelector<HTMLAnchorElement>(".qex-card-link");
  if (!text || !speaker || !link) return;
  heroText.style.opacity = "0";
  window.setTimeout(() => {
    heroText.textContent = text.textContent ?? "";
    heroText.setAttribute("lang", text.getAttribute("lang") ?? "");
    heroText.setAttribute("dir", text.getAttribute("dir") ?? "ltr");
    heroSpeaker.textContent = speaker.textContent ?? "";
    heroSpeaker.href = speaker.href;
    if (heroMeta) heroMeta.textContent = meta?.textContent?.trim() ?? "";
    heroOpen.href = link.getAttribute("href") ?? "#";
    heroText.style.opacity = "1";
  }, 120);
}

shuffleBtn?.addEventListener("click", shuffle);
// Every visit opens on a different saying; the build's own choice is only the no-JavaScript fallback.
if (shuffleBtn) shuffle();
