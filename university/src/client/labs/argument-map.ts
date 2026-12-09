// Argument map: break an argument into a claim, the reasons given for it, the objections to it, and the
// replies. The map shows structure only. Whether a premise is true is a separate question.
import { h, esc, field, button, select, text, area, uid, shelf, shelfBar, bind, type Doc } from "../labkit";

type Rel = "" | "for" | "against";
interface Node { id: string; parent: string; rel: Rel; text: string; by: string; status: string }
interface AMap extends Doc { nodes: Node[]; source: string }

const STATUS: [string, string][] = [["open", "Not yet examined"], ["accepted", "Accepted by both sides"], ["disputed", "Disputed"]];
const node = (parent: string, rel: Rel, textValue = "", by = "", status = "open"): Node => ({ id: uid(), parent, rel, text: textValue, by, status });
const blank = (): AMap => ({ id: uid(), title: "New argument", source: "", nodes: [node("", "", "")] });

/** A worked example from the modern study of Abbasid history. It reports a debate; it is not a ruling on it. */
function sample(): AMap {
  const root = node("", "", "The Bayt al-hikma of Abbasid Baghdad was an academy in which Greek science was translated into Arabic.", "The older textbook account", "disputed");
  const r1 = node(root.id, "for", "Al-Ma'mun patronised the sciences, and scholars close to him are linked to the institution by name.", "For example the entry on al-Khwarizmi in Ibn al-Nadim's Fihrist", "accepted");
  const o1 = node(r1.id, "against", "Being attached to a library is not the same as translating in it. The reports say who was employed there, not what work was done there.", "Gutas", "open");
  const r2 = node(root.id, "for", "The translation of Greek works flourished in Baghdad in the same decades.", "", "accepted");
  const o2 = node(r2.id, "against", "The translations are documented through their patrons and through the translators' own accounts, and those accounts do not place the work in the Bayt al-hikma.", "Gutas, pointing to the letter of Hunayn ibn Ishaq on his translations of Galen", "open");
  const o3 = node(root.id, "against", "The few early reports use the name for a library: a place where books were kept and copied.", "Gutas", "disputed");
  const s3 = node(o3.id, "for", "The name matches the term used for a royal library in the Sasanian state, whose administrative practice the early Abbasids continued.", "Gutas", "open");
  const o4 = node(root.id, "against", "No early source describes teaching, a staff of translators or an observatory inside it.", "Gutas", "open");
  const p4 = node(o4.id, "against", "Silence is weak evidence when the sources for the institution are so few.", "A reply a defender of the older account could make", "open");
  return { id: uid(), title: "Example: was the Bayt al-hikma a translation academy?", source: "Summarised from Dimitri Gutas, Greek Thought, Arabic Culture (Routledge, 1998), chapter 2. The summary is this lab's own and is here to show the method. Read the chapter before you rely on any line of it.", nodes: [root, r1, o1, r2, o2, o3, s3, o4, p4] };
}

/** What kind of move a node makes, seen from the main claim: support or attack, through the chain of its parents. */
export function stance(nodes: Node[], n: Node): 1 | -1 {
  let s: 1 | -1 = 1, cur: Node | undefined = n, guard = 0;
  while (cur && cur.parent && guard++ < 99) { if (cur.rel === "against") s = (s * -1) as 1 | -1; cur = nodes.find((x) => x.id === cur!.parent); }
  return s;
}
const label = (nodes: Node[], n: Node): string => {
  if (!n.parent) return "The claim";
  const p = nodes.find((x) => x.id === n.parent);
  if (n.rel === "for") return p && !p.parent ? "Reason" : "Support";
  return p && p.rel === "against" ? "Reply" : "Objection";
};

