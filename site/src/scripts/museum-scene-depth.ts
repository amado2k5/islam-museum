// Eligibility is measured after fonts and whenever the actual layout changes.
// Scroll progress belongs to CSS: no wheel/touch/scroll/history interception.
import { sceneDepthFits } from "../lib/museum-scene-depth";
const home = document.querySelector(".museum-home");
if (home && globalThis.CSS?.supports?.("animation-timeline: view()") && CSS.supports("animation-range: cover 0% cover 100%") && typeof ResizeObserver === "function") {
  const scenes = [...home.querySelectorAll<HTMLElement>("[data-museum-scene][data-scene-depth-candidate]")];
  const header = home.querySelector<HTMLElement>("header.site");
  let pending = 0;
  const measure = () => {
    pending = 0;
    const headerHeight = header?.offsetHeight ?? 0;
    for (const scene of scenes) {
      const body = scene.querySelector<HTMLElement>(":scope > .museum-scene-body");
      const trail = scene.querySelector<HTMLElement>(":scope > .museum-scene-trail");
      const height = Math.max(body?.offsetHeight ?? 0, body?.scrollHeight ?? 0);
      const fit = sceneDepthFits(innerWidth, innerHeight, headerHeight, height, trail?.offsetHeight ?? 0);
      if (fit) scene.dataset.sceneDepth = "fit";
      else delete scene.dataset.sceneDepth;
    }
  };
  const schedule = () => { if (!pending) pending = requestAnimationFrame(measure); };
  const observer = new ResizeObserver(schedule);
  for (const scene of scenes) {
    for (const node of scene.querySelectorAll(":scope > .museum-scene-body, :scope > .museum-scene-trail")) observer.observe(node);
  }
  if (header) observer.observe(header);
  addEventListener("resize", schedule, { passive: true });
  if (document.fonts?.ready?.then) document.fonts.ready.then(schedule);
  if (typeof document.fonts?.addEventListener === "function") document.fonts.addEventListener("loadingdone", schedule);
  schedule();
}
