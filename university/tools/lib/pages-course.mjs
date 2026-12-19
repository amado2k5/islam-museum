// The explorer (the dependency map), the course page and the lesson studio.
import { courseBookSection, courseBookNav } from "./course-books.mjs";
import { coursePodcastSection, coursePodcastNav } from "./course-podcasts.mjs";
import { esc, json, inline, md, renderLesson } from "./render.mjs";
import { shell, tx, u, ring, chip, ICON, dirOf, courseCard, colon } from "./pages.mjs";

const bi = (o, lang) => (typeof o === "string" ? o : (o && (o[lang] || o.en)) || "");

// ---------------------------------------------------------------- the explorer
const G = { GUT: 168, COLW: 178, NW: 154, NH: 52, VGAP: 10, PAD: 14, TOP: 70, END: 14 };

/** Positions for the sixty places of the programme, ten semesters across, ten strands down. */
export function layout(cur, rtl) {
  const strands = cur.programme.strands;
  const cell = new Map();
  for (const s of cur.slots) { const k = `${s.strand}|${s.semester}`; if (!cell.has(k)) cell.set(k, []); cell.get(k).push(s); }
  const W = G.GUT + 10 * G.COLW + G.END;
  const rows = [];
  let y = G.TOP;
  for (const st of strands) {
    let max = 1;
    for (let n = 1; n <= 10; n++) max = Math.max(max, (cell.get(`${st.id}|${n}`) || []).length);
    const h = max * G.NH + (max - 1) * G.VGAP + 2 * G.PAD;
    rows.push({ id: st.id, y, h, max });
    y += h;
  }
  const H = y + 10;
  const X = (sem) => { const x = G.GUT + (sem - 1) * G.COLW + (G.COLW - G.NW) / 2; return rtl ? W - x - G.NW : x; };
  const nodes = new Map();
  for (const r of rows) for (let n = 1; n <= 10; n++) {
    const list = cell.get(`${r.id}|${n}`) || [];
    const used = list.length * G.NH + (list.length - 1) * G.VGAP;
    let yy = r.y + (r.h - used) / 2;
    for (const s of list) { nodes.set(s.code, { code: s.code, x: X(n), y: yy, w: G.NW, h: G.NH, strand: s.strand, semester: n, kind: s.kind, index: s.elective_index }); yy += G.NH + G.VGAP; }
  }
  const fwd = rtl ? -1 : 1;
  const edges = [];
  for (const s of cur.slots) {
    const b = nodes.get(s.code);
    for (const r of s.requires || []) {
      const a = nodes.get(r);
      if (!a) continue;
      const x1 = rtl ? a.x : a.x + a.w, y1 = a.y + a.h / 2, x2 = rtl ? b.x + b.w : b.x, y2 = b.y + b.h / 2;
      const dx = Math.max(36, Math.abs(x2 - x1) * 0.42) * fwd;
      edges.push({ from: r, to: s.code, kind: "req", strand: a.strand, d: `M${x1} ${y1}C${x1 + dx} ${y1} ${x2 - dx} ${y2} ${x2} ${y2}` });
    }
    for (const r of s.concurrent || []) {
      const a = nodes.get(r);
      if (!a) continue;
      const x1 = rtl ? a.x + a.w : a.x, y1 = a.y + a.h / 2, x2 = rtl ? b.x + b.w : b.x, y2 = b.y + b.h / 2;
      const bulge = -22 * fwd;
      edges.push({ from: r, to: s.code, kind: "con", strand: a.strand, d: `M${x1} ${y1}C${x1 + bulge} ${y1} ${x2 + bulge} ${y2} ${x2} ${y2}` });
    }
  }
  return { W, H, rows, nodes, edges, X };
}