export function mount(el: HTMLElement): void {
  const sh = shelf<AMap>("argument-map", sample);
  const kids = (d: AMap, id: string): Node[] => d.nodes.filter((n) => n.parent === id);
  const outline = (d: AMap, id: string, depth: number): string[] => kids(d, id).flatMap((n) => [`${"  ".repeat(depth)}${n.rel === "for" ? "+" : "-"} [${label(d.nodes, n)}] ${n.text}${n.by ? ` (${n.by})` : ""}`, ...outline(d, n.id, depth + 1)]);
  const report = (d: AMap): string => { const root = d.nodes.find((n) => !n.parent)!; return [d.title, "", "Claim: " + root.text + (root.by ? ` (${root.by})` : ""), "", ...outline(d, root.id, 0), "", d.source ? "Source: " + d.source : "", "", "+ supports the line above it; - attacks it. A map shows structure. It does not settle whether the premises are true."].join("\n"); };

  function draw(): void {
    const d = sh.cur(), keep = sh.keep, root = d.nodes.find((n) => !n.parent) || (d.nodes[0] = node("", "", ""));
    el.textContent = "";
    el.append(shelfBar(sh, { blank, sample, report, redraw: draw, noun: "argument" }));
    const title = bind(text(d.title, "A name for this map"), d, "title", keep, draw); title.className = "ws-title"; title.setAttribute("aria-label", "Title");
    const src = bind(text(d.source, "Where the argument comes from: author, work, pages"), d, "source", keep); src.setAttribute("aria-label", "Source of the argument");
    const sum = h("div");
    const tally = (): void => {
      const N = d.nodes.filter((n) => n.parent), first = kids(d, root.id), f = first.filter((n) => n.rel === "for").length, a = first.length - f;
      const unanswered = N.filter((n) => n.rel === "against" && !kids(d, n.id).some((k) => k.rel === "against")).length;
      const bare = N.filter((n) => !kids(d, n.id).length && n.status === "open").length, disputed = d.nodes.filter((n) => n.status === "disputed").length;
      const depth = (id: string): number => 1 + Math.max(0, ...kids(d, id).map((k) => depth(k.id)));
      const pro = N.filter((n) => stance(d.nodes, n) === 1).length;
      sum.innerHTML = `<ul class="ws-stats"><li><b>${f}</b><span>reasons given directly for the claim</span></li><li><b>${a}</b><span>objections raised directly against it</span></li><li><b>${unanswered}</b><span>objections with no reply yet</span></li><li><b>${bare}</b><span>points resting on nothing you have examined</span></li><li><b>${disputed}</b><span>points marked as disputed</span></li><li><b>${depth(root.id)}</b><span>levels deep</span></li></ul>
${N.length ? `<div class="am-bal" role="img" aria-label="${pro} points on the side of the claim, ${N.length - pro} against"><i style="width:${(pro / N.length) * 100}%"></i><i style="width:${((N.length - pro) / N.length) * 100}%"></i></div><p class="sc-key"><span><i style="background:var(--ok)"></i>${pro} point${pro === 1 ? "" : "s"} on the side of the claim</span><span><i style="background:var(--red)"></i>${N.length - pro} against it</span></p><p class="lab-note">Counting points does not weigh them. One sound objection outweighs ten weak reasons. The bar only shows where the argument has been developed and where it has not.</p>` : ""}`;
    };
    const render = (n: Node): HTMLLIElement => {
      const li = h("li"), box = h("div", "am-n"); box.dataset.rel = n.rel;
      const hd = h("div", "am-h"); hd.append(h("span", "am-tag", esc(label(d.nodes, n))));
      const st = bind(select(STATUS, n.status), n, "status", keep, tally); st.setAttribute("aria-label", "How this point stands"); hd.append(st);
      if (n.parent) { const x = button("Remove", "ws-x"); x.addEventListener("click", () => { const drop = (id: string): void => { for (const k of kids(d, id)) drop(k.id); d.nodes = d.nodes.filter((m) => m.id !== id); }; drop(n.id); keep(); draw(); }); hd.append(x); }
      const ta = bind(area(n.text, 2, n.parent ? "One point, in one sentence" : "The claim being argued over, in one sentence"), n, "text", keep); ta.setAttribute("aria-label", label(d.nodes, n));
      const by = bind(text(n.by, "Who makes this point, and where"), n, "by", keep); by.setAttribute("aria-label", "Who makes this point");
      const add = h("div", "am-add");
      const mk = (rel: Rel, word: string): void => { const b = button(word, ""); b.addEventListener("click", () => { d.nodes.push(node(n.id, rel)); keep(); draw(); }); add.append(b); };
      mk("for", n.parent ? "+ Support this" : "+ Reason for it"); mk("against", n.rel === "against" ? "+ Reply to this" : "+ Objection");
      box.append(hd, ta, by, add); li.append(box);
      const ks = kids(d, n.id); if (ks.length) { const ul = h("ul"); for (const k of ks) ul.append(render(k)); li.append(ul); }
      return li;
    };
    const tree = h("ul", "am"); tree.append(render(root));
    const srcF = field("Where this argument comes from", src); srcF.classList.add("full"); srcF.style.marginBottom = "14px";
    el.append(title, srcF, h("p", "", "Start from the claim. Under it put each reason given for it and each objection raised against it, one point to a box. Under any box you can add what supports it and what answers it. A green edge supports the box above; a red edge attacks it."), sum, tree); tally();
  }
  draw();
}
