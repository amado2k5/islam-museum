// The explorer: select a course and see everything behind it and everything ahead of it.
import { state, save } from "./store";
import { cat, t, title, lang, $, $$, esc, pct, courseState, slotCourse, paint } from "./model";

export function initExplorer(): void {
  const found = $(".xp[data-explorer]");
  if (!found) return;
  const xp: HTMLElement = found;
  const canvas = $("[data-xp-canvas]", xp)!;
  const scroll = $("[data-xp-scroll]", xp)!;
  const panel = $("[data-xp-panel]", xp)!;
  const W = Number(xp.dataset.w), H = Number(xp.dataset.h);
  const hint = panel.innerHTML;

  // The graph, as drawn: places (slots) and the lines between them.
  const req = new Map<string, string[]>(), opens = new Map<string, string[]>();
  for (const e of $$<SVGPathElement>(".edge", xp)) { const a = e.dataset.from!, b = e.dataset.to!; if (!e.classList.contains("e-con")) { (req.get(b) || req.set(b, []).get(b)!).push(a); (opens.get(a) || opens.set(a, []).get(a)!).push(b); } }
  const walk = (start: string, next: Map<string, string[]>): Set<string> => { const seen = new Set<string>(); const todo = [...(next.get(start) || [])]; while (todo.length) { const k = todo.pop()!; if (seen.has(k)) continue; seen.add(k); todo.push(...(next.get(k) || [])); } return seen; };
  const nodeOf = (code: string): HTMLElement | null => $(`.nd[data-code="${code}"], .nd[data-slot="${code}"]`, xp);
  const slotOf = (el: HTMLElement): string => el.dataset.slot || el.dataset.code!;
  let selected: string | null = null;
  let panelOn = true;

  function select(slot: string | null): void {
    selected = slot;
    for (const n of $$(".nd", xp)) n.classList.remove("on", "me", "up", "down");
    for (const e of $$(".edge", xp)) e.classList.remove("on");
    xp.classList.toggle("sel", !!slot);
    if (!slot) { panel.innerHTML = hint; return; }
    if (!panelOn) side(true);
    const up = walk(slot, req), down = walk(slot, opens);
    const all = new Set([slot, ...up, ...down]);
    for (const n of $$(".nd", xp)) { const k = slotOf(n); if (all.has(k)) n.classList.add("on"); if (k === slot) n.classList.add("me"); if (up.has(k)) n.classList.add("up"); if (down.has(k)) n.classList.add("down"); }
    for (const e of $$<SVGPathElement>(".edge", xp)) { const a = e.dataset.from!, b = e.dataset.to!; if ((all.has(a) && all.has(b) && (up.has(a) || a === slot) && (up.has(b) || b === slot)) || (all.has(a) && all.has(b) && (down.has(a) || a === slot) && (down.has(b) || b === slot))) e.classList.add("on"); }
    drawPanel(slot, up, down);
  }

  function drawPanel(slot: string, up: Set<string>, down: Set<string>): void {
    const s = cat.slots.find((x) => x.c === slot);
    const code = s?.k === "elective" ? slotCourse(slot) : slot;
    const c = code ? cat.courses[code] : null;
    const chip = (k: string): string => { const sl = cat.slots.find((x) => x.c === k); const cc = sl?.k === "elective" ? slotCourse(k) : k; const co = cc ? cat.courses[cc] : null; return `<button type="button" class="chip st-${sl?.st || "scholarship"}" data-go="${k}"><b>${cc || k}</b> <span>${esc(co ? title(co.t) : t("kind.elective"))}</span></button>`; };
    const direct = req.get(slot) || [], next = opens.get(slot) || [];
    const tracks = code ? cat.tracks.filter((x) => x.f.includes(code) || x.a.includes(code) || x.c.includes(code)) : [];
    const st = code ? courseState(code) : "not_started";
    const p = code ? Math.round(pct("course:" + code) * 100) : 0;
    panel.innerHTML = `<p class="code st-${s?.st}">${code || slot}</p><h2>${esc(c ? title(c.t) : t("kind.elective"))}</h2>
<p class="facts">${t("unit.year")} ${s?.y} · ${t("unit.semester")} ${s?.s} · ${c ? c.h : 80} ${t("unit.h")}${c ? ` · ${c.l.length} ${t("unit.lessons")}` : ""}</p>
<div class="xp-pct st-${s?.st}"><span class="bar bar-l"><i style="width:${p}%"></i></span><b>${p}%</b>${st !== "not_started" ? `<span class="state-pill" data-ms="${st}">${t("state." + st)}</span>` : ""}</div>
${code ? `<p><a class="btn btn-primary" href="/${lang}/courses/${code}/">${t("explore.open")}</a></p>` : `<p><a class="btn" href="/${lang}/pathways/#spec">${t("nav.pathways")}</a></p>`}
<h3>${t("explore.needs")}${up.size > direct.length ? ` <small>(${up.size} ${t("explore.upstream")})</small>` : ""}</h3>${direct.length ? `<p class="chips chips-col">${direct.map(chip).join("")}</p>` : `<p class="muted">${t("explore.none")}</p>`}
<h3>${t("explore.opens")}${down.size > next.length ? ` <small>(${down.size} ${t("explore.downstream")})</small>` : ""}</h3>${next.length ? `<p class="chips chips-col">${next.map(chip).join("")}</p>` : `<p class="muted">${t("explore.noneOpen")}</p>`}
${tracks.length ? `<h3>${t("explore.towards")}</h3><p class="chips chips-col">${tracks.map((x) => `<a class="chip st-specialization" href="/${lang}/pathways/#track-${x.id}">${esc(title(x.t))}</a>`).join("")}</p>` : ""}`;
    for (const b of $$<HTMLButtonElement>("[data-go]", panel)) b.addEventListener("click", () => { select(b.dataset.go!); nodeOf(b.dataset.go!)?.scrollIntoView({ block: "center", inline: "center", behavior: "smooth" }); });
  }

  // One click selects; a second click on the same course, or Enter, opens it.
  for (const n of $$<HTMLAnchorElement>(".nd", xp)) n.addEventListener("click", (e) => { const k = slotOf(n); if (selected === k) return; e.preventDefault(); select(k); });
  scroll.addEventListener("click", (e) => { if (!(e.target as Element).closest(".nd, .xl")) select(null); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") select(null); });

  // Strand labels light a whole line.
  for (const b of $$<HTMLButtonElement>(".xl[data-strand]", xp)) b.addEventListener("click", () => {
    const on = b.getAttribute("aria-pressed") !== "true";
    for (const x of $$(".xl", xp)) x.setAttribute("aria-pressed", "false");
    select(null);
    if (!on) return;
    b.setAttribute("aria-pressed", "true"); xp.classList.add("sel");
    for (const n of $$(".nd", xp)) n.classList.toggle("on", n.classList.contains("st-" + b.dataset.strand));
    for (const e of $$(".edge", xp)) e.classList.toggle("on", e.classList.contains("st-" + b.dataset.strand));
  });

  // A specialization: its foundation is ringed in gold, its four courses fill the elective places.
  const sel = $<HTMLSelectElement>("[data-xp-track]", xp)!;
  function showTrack(id: string): void {
    const tr = cat.tracks.find((x) => x.id === id);
    for (const n of $$(".nd", xp)) { n.classList.toggle("tr-f", !!tr && tr.f.includes(n.dataset.code || "")); n.classList.toggle("tr-a", !!tr && tr.a.includes(n.dataset.code || "")); n.classList.toggle("tr-c", !!tr && !!n.dataset.slot); }
    xp.classList.toggle("trk", !!tr);
    paint(xp);
    if (selected) select(selected);
  }
  sel.value = state.prefs.track || "";
  sel.addEventListener("change", () => { if (sel.value) state.prefs.track = sel.value; else delete state.prefs.track; save(); select(null); showTrack(sel.value); });

  // Fit the whole map into the space, or show it at reading size.
  const fitBtn = $<HTMLButtonElement>("[data-xp-fit]", xp)!;
  function fit(on: boolean): void {
    const k = on ? Math.min(scroll.clientWidth / W, scroll.clientHeight / H) : 1;
    canvas.style.transform = on ? `scale(${k})` : "";
    canvas.style.marginBottom = on ? `${-(H * (1 - k))}px` : "";
    canvas.style.marginInlineEnd = on ? `${-(W * (1 - k))}px` : "";
    xp.classList.toggle("far", on && k < 0.74);
    fitBtn.setAttribute("aria-pressed", String(on)); fitBtn.textContent = on ? fitBtn.dataset.on! : fitBtn.dataset.off!;
  }
  let fitted = state.prefs.fit ?? scroll.clientWidth >= W * 0.55;

  // Hide the side panel to give the map the whole width; selecting a course brings it back.
  const sideBtn = $<HTMLButtonElement>("[data-xp-side]", xp)!;
  function side(on: boolean, remember = false): void {
    panelOn = on;
    xp.classList.toggle("nopanel", !on);
    sideBtn.setAttribute("aria-expanded", String(on)); sideBtn.textContent = on ? sideBtn.dataset.on! : sideBtn.dataset.off!;
    if (remember) { state.prefs.panel = on; save(true); }
    fit(fitted);
  }
  sideBtn.addEventListener("click", () => side(!panelOn, true));
  fitBtn.addEventListener("click", () => { fitted = !fitted; state.prefs.fit = fitted; save(true); fit(fitted); });
  addEventListener("resize", () => fit(fitted));
  $<HTMLButtonElement>("[data-xp-full]", xp)?.addEventListener("click", async () => {
    const status = $("[data-xp-full-status]", xp);
    if (status) status.textContent = "";
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await xp.requestFullscreen();
    } catch (error) {
      const cancelled = error instanceof DOMException && ["AbortError", "NotAllowedError"].includes(error.name);
      if (status) status.textContent = status.dataset[cancelled ? "cancelled" : "unavailable"] || "";
    }
  });
  document.addEventListener("fullscreenchange", () => setTimeout(() => fit(fitted), 60));

  const q = new URLSearchParams(location.search);
  if (q.get("track") && cat.tracks.some((x) => x.id === q.get("track"))) { state.prefs.track = q.get("track")!; sel.value = state.prefs.track; save(true); }
  showTrack(sel.value);
  if (state.prefs.panel === false) side(false); else fit(fitted);
  const want = q.get("course");
  if (want) { const c = cat.courses[want]; const slot = c?.tr ? cat.slots.find((s) => s.ei === c.ei)?.c : want; if (slot && nodeOf(slot)) { select(slot); nodeOf(slot)!.scrollIntoView({ block: "center", inline: "center" }); } }
}