export function explorerPage(site, lang) {
  const T = site.T(lang);
  const cur = site.cur;
  const rtl = dirOf(lang) === "rtl";
  const L = layout(cur, rtl);
  const P = cur.programme;
  const yearBands = P.years.map((y) => { const x0 = Math.min(L.X(y.n * 2 - 1), L.X(y.n * 2)) - (G.COLW - G.NW) / 2; return `<rect x="${x0 + 3}" y="4" width="${2 * G.COLW - 6}" height="${L.H - 8}" rx="14" class="xb-year xb-y${y.n}"/>`; }).join("");
  const rowStripes = L.rows.map((r, i) => `<rect x="0" y="${r.y}" width="${L.W}" height="${r.h}" class="xb-row${i % 2 ? " odd" : ""}"/>`).join("");
  const edges = L.edges.map((e) => `<path class="edge e-${e.kind} st-${e.strand}" d="${e.d}" data-from="${e.from}" data-to="${e.to}"/>`).join("");
  const heads = P.years.map((y) => { const x0 = Math.min(L.X(y.n * 2 - 1), L.X(y.n * 2)) - (G.COLW - G.NW) / 2; return `<div class="xh-year" style="left:${x0}px;width:${2 * G.COLW}px"><b>${esc(T("unit.year"))} ${y.n}</b> ${esc(bi(y.title, lang))}</div>`; }).join("") + P.semesters.map((s) => `<div class="xh-sem" style="left:${L.X(s.n)}px;width:${G.NW}px">${esc(T("unit.semester"))} ${s.n}</div>`).join("");
  const labels = L.rows.map((r) => { const st = P.strands.find((s) => s.id === r.id); return `<button type="button" class="xl st-${r.id}" data-strand="${r.id}" aria-pressed="false" style="top:${r.y}px;height:${r.h}px;${rtl ? "right" : "left"}:0;width:${G.GUT - 12}px"><i class="sw"></i><span>${esc(bi(st.title, lang))}</span></button>`; }).join("");
  const nodes = [...L.nodes.values()].map((n) => {
    const style = `left:${n.x}px;top:${n.y}px;width:${n.w}px;height:${n.h}px`;
    if (n.kind === "elective") return `<a class="nd st-${n.strand} k-elective nd-slot" href="${u(lang, "pathways")}#spec" data-code="${n.code}" data-slot="${n.code}" data-index="${n.index}" style="${style}"><b>${n.code}</b><span>${esc(T("prog.slotElective"))} ${n.index}</span><i class="nd-bar"><i data-bar="slot:${n.code}"></i></i></a>`;
    const c = cur.courses.get(n.code);
    return `<a class="nd st-${n.strand} k-${n.kind}" href="${u(lang, "courses", n.code)}" data-code="${n.code}" style="${style}"><b>${n.code}</b><span>${esc(bi(c.title, lang))}</span><i class="nd-bar"><i data-bar="course:${n.code}"></i></i></a>`;
  }).join("");
  const list = `<details class="xp-list"><summary>${esc(T("explore.all"))}</summary><div class="table-wrap" tabindex="0"><table><thead><tr><th>${esc(T("unit.course"))}</th><th>${esc(T("explore.needs"))}</th><th>${esc(T("explore.opens"))}</th></tr></thead><tbody>${[...cur.courses.values()].filter((c) => c.kind !== "bridge").sort((a, b) => a.semester - b.semester || a.code.localeCompare(b.code)).map((c) => `<tr><th scope="row"><a href="${u(lang, "courses", c.code)}">${c.code}</a> ${esc(bi(c.title, lang))}</th><td>${c.requires.join(", ") || "·"}</td><td>${c.unlocks.join(", ") || "·"}</td></tr>`).join("")}</tbody></table></div></details>`;
  const body = `
<div class="xp" id="xp" data-explorer data-w="${L.W}" data-h="${L.H}">
  <div class="xp-bar">
    <h1>${esc(T("explore.title"))}</h1>
    <label class="xp-track"><span>${esc(T("explore.track"))}</span><select data-xp-track><option value="">${esc(T("explore.trackNone"))}</option>${cur.tracks.map((t) => `<option value="${t.id}">${esc(bi(t.title, lang))}</option>`).join("")}</select></label>
    <span class="xp-legend"><i class="lg lg-req"></i>${esc(T("explore.legendReq"))}<i class="lg lg-con"></i>${esc(T("explore.legendCon"))}<i class="lg lg-done"></i>${esc(T("explore.legendDone"))}</span>
    <span class="xp-btns"><button class="btn btn-s" type="button" data-xp-side aria-controls="xp-panel" aria-expanded="true" data-on="${esc(T("explore.hidePanel"))}" data-off="${esc(T("explore.showPanel"))}">${esc(T("explore.hidePanel"))}</button><button class="btn btn-s" type="button" data-xp-fit aria-pressed="false" data-on="${esc(T("explore.actual"))}" data-off="${esc(T("explore.fit"))}">${esc(T("explore.fit"))}</button><button class="icon-btn" type="button" data-xp-full aria-label="${esc(T("nav.full"))}" title="${esc(T("nav.full"))}">${ICON.full}</button></span>
    <p class="xp-full-status" data-xp-full-status role="status" aria-live="polite" aria-atomic="true" data-cancelled="${esc(T("pageTools.cancelled"))}" data-unavailable="${esc(T("pageTools.unavailable"))}"></p>
  </div>
  <div class="xp-body">
    <div class="xp-scroll" data-xp-scroll tabindex="0"><div class="xp-canvas" data-xp-canvas style="width:${L.W}px;height:${L.H}px" dir="ltr">
      <svg class="xp-svg" width="${L.W}" height="${L.H}" viewBox="0 0 ${L.W} ${L.H}" aria-hidden="true">${yearBands}${rowStripes}<g class="edges">${edges}</g></svg>
      ${heads}${labels}${nodes}
    </div></div>
    <aside class="xp-panel" id="xp-panel" data-xp-panel aria-live="polite"><p class="xp-hint">${esc(T("explore.hint"))}</p><p class="lede">${esc(T("explore.lede"))}</p></aside>
  </div>
</div>
<div class="xp-after">${list}</div>`;
  return shell(site, lang, { page: "explore", title: T("explore.title"), desc: T("explore.lede"), body, rest: "explore/" });
}

// ---------------------------------------------------------------- the course page
export function lessonHref(site, lang, c, l) {
  return l.written ? `/${lang}/courses/${c.code}/${l.id}/` : null;
}

function courseOutline(site, lang, c, currentId = null) {
  const T = site.T(lang);
  return (c.spec.modules || []).map((m) => {
    const ls = c.lessons.filter((l) => l.module === m.n);
    const open = currentId ? ls.some((l) => l.id === currentId) : false;
    return `<details class="ol-mod"${open ? " open" : ""}><summary><span class="ol-n">${m.n}</span><span class="ol-t">${esc(bi(m.title, lang))}</span></summary><ol>${ls.map((l) => { const href = lessonHref(site, lang, c, l); return `<li${l.id === currentId ? ' class="here"' : ""}>${href ? `<a href="${href}" data-lesson="${c.code}/${l.id}"><i class="ms"></i><span>${esc(bi(l.title, lang))}</span></a>` : `<span class="ol-pending"><i class="ms"></i><span>${esc(bi(l.title, lang))}</span></span>`}</li>`; }).join("")}</ol></details>`;
  }).join("");
}

export function coursePage(site, lang, c) {
  const T = site.T(lang);
  const cur = site.cur;
  const s = c.spec;
  if (!s) {
    const body = `<header class="page-h course-h st-${c.strand}"><div><p class="crumbs"><a href="${u(lang, "courses")}">${esc(T("nav.courses"))}</a></p><h1><span class="code">${c.code}</span> ${esc(bi(c.title, lang))}</h1><p class="lede">${esc(T("prog.notYet"))}</p></div></header>`;
    return shell(site, lang, { page: "course", title: c.code, body, rest: `courses/${c.code}/` });
  }
  const ready = c.lessons.filter((l) => l.written).length;
  const first = c.lessons.find((l) => l.written);
  const mins = { lessons: c.lessons.reduce((a, l) => a + l.minutes, 0), practice: (s.modules || []).reduce((a, m) => a + (m.practice_minutes || 0), 0), assign: s.assessment?.authentic?.minutes || 0, final: s.assessment?.final?.minutes || 0 };
  const total = mins.lessons + mins.practice + mins.assign + mins.final;
  const wl = [["lessons", "wLessons"], ["practice", "wPractice"], ["assign", "wAssign"], ["final", "wFinal"]].map(([k, key]) => `<span class="wl wl-${k}" style="flex:${mins[k]}" title="${esc(T("course." + key))}: ${(mins[k] / 60).toFixed(1)} ${esc(T("unit.h"))}"><b>${Math.round(mins[k] / 60)}</b> ${esc(T("course." + key))}</span>`).join("");
  const track = c.track ? cur.tracks.find((t) => t.id === c.track) : null;
  const place = c.kind === "bridge" ? T("kind.bridge") : `${T("unit.year")} ${c.year} · ${T("unit.semester")} ${c.semester}`;
  const strand = cur.programme.strands.find((x) => x.id === c.strand);
  const towards = [...c.foundationOf.map((id) => [id, true]), ...c.usefulFor.map((id) => [id, false])].map(([id, f]) => { const t = cur.tracks.find((x) => x.id === id); return `<a class="chip st-specialization${f ? "" : " chip-soft"}" href="${u(lang, "pathways")}#track-${id}">${esc(bi(t.title, lang))}</a>`; }).join("");
  const pathBox = `<section class="cpath"><h2>${esc(T("course.path"))}</h2><div class="cpath-row"><div class="cpath-col"><h3>${esc(T("explore.needs"))}</h3>${c.requires.length ? `<p class="chips chips-col">${c.requires.map((k) => chip(site, lang, k)).join("")}</p>` : `<p class="muted">${esc(T("explore.none"))}</p>`}${c.concurrent?.length ? `<h3>${esc(T("explore.with"))}</h3><p class="chips chips-col">${c.concurrent.map((k) => chip(site, lang, k)).join("")}</p>` : ""}${c.ancestors.length > c.requires.length ? `<p class="muted">${c.ancestors.length} ${esc(T("explore.upstream"))}</p>` : ""}</div><div class="cpath-mid">${ICON.arrow}<div class="cpath-this st-${c.strand}"><b>${c.code}</b>${ring("course:" + c.code, "ring-l")}</div>${ICON.arrow}</div><div class="cpath-col"><h3>${esc(T("explore.opens"))}</h3>${c.unlocks.length ? `<p class="chips chips-col">${c.unlocks.map((k) => chip(site, lang, k)).join("")}</p>` : `<p class="muted">${esc(T("explore.noneOpen"))}</p>`}${c.descendants.length > c.unlocks.length ? `<p class="muted">${c.descendants.length} ${esc(T("explore.downstream"))}</p>` : ""}${towards ? `<h3>${esc(T("explore.towards"))}</h3><p class="chips chips-col">${towards}</p>` : ""}${track ? `<h3>${esc(T("kind.elective"))} ${c.elective_index}</h3><p class="chips chips-col"><a class="chip st-specialization" href="${u(lang, "pathways")}#track-${track.id}">${esc(bi(track.title, lang))}</a></p>` : ""}</div></div><p><a class="more" href="${u(lang, "explore")}?course=${c.code}">${esc(T("home.map"))} ${ICON.arrow}</a></p></section>`;
  const modules = (s.modules || []).map((m) => {
    const ls = c.lessons.filter((l) => l.module === m.n);
    const mm = ls.reduce((a, l) => a + l.minutes, 0) + (m.practice_minutes || 0);
    return `<details class="mod" id="m${m.n}"${m.n === 1 ? " open" : ""}><summary><span class="mod-n">${m.n}</span><span class="mod-t"><b>${esc(bi(m.title, lang))}</b><small>${ls.length} ${esc(T("unit.lessons"))} · ${(mm / 60).toFixed(1)} ${esc(T("unit.h"))}</small></span><span class="bar bar-m"><i data-bar="module:${c.code}/${m.n}"></i></span></summary><div class="mod-in"><p class="mod-s">${esc(bi(m.summary, lang))}</p><ol class="les-list">${ls.map((l) => { const href = lessonHref(site, lang, c, l); const inner = `<i class="ms"></i><span class="les-n">${m.n}.${l.n}</span><span class="les-t">${esc(bi(l.title, lang))}</span><span class="tag tag-${l.kind}">${esc(T("kind." + l.kind))}</span><span class="les-m">${l.minutes} ${esc(T("unit.min"))}</span>${href ? (lang !== "en" && !l.tr?.[lang] ? `<span class="tag tag-en">${esc(T("course.english"))}</span>` : "") : `<span class="tag tag-pending">${esc(T("course.pending"))}</span>`}`; return `<li>${href ? `<a class="les" href="${href}" data-lesson="${c.code}/${l.id}">${inner}</a>` : `<span class="les les-pending">${inner}</span>`}<ul class="les-obj">${(l.objectivesTr?.[lang] || l.objectives).map((o) => `<li>${esc(o)}</li>`).join("")}</ul></li>`; }).join("")}</ol><p class="mod-p"><b>${esc(T("course.practice"))}</b> (${m.practice_minutes} ${esc(T("unit.min"))}): ${esc(bi(m.practice, lang))}</p>${m.primary_source ? `<p class="mod-p"><b>${esc(T("course.source"))}:</b> ${esc(bi(m.primary_source, lang))}</p>` : ""}</div></details>`;
  }).join("");
  const outcomes = (s.outcomes || []).map((o) => `<li><span class="tag lv-${o.level}">${esc(T("level." + o.level))}</span><span>${esc(bi(o.text, lang))}</span><small>${o.id}</small></li>`).join("");
  const readings = ["primary", "secondary", "reference"].map((k) => { const list = (s.readings || []).filter((r) => r.kind === k); return list.length ? `<h3>${esc(T("kind." + k))}</h3><ul class="readings">${list.map((r) => `<li><span class="rd-c">${esc(r.cite)}</span> <span class="tag acc-${r.access}">${esc(T("access." + r.access))}</span><br><small>${esc(bi(r.note, lang))}</small></li>`).join("")}</ul>` : ""; }).join("");
  const terms = (s.terms || []).map((t) => `<div class="gl-row"><dt>${esc(t.term)}${t.ar ? ` <span lang="ar" dir="rtl" class="ar">${esc(t.ar)}</span>` : ""}</dt><dd>${esc(bi(t.gloss, lang))}</dd></div>`).join("");
  const a = s.assessment || {};
  const rubric = a.authentic?.rubric?.length ? `<div class="table-wrap" tabindex="0"><table class="rubric"><thead><tr><th></th><th>1</th><th>2</th><th>3</th><th>4</th></tr></thead><tbody>${a.authentic.rubric.map((r) => `<tr><th scope="row">${esc(r.tr?.[lang]?.criterion ?? r.criterion)}</th>${r.levels.map((x, j) => `<td>${esc(r.tr?.[lang]?.levels?.[j] ?? x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : "";
  const blueprint = a.final?.blueprint?.length ? `<ul class="blueprint">${a.final.blueprint.map((b) => `<li><span class="bp-o">${esc(b.outcome)}</span><span class="bar bar-l"><i style="width:${Math.min(100, b.weight * 3)}%"></i></span><b>${b.weight}%</b><span class="tag lv-${b.demand}">${esc(T("level." + b.demand))}</span></li>`).join("")}</ul>` : "";
  const labs = (s.labs || []).map((id) => { const l = site.labs.find((x) => x.id === id); return l ? `<a class="chip" href="${u(lang, "labs", ...(l.status === "open" ? [id] : []))}">${esc(bi(l.title, lang))}</a>` : ""; }).join("");
  const body = `
<header class="page-h course-h st-${c.strand}">
  <div>
    <p class="crumbs"><a href="${u(lang, "courses")}">${esc(T("nav.courses"))}</a> <span>${esc(place)}</span> <span><i class="sw"></i>${esc(strand ? bi(strand.title, lang) : T("kind.bridge"))}</span> <span>${esc(T("kind." + c.kind))}</span></p>
    <h1><span class="code">${c.code}</span> ${esc(bi(s.title, lang))}</h1>
    ${lang !== "ar" && s.title?.ar ? `<p class="ar course-ar" lang="ar" dir="rtl">${esc(s.title.ar)}</p>` : ""}
    <p class="lede">${esc(bi(s.short, lang))}</p>
    <p class="cta">${first ? `<a class="btn btn-primary" href="/${lang}/courses/${c.code}/${first.id}/" data-course-resume="${c.code}">${esc(T("course.start"))} ${ICON.arrow}</a>` : ""}<button class="btn" type="button" data-plan-toggle="${c.code}" data-on="${esc(T("path.inplan"))}" data-off="${esc(T("path.add"))}">${esc(T("path.add"))}</button><button class="btn" type="button" data-offline="${c.code}" hidden>${esc(T("js.saveOffline"))}</button></p>
    <p class="course-facts"><span><b>${c.hours}</b> ${esc(T("unit.hours"))}</span><span><b>${(s.modules || []).length}</b> ${esc(T("unit.modules"))}</span><span><b>${c.lessons.length}</b> ${esc(T("unit.lessons"))}</span><span class="${ready === c.lessons.length ? "ok" : "warn"}">${esc(T("course.lessonsReady", { n: ready, m: c.lessons.length }))}</span></p>
  </div>
  <div class="course-ring">${ring("course:" + c.code, "ring-xl")}<span data-state="course:${c.code}" class="state-pill"></span></div>
</header>
<nav class="jump"><a href="#overview">${esc(T("course.overview"))}</a><a href="#path">${esc(T("course.path"))}</a><a href="#modules">${esc(T("course.modules"))}</a><a href="#assessment">${esc(T("course.assessment"))}</a>${coursePodcastNav(c.code, lang)}${courseBookNav(c.code, lang)}<a href="#readings">${esc(T("course.readings"))}</a><a href="#terms">${esc(T("course.terms"))}</a></nav>
<div class="course-grid">
  <div class="course-main">
    <section id="overview" class="block"${lang === "en" || c.trLangs?.includes(lang) ? "" : ' lang="en" dir="ltr"'}><h2>${esc(T("course.overview"))}</h2><p>${esc(bi(s.description, lang))}</p><h3>${esc(T("course.why"))}</h3><p>${esc(bi(s.why, lang))}</p><h3>${esc(T("course.outcomes"))}</h3><ol class="outcomes">${outcomes}</ol></section>
    <section id="modules" class="block"><h2>${esc(T("course.modules"))}</h2><div class="mods"${lang === "en" || lang === "ar" || c.trLangs?.includes(lang) ? "" : ' lang="en" dir="ltr"'}>${modules}</div></section>
    <section id="assessment" class="block"${lang === "en" || c.trLangs?.includes(lang) ? "" : ' lang="en" dir="ltr"'}><h2>${esc(T("course.assessment"))}</h2><h3>${esc(T("course.formative"))}</h3><p>${esc(bi(a.formative, lang))}</p><h3>${esc(T("course.authentic"))}${colon(lang)} ${esc(bi(a.authentic?.title, lang))} <small>${Math.round((a.authentic?.minutes || 0) / 60)} ${esc(T("unit.h"))}</small></h3><p>${esc(bi(a.authentic?.brief, lang))}</p><h4>${esc(T("course.rubric"))}</h4>${rubric}<h3>${esc(T("course.final"))} <small>${a.final?.minutes || 0} ${esc(T("unit.min"))}</small></h3><p>${esc(bi(a.final?.description, lang))}</p><h4>${esc(T("course.blueprint"))}</h4>${blueprint}</section>
    ${coursePodcastSection(c.code, lang)}
    ${courseBookSection(c.code, lang)}
    <section id="readings" class="block"${lang === "en" || c.trLangs?.includes(lang) ? "" : ' lang="en" dir="ltr"'}><h2>${esc(T("course.readings"))}</h2>${readings}</section>
    <section id="terms" class="block"${lang === "en" || c.trLangs?.includes(lang) ? "" : ' lang="en" dir="ltr"'}><h2>${esc(T("course.terms"))}</h2><dl class="terms">${terms}</dl></section>
  </div>
  <aside class="course-side">
    <div id="path">${pathBox}</div>
    <section class="side-box"><h2>${esc(T("course.workload"))}</h2><div class="wlbar">${wl}</div><p class="muted">${(total / 60).toFixed(1)} ${esc(T("unit.hours"))}</p></section>
    ${labs ? `<section class="side-box"><h2>${esc(T("course.labs"))}</h2><p class="chips">${labs}</p></section>` : ""}
    <section class="side-box"${lang === "en" || c.trLangs?.includes(lang) ? "" : ' lang="en" dir="ltr"'}><h2>${esc(T("course.scope"))}</h2><p>${esc(bi(s.scope_notes, lang))}</p></section>
    <section class="side-box status-box"><h2>${esc(T("course.status"))}</h2><p>${esc(s.review?.status === "released" ? T(s.review.ai_review === "none" ? "course.statusReleasedUnreviewed" : "course.statusReleased", { by: (s.review.authored_by || "").replace(/^AI draft \(([^)]*)\)/, "$1"), ai: s.review.ai_review?.date || "", date: s.review.released || "", reviser: s.review.revised_by || "" }) : T("course.statusDraft", { by: s.review?.authored_by || "", needs: (s.review?.needs || []).join(", ") }))}</p></section>
  </aside>
</div>`;
  return shell(site, lang, { page: "course", title: `${c.code} ${bi(s.title, lang)}`, desc: bi(s.short, lang), body, rest: `courses/${c.code}/` });
}

// ---------------------------------------------------------------- the lesson studio
// A visitor's report on a lesson opens a new GitHub issue whose title names the course, module and lesson exactly,
// and whose body offers the kinds of report (correction, wrong information, source, proposal, anything else).
const ISSUES = "https://github.com/amado2k5/islam-museum/issues/new";
function reportHref(c, m, l, lang) {
  const title = `[Open Islamic Education] ${c.code} ${bi(c.spec.title, "en")}, Module ${m.n}: ${bi(m.title, "en")}, Lesson ${l.module}.${l.n}: ${bi(l.title, "en")}`;
  const body = [
    `**Course:** ${c.code} ${bi(c.spec.title, "en")} (Year ${c.year ?? "?"}, Semester ${c.semester ?? "?"})`,
    `**Module:** ${m.n}. ${bi(m.title, "en")}`,
    `**Lesson:** ${l.module}.${l.n} ${bi(l.title, "en")} (file ${c.code}/lessons/${l.id}.en.md)`,
    `**Page:** https://university.islam.museum/${lang}/courses/${c.code}/${l.id}/ (read in: ${lang})`,
    "",
    "**What kind of report is this?** (tick any, or write your own)",
    "- [ ] A correction (a typo, a wrong word, a wrong reference)",
    "- [ ] Wrong or doubtful information",
    "- [ ] A missing or better source",
    "- [ ] An exercise or answer that is wrong or unclear",
    "- [ ] A translation problem",
    "- [ ] A proposal or suggestion",
    "- [ ] Something else",
    "",
    "**Where in the lesson?** (section name, exercise number or a short quotation)",
    "",
    "",
    "**What is wrong, or what do you propose?**",
    "",
    "",
    "**Your source, if any** (book, page, edition, or link)",
    "",
  ].join("\n");
  return `${ISSUES}?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
}

export function lessonPage(site, lang, c, l) {
  const T = site.T(lang);
  const s = c.spec;
  // Empty translation files must use the existing labelled fallback, never an empty outline.
  const tl = l.tr?.[lang]?.sections?.length ? l.tr[lang] : undefined;
  const R = renderLesson(tl ? { ...l, parsed: tl } : l, T);
  const m = s.modules.find((x) => x.n === l.module);
  const i = c.lessons.findIndex((x) => x.id === l.id);
  const near = (step) => { for (let k = i + step; k >= 0 && k < c.lessons.length; k += step) if (c.lessons[k].written) return c.lessons[k]; return null; };
  const prev = near(-1), next = near(1);
  const terms = (s.terms || []).map((t) => `<div class="gl-row"><dt>${esc(t.term)}${t.ar ? ` <span lang="ar" dir="rtl" class="ar">${esc(t.ar)}</span>` : ""}</dt><dd>${esc(bi(t.gloss, lang))}</dd></div>`).join("");
  const steps = R.outline.map((o) => `<a href="#${o.id}" class="step" aria-label="${esc(T("sec." + o.key))}" data-step="${o.key}"><i></i><span>${esc(T("sec." + o.key))}</span></a>`).join("");
  const outline = R.outline.map((o) => `<li><a href="#${o.id}" data-step="${o.key}">${esc(T("sec." + o.key))}</a>${o.sub.length ? `<ol>${o.sub.map((x) => `<li><a href="#${x.id}">${x.title}</a></li>`).join("")}</ol>` : ""}</li>`).join("");
  const data = { course: c.code, id: l.id, key: `${c.code}/${l.id}`, title: l.title.en, module: l.module, minutes: l.minutes, exercises: R.exercises, cards: R.cards.length, prev: prev ? `/${lang}/courses/${c.code}/${prev.id}/` : null, next: next ? `/${lang}/courses/${c.code}/${next.id}/` : null, courseTitle: bi(s.title, lang) };
  const body = `
<div class="studio" data-studio>
  <script type="application/json" id="lesson-data">${json(data)}</script>
  <aside class="st-left" id="st-left" aria-label="${esc(T("lesson.course"))}">
    <a class="st-course st-${c.strand}" href="${u(lang, "courses", c.code)}"><b>${c.code}</b><span>${esc(bi(s.title, lang))}</span>${ring("course:" + c.code)}</a>
    <nav class="ol">${courseOutline(site, lang, c, l.id)}</nav>
  </aside>
  <article class="st-main" lang="${tl ? lang : "en"}" dir="${tl ? dirOf(lang) : "ltr"}">
    <div class="st-bar" dir="${dirOf(lang)}">
      <button class="icon-btn" type="button" data-toggle="left" aria-label="${esc(T("lesson.course"))}" title="${esc(T("lesson.course"))}">${ICON.panelL}</button>
      <nav class="steps" aria-label="${esc(T("lesson.outline"))}">${steps}</nav>
      <span class="st-count" data-ex-count></span>
      <button class="icon-btn" type="button" data-size="-1" aria-label="${esc(T("lesson.size"))} −" title="${esc(T("lesson.size"))} −">A−</button>
      <button class="icon-btn" type="button" data-size="1" aria-label="${esc(T("lesson.size"))} +" title="${esc(T("lesson.size"))} +">A+</button>
      <button class="icon-btn" type="button" data-focus aria-pressed="false" aria-label="${esc(T("lesson.focus"))}" title="${esc(T("lesson.focus"))}">${ICON.full}</button>
      <button class="icon-btn" type="button" data-toggle="right" aria-label="${esc(T("lesson.tools"))}" title="${esc(T("lesson.tools"))}">${ICON.panelR}</button>
    </div>
    <header class="lh">
      <p class="crumbs"><a href="${u(lang, "courses", c.code)}">${c.code}</a> <a href="${u(lang, "courses", c.code)}#m${m.n}">${esc(T("unit.module"))} ${m.n}: ${esc(bi(m.title, lang))}</a></p>
      <h1><span class="lh-n">${l.module}.${l.n}</span> ${esc(bi(l.title, lang))}</h1>
      <p class="lh-meta"><span class="tag tag-${l.kind}">${esc(T("kind." + l.kind))}</span><span>${esc(T("lesson.time", { n: l.minutes }))}</span><span>${l.stats.words.toLocaleString("en-US")} ${esc(T("unit.words"))}</span><span class="state-pill" data-state="lesson:${c.code}/${l.id}"></span></p>
      ${l.parsed?.meta?.review?.status === "released" ? `<p class="lh-draft">${esc(T(l.parsed.meta.review.ai_review === "none" ? "lesson.releasedUnreviewed" : "lesson.released", { ai: l.parsed.meta.review.ai_review?.date || "", date: l.parsed.meta.review.released || "", reviser: l.parsed.meta.review.revised_by || "" }))}</p>` : site.target === "release" ? "" : `<p class="lh-draft">${esc(T("lesson.draft"))}</p>`}
      ${lang === "en" || tl ? "" : `<p class="lh-draft" lang="${lang}" dir="${dirOf(lang)}">${esc(T("lesson.english"))}</p>`}
      ${tl?.meta?.translation?.read_by_human === false ? `<p class="lh-draft">${esc(T("lesson.machine"))}</p>` : ""}
      <div class="objectives"><h2>${esc(T("lesson.objectives"))}</h2><ul>${(l.objectivesTr?.[lang] || l.objectives).map((o) => `<li>${esc(o)}</li>`).join("")}</ul></div>
    </header>
    <div class="lesson-body">${R.html}</div>
    <footer class="lf" dir="${dirOf(lang)}">
      <p class="lf-hint">${esc(T("lesson.doneHint"))}</p>
      <p class="lf-done"><button class="btn btn-primary btn-xl" type="button" data-done data-on="${esc(T("lesson.undone"))}" data-off="${esc(T("lesson.done"))}">${esc(T("lesson.done"))}</button></p>
      <p class="lf-report"><a class="btn" href="${esc(reportHref(c, m, l, lang))}" target="_blank" rel="noopener">${esc(T("lesson.report"))}</a><br><small class="muted">${esc(T("lesson.reportHint"))}</small></p>
      <nav class="lf-nav">${prev ? `<a class="btn" rel="prev" href="/${lang}/courses/${c.code}/${prev.id}/"><span class="flip">${ICON.arrow}</span> ${esc(T("lesson.prev"))}: ${esc(bi(prev.title, lang))}</a>` : "<span></span>"}${next ? `<a class="btn btn-primary" rel="next" href="/${lang}/courses/${c.code}/${next.id}/">${esc(T("lesson.next"))}: ${esc(bi(next.title, lang))} ${ICON.arrow}</a>` : `<a class="btn" href="${u(lang, "courses", c.code)}">${c.code} ${ICON.arrow}</a>`}</nav>
    </footer>
  </article>
  <aside class="st-right" id="st-right" aria-label="${esc(T("lesson.tools"))}">
    <div class="tabs" role="tablist"><button role="tab" type="button" aria-selected="true" data-tab="outline">${esc(T("lesson.outline"))}</button><button role="tab" type="button" aria-selected="false" data-tab="sources">${esc(T("lesson.sources"))}</button><button role="tab" type="button" aria-selected="false" data-tab="notes">${esc(T("lesson.notes"))}</button><button role="tab" type="button" aria-selected="false" data-tab="terms">${esc(T("lesson.glossary"))}</button></div>
    <div class="tab" data-pane="outline"><ol class="lo">${outline}</ol></div>
    <div class="tab" data-pane="sources" hidden><ol class="sources">${R.sources.map((x) => `<li><span class="src-kind src-${esc(x.kind)}">${esc(T("kind." + x.kind))}</span> ${inline(x.cite)}</li>`).join("")}</ol></div>
    <div class="tab" data-pane="notes" hidden><label for="notes">${esc(T("lesson.notesHint"))}</label><textarea id="notes" data-notes rows="14"></textarea><p class="muted" data-notes-saved></p></div>
    <div class="tab" data-pane="terms" hidden><input type="search" class="find" data-terms-find placeholder="${esc(T("gloss.filter"))}" aria-label="${esc(T("gloss.filter"))}"><dl class="terms">${terms}</dl></div>
  </aside>
</div>`;
  return shell(site, lang, { page: "lesson", title: `${bi(l.title, lang)} · ${c.code}`, desc: (l.objectivesTr?.[lang] || l.objectives).join(" "), body, rest: `courses/${c.code}/${l.id}/` });
}

export { courseCard, md };
