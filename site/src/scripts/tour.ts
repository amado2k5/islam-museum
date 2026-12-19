// 3D virtual museum tour — client logic for Tour3D.astro.
//
// PERF: three.js is NOT imported at the top level. It loads ONLY when the
// visitor presses the Enter button (dynamic import below), so everyone else
// gets a light page with zero WebGL cost.
//
// All user-facing strings come from the JSON payload rendered by the component
// (data.t / data.journeys / data.exhibits / data.wingTitles); exhibit labels come
// from tour/exhibits.yaml joined to their object records. All links are relative.

export {}; // keep this file a module: no globals leak across bundled scripts

interface JourneyView {
  id: string;
  kind: string; // "حدث" | "مكان" | "زمن" (see tour/journeys.yaml)
  build: string; // key into JOURNEY_BUILDERS
  title: string;
  sub: string;
  lines: string[];
}

interface ExhibitData {
  id: string;
  build: string; // key into exhibitBuilders
  label: string;
  desc: string;
  material: string;
  museum: string;
  date: string;
  note: string; // derived-date legend, when the date carries †
  href: string; // the record page
  art?: string; // framed site illustration URL; "" or absent = name plaque
  artAlt?: string;
  photos?: string; // the record page, when it has zoomable museum photographs
}

interface TourData {
  lang: "ar" | "en" | "ur" | "fr";
  dir: "ltr" | "rtl";
  t: Record<string, string>;
  journeys: JourneyView[];
  exhibits: ExhibitData[];
  halls?: Array<{ wing: string; stops: ExhibitData[] }>;
  wingTitles: Record<string, string>;
}

type THREE_NS = typeof import("three");

/* ------------------------------------------------------------------ */
/* Static part — no three.js here. Reads the data bridge, wires the   */
/* entry card, detects touch, and arms the load watchdog.              */
/* ------------------------------------------------------------------ */

function readData(root: HTMLElement): TourData | null {
  const el = root.querySelector("script[type='application/json']");
  try {
    const d = JSON.parse(el?.textContent || "null") as TourData;
    if (d && d.t && Array.isArray(d.journeys) && d.wingTitles) return d;
    return null;
  } catch {
    return null;
  }
}

function wireStatic(root: HTMLElement, data: TourData): void {
  const t = data.t;
  // Reveal the fullscreen overlay. Without JS it stays display:none and the
  // page's own fallback content is what visitors see.
  root.style.display = "block";

  // The tour starts in the look that matches the site theme.
  const theme = document.documentElement.getAttribute("data-theme");
  const dark = theme ? theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  root.setAttribute("data-look", dark ? "evening" : "day");
  // Lighter graphics start on when the browser asks to save data or reports little memory.
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  const liteEnter = root.querySelector<HTMLInputElement>("#liteEnter");
  if (liteEnter) liteEnter.checked = !!nav.connection?.saveData || (nav.deviceMemory !== undefined && nav.deviceMemory <= 2);

  const touch = matchMedia("(pointer: coarse)").matches;
  if (touch) {
    document.body.classList.add("touch");
    const hint = root.querySelector("#hint");
    if (hint && t.hint_touch) hint.textContent = t.hint_touch;
  }

  const enterCard = root.querySelector<HTMLElement>("#enterCard")!;
  const enterBtn = root.querySelector<HTMLButtonElement>("#enterBtn")!;
  const exitBtn = root.querySelector<HTMLButtonElement>("#exitBtn")!;
  const loading = root.querySelector<HTMLElement>("#loading")!;
  const failEl = root.querySelector<HTMLElement>("[data-fail]")!;

  const showFail = (msg: string) => {
    loading.style.display = "none";
    enterCard.classList.remove("hide");
    failEl.textContent = msg;
    failEl.hidden = false;
    enterBtn.disabled = false;
    enterBtn.focus();
  };

  // Wired once; each successful entry replaces the teardown below.
  // Exit asks first — with an in-page dialog, not window.confirm, which some
  // embedded browsers suppress (a suppressed confirm() silently aborts and the
  // button looks dead). Only a confirmed exit disposes the scene and returns to
  // the museum home (two-way nav). Cancel leaves the visitor where they were.
  const exitDlg = root.querySelector<HTMLElement>("#exitDlg")!;
  const exitYes = root.querySelector<HTMLButtonElement>("#exitYes")!;
  const exitStay = root.querySelector<HTMLButtonElement>("#exitStay")!;
  let teardown: (() => void) | null = null;
  let exitReturn: HTMLElement | null = null;
  const closeExit = (restore = true): void => {
    exitDlg.classList.remove("show");
    if (restore) (exitReturn && root.contains(exitReturn) ? exitReturn : exitBtn).focus({ preventScroll: true });
    exitReturn = null;
  };
  exitBtn.addEventListener("click", () => {
    exitReturn = document.activeElement as HTMLElement | null;
    exitDlg.classList.add("show");
    // The safe choice takes focus, not the destructive one.
    exitStay.focus({ preventScroll: true });
  });
  exitStay.addEventListener("click", () => closeExit());
  exitYes.addEventListener("click", () => {
    closeExit(false);
    teardown?.();
    window.location.href = `/${data.lang}/`;
  });

  enterBtn.addEventListener("click", async () => {
    enterBtn.disabled = true;
    failEl.hidden = true;
    enterCard.classList.add("hide");
    loading.style.display = "flex";
    // Let the loading state paint before the heavy synchronous scene build.
    await new Promise((r) => requestAnimationFrame(r));
    // Watchdog: if three.js (or WebGL) fails to load, say so in the entry card.
    // First visits download the 3D engine, which can take a while on a slow
    // connection — the limit is generous, it re-arms once the import resolves,
    // and `done` makes it unreachable after a successful init.
    let done = false;
    let watchdog = window.setTimeout(() => {
      if (!done) showFail(t.failed || "The 3D tour failed to load.");
    }, 60000);
    try {
      const THREE = await import("three");
      // The engine is in — what remains is the synchronous scene build, so the
      // watchdog gets a fresh window and the spinner another chance to paint.
      window.clearTimeout(watchdog);
      watchdog = window.setTimeout(() => {
        if (!done) showFail(t.failed || "The 3D tour failed to load.");
      }, 60000);
      await new Promise((r) => requestAnimationFrame(r));
      await new Promise((r) => window.setTimeout(r, 20));
      teardown = init(THREE, data, { root, enterCard, enterBtn, loading, closeExit }).teardown;
      done = true;
      window.clearTimeout(watchdog);
      // Land keyboard/screen-reader focus on the 3D view itself: the caption
      // promises Enter crosses a doorway, which a focused button would swallow.
      (root.querySelector<HTMLElement>("#app canvas") || root.querySelector<HTMLButtonElement>("#exitBtn"))?.focus({
        preventScroll: true,
      });
    } catch {
      done = true;
      window.clearTimeout(watchdog);
      showFail(t.failed || "The 3D tour failed to load.");
    }
  });
}

const tourRoot = document.getElementById("tour3d-root");
const tourData = tourRoot ? readData(tourRoot) : null;
if (tourRoot && tourData) wireStatic(tourRoot, tourData);

/* ------------------------------------------------------------------ */
/* init — ALL three.js code lives here. Called only after the dynamic  */
/* import resolves. Returns a teardown that fully disposes the tour    */
/* (used by the Exit button; a second entry rebuilds cleanly).         */
/* ------------------------------------------------------------------ */

interface InitOpts {
  root: HTMLElement;
  enterCard: HTMLElement;
  enterBtn: HTMLButtonElement;
  loading: HTMLElement;
  closeExit: () => void;
}

function init(
  THREE: THREE_NS,
  data: TourData,
  opts: InitOpts
): { teardown: () => void } {
  const { root, enterCard, enterBtn, loading, closeExit } = opts;
  const t = data.t;
  const lang = data.lang;
  const REDUCED = () => (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.getAttribute("data-motion") === "reduce");

  const $ = <T extends HTMLElement = HTMLElement>(sel: string): T =>
    root.querySelector<T>(sel)!;

  const wingTitle = (id: string): string => data.wingTitles[id] || id;
  const wingHref = (id: string): string => `/${lang}/${id}/`;

  // Listeners registered here are removed by teardown().
  const cleanups: Array<() => void> = [];
  function listen(
    el: Window | HTMLElement,
    type: string,
    fn: EventListener,
    opts?: AddEventListenerOptions
  ): void {
    el.addEventListener(type, fn, opts);
    cleanups.push(() => el.removeEventListener(type, fn, opts));
  }

  /* ---------------- wings & exhibits ---------------- */
  interface Wing {
    id: string;
    color: number;
  }
  const WINGS: Wing[] = [
    { id: "time", color: 0x3b6ea5 },
    { id: "place", color: 0x2e8b7a },
    { id: "people", color: 0xc08a3e },
    { id: "ideas", color: 0x7a5fc0 },
    { id: "objects", color: 0xd4a017 },
    { id: "words", color: 0x4fa3c7 },
    { id: "living", color: 0x5da24f },
    { id: "today", color: 0xc75b6e },
    { id: "made", color: 0x9a7b4f },
  ];

  interface Exhibit extends ExhibitData {
    x: number;
    spinObj?: THREE.Object3D;
  }
  // Stops in order; labels, dates and record links come from the page data.
  // EXHIBITS is the stop list of the hall the visitor is in (Objects or a data-built hall).
  const OBJECT_EXHIBITS: Exhibit[] = (data.exhibits || []).map((e) => ({ ...e, x: 0 }));
  const HALL_STOPS = new Map<string, Exhibit[]>(
    (data.halls || []).map((h) => [h.wing, h.stops.map((s) => ({ ...s, x: 0 }))])
  );
  const stopsOf = (id: string): Exhibit[] => (id === "objects" ? OBJECT_EXHIBITS : HALL_STOPS.get(id) || []);
  let curWing: Wing = WINGS.find((w) => w.id === "objects")!;
  let EXHIBITS: Exhibit[] = OBJECT_EXHIBITS;

  /* ---------------- looks: daytime and evening ---------------- */
  type Look = "day" | "evening";
  interface Palette {
    bg: number; fog: [number, number]; hemiSky: number; hemiGround: number; hemi: number; sun: number;
    floor: string; grid: string; gold: string; wall: string; niche: string; band: string; dome: string; rib: string;
    girih: string; girihFill: string; starHole: string; plaqueBg: string; plaqueFg: string; panelGlow: number;
    stone: number; hallPed: number; rings: [number, number]; gFloor: number; gWall: number; gCeil: number; back: number; ped: number;
  }
  const LOOKS: Record<Look, Palette> = {
    evening: {
      bg: 0x0d1b2e, fog: [30, 95], hemiSky: 0xbcd0f0, hemiGround: 0x3a2c18, hemi: 0.55, sun: 1.15,
      floor: "#1b2b4a", grid: "rgba(212,160,23,.16)", gold: "#d4a017", wall: "#22345c", niche: "#182747", band: "#2a3f6e",
      dome: "#1d2c4f", rib: "rgba(212,160,23,.4)", girih: "#131e38", girihFill: "rgba(212,160,23,.12)",
      starHole: "rgba(13,27,46,.9)", plaqueBg: "#0e1830", plaqueFg: "#f5d67b", panelGlow: 0.35,
      stone: 0x9a8a68, hallPed: 0x8a6f4d, rings: [0x9a7f58, 0x8a6f4d], gFloor: 0x2b3a58, gWall: 0x24345a, gCeil: 0x182442, back: 0x0e1830, ped: 0x6e5b3e,
    },
    day: {
      bg: 0xf1e6cf, fog: [45, 140], hemiSky: 0xfff6e0, hemiGround: 0xb89a6a, hemi: 0.95, sun: 1.5,
      floor: "#d9c7a3", grid: "rgba(122,86,30,.22)", gold: "#a8741a", wall: "#e6d6b4", niche: "#d2bc92", band: "#c9ad7c",
      dome: "#efe2c4", rib: "rgba(150,105,30,.45)", girih: "#e9dcbf", girihFill: "rgba(168,116,26,.14)",
      starHole: "rgba(90,61,12,.85)", plaqueBg: "#f5eedd", plaqueFg: "#5a3d0c", panelGlow: 0.08,
      stone: 0xd8c8a4, hallPed: 0xb59a70, rings: [0xd6c098, 0xc8b088], gFloor: 0xcdb994, gWall: 0xeadcbf, gCeil: 0xf3ead6, back: 0xd9c6a0, ped: 0xa88c62,
    },
  };
  let look: Look = root.getAttribute("data-look") === "day" ? "day" : "evening";
  let P: Palette = LOOKS[look];
  let lite = !!root.querySelector<HTMLInputElement>("#liteEnter")?.checked;

  /* ---------------- renderer / scene / camera / lights ---------------- */
  const app = $("#app");
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(lite ? 1 : Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = !lite;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  app.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(P.bg);
  const fog = new THREE.Fog(P.bg, P.fog[0], P.fog[1]);
  scene.fog = fog;

  const camera = new THREE.PerspectiveCamera(
    70,
    innerWidth / innerHeight,
    0.1,
    220
  );
  camera.rotation.order = "YXZ";

  const hemi = new THREE.HemisphereLight(P.hemiSky, P.hemiGround, P.hemi);
  if (lite) hemi.intensity += 0.4;
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe9b8, P.sun);
  sun.position.set(6, 26, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -35;
  sun.shadow.camera.right = 35;
  sun.shadow.camera.top = 35;
  sun.shadow.camera.bottom = -35;
  scene.add(sun);

  // Shared materials used by several builders.
  const stoneMat = new THREE.MeshStandardMaterial({
    color: P.stone,
    roughness: 0.8,
  });
  const brass = new THREE.MeshStandardMaterial({
    color: 0xc9973f,
    metalness: 0.9,
    roughness: 0.35,
  });
  const goldM = new THREE.MeshStandardMaterial({
    color: 0xd4a017,
    metalness: 0.95,
    roughness: 0.25,
  });
  const creamM = new THREE.MeshStandardMaterial({
    color: 0xf3e9d2,
    roughness: 0.8,
  });

  /* ---------------- canvas-texture helpers ---------------- */
  type Ctx2D = CanvasRenderingContext2D & {
    roundRect(
      x: number,
      y: number,
      w: number,
      h: number,
      radii?: number
    ): void;
  };
  const c2dProto = CanvasRenderingContext2D.prototype as Ctx2D;
  if (
    typeof CanvasRenderingContext2D !== "undefined" &&
    typeof c2dProto.roundRect !== "function"
  ) {
    c2dProto.roundRect = function (
      this: CanvasRenderingContext2D,
      x: number,
      y: number,
      w: number,
      h: number
    ) {
      this.rect(x, y, w, h);
    };
  }
  function canvasTex(
    w: number,
    h: number,
    draw: (g: CanvasRenderingContext2D, w: number, h: number) => void
  ): THREE.CanvasTexture {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d")!, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
  // Textures drawn from the palette; a look switch redraws them on the same canvas.
  const repaints: Array<() => void> = [];
  function lookTex(
    w: number,
    h: number,
    draw: (g: CanvasRenderingContext2D, w: number, h: number) => void,
    list: Array<() => void> = repaints
  ): THREE.CanvasTexture {
    const tex = canvasTex(w, h, draw);
    list.push(() => {
      const g = (tex.image as HTMLCanvasElement).getContext("2d")!;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, w, h);
      draw(g, w, h);
      tex.needsUpdate = true;
    });
    return tex;
  }
  const FONT = (px: number): string =>
    `800 ${px}px "Aref Ruqaa","Noto Naskh Arabic","Segoe UI",Tahoma,sans-serif`;
  function textSprite(
    text: string,
    opts: {
      px?: number;
      fg?: string;
      bg?: string;
      pad?: number;
      border?: string;
    } = {}
  ): THREE.Sprite {
    const { px = 64, fg = "#f5d67b", bg = "rgba(8,14,28,0.72)", pad = 28, border = "#d4a017" } = opts;
    const meas = document.createElement("canvas").getContext("2d")!;
    meas.font = FONT(px);
    const tw = Math.ceil(meas.measureText(text).width);
    const tex = canvasTex(tw + pad * 2, px + pad * 1.6, (g, w, h) => {
      const gg = g as Ctx2D;
      g.fillStyle = bg;
      g.beginPath();
      gg.roundRect(0, 0, w, h, 22);
      g.fill();
      if (border) {
        g.strokeStyle = border;
        g.lineWidth = 4;
        g.beginPath();
        gg.roundRect(3, 3, w - 6, h - 6, 20);
        g.stroke();
      }
      g.font = FONT(px);
      g.fillStyle = fg;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(text, w / 2, h / 2 + px * 0.06);
    });
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })
    );
    const s = 0.011;
    sp.scale.set(tex.image.width * s, tex.image.height * s, 1);
    // Natural world size — the edge clamp shrinks labels toward it, never past it.
    sp.userData.nw = sp.scale.x;
    sp.userData.nh = sp.scale.y;
    return sp;
  }
  // Floating labels get clamped to the viewport every frame (see clampLabels).
  let labelSprites: THREE.Sprite[] = [];

  /* ---- Islamic ornament: pointed-arch frames, girih, dome ribs ---- */
  function pointedArchFrame(
    w: number,
    h: number,
    thick: number,
    archH: number
  ): THREE.ExtrudeGeometry {
    const hw = w / 2;
    const iw = hw - thick;
    const s = new THREE.Shape();
    s.moveTo(-hw, 0);
    s.lineTo(-hw, h - archH);
    s.quadraticCurveTo(-hw, h - 0.4, 0, h);
    s.quadraticCurveTo(hw, h - 0.4, hw, h - archH);
    s.lineTo(hw, 0);
    s.closePath();
    const hole = new THREE.Path();
    hole.moveTo(-iw, 0);
    hole.lineTo(-iw, h - archH);
    hole.quadraticCurveTo(-iw, h - thick - 0.3, 0, h - thick);
    hole.quadraticCurveTo(iw, h - thick - 0.3, iw, h - archH);
    hole.lineTo(iw, 0);
    hole.closePath();
    s.holes.push(hole);
    return new THREE.ExtrudeGeometry(s, { depth: 1.1, bevelEnabled: false });
  }
  function girihTexture(): THREE.CanvasTexture {
    return lookTex(512, 512, (g, w, h) => {
      g.fillStyle = P.girih;
      g.fillRect(0, 0, w, h);
      g.strokeStyle = P.gold;
      g.lineWidth = 4;
      const n = 4;
      const s = w / n;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const cx = (i + 0.5) * s;
          const cy = (j + 0.5) * s;
          const R = s * 0.44;
          const r = s * 0.19;
          g.beginPath();
          for (let k = 0; k < 16; k++) {
            const rad = k % 2 ? r : R;
            const a = (k / 16) * Math.PI * 2 - Math.PI / 2;
            if (k) g.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
            else g.moveTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
          }
          g.closePath();
          g.stroke();
          g.fillStyle = P.girihFill;
          g.fill();
        }
    });
  }
  const girihTex = girihTexture();
  const domeTex = lookTex(1024, 512, (g, w, h) => {
    g.fillStyle = P.dome;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = P.rib;
    g.lineWidth = 3;
    for (let i = 0; i <= 32; i++) {
      const x = (i / 32) * w;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(w / 2 + (x - w / 2) * 0.12, h);
      g.stroke();
    }
    g.strokeStyle = P.gold;
    g.lineWidth = 6;
    g.beginPath();
    g.arc(w / 2, h, 70, 0, 7);
    g.stroke();
    g.lineWidth = 3;
    g.beginPath();
    g.arc(w / 2, h, 46, 0, 7);
    g.stroke();
  });
  function loadLogoTexture(cb: (tex: THREE.Texture) => void): void {
    // Same-origin museum mark — never hotlinked, never inlined as base64.
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = c.height = 512;
      const g = c.getContext("2d")!;
      const s = Math.min(512 / img.width, 512 / img.height) * 0.94;
      const w = img.width * s;
      const hh = img.height * s;
      g.drawImage(img, (512 - w) / 2, (512 - hh) / 2, w, hh);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      cb(tex);
    };
    img.onerror = () => {
      /* keep the plain medallion face */
    };
    img.src = "/brand/logo-mark.svg";
  }

  /* ---------------- the Grand Hall ---------------- */
  const hall = new THREE.Group();
  scene.add(hall);
  // Floor waypoints: gold stars to click and jump to. Doorway stars sit 5 m
  // from the door, outside the 2.2 m walk-through entry.
  interface Waypoint {
    scene: "hall" | "gallery";
    x: number;
    z: number;
    yaw: number;
    wing?: Wing;
    stop?: number;
  }
  const hallWps: Waypoint[] = [];
  type Interactable =
    | { obj: THREE.Object3D; kind: "portal"; wing: Wing; group: THREE.Group }
    | { obj: THREE.Object3D; kind: "exhibit"; ex: Exhibit }
    | { obj: THREE.Object3D; kind: "back" }
    | { obj: THREE.Object3D; kind: "waypoint"; wp: Waypoint };
  const interact: Interactable[] = [];
  const starMat = new THREE.MeshBasicMaterial({
    map: lookTex(256, 256, (g, w, h) => {
      g.translate(w / 2, h / 2);
      g.fillStyle = "rgba(245,214,123,.9)";
      for (const r of [0, Math.PI / 4]) {
        g.save();
        g.rotate(r);
        g.fillRect(-72, -72, 144, 144);
        g.restore();
      }
      g.fillStyle = P.starHole;
      g.beginPath();
      g.arc(0, 0, 40, 0, Math.PI * 2);
      g.fill();
    }),
    transparent: true,
    depthWrite: false,
    opacity: 0.8,
  });
  const starGeo = new THREE.PlaneGeometry(1.6, 1.6);
  function addStar(parent: THREE.Group, wp: Waypoint): void {
    const m = new THREE.Mesh(starGeo, starMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(wp.x, 0.03, wp.z);
    parent.add(m);
    interact.push({ obj: m, kind: "waypoint", wp });
  }
  const HALL_R = 26;

  const floorTex = lookTex(1024, 1024, (g, w, h) => {
    g.fillStyle = P.floor;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = P.grid;
    g.lineWidth = 2;
    for (let i = 0; i <= 16; i++) {
      const p = (i / 16) * w;
      g.beginPath();
      g.moveTo(p, 0);
      g.lineTo(p, h);
      g.stroke();
      g.beginPath();
      g.moveTo(0, p);
      g.lineTo(w, p);
      g.stroke();
    }
    g.save();
    g.translate(w / 2, h / 2);
    g.strokeStyle = P.gold;
    g.lineWidth = 10;
    g.beginPath();
    for (let i = 0; i < 32; i++) {
      const r = i % 2 ? 150 : 330;
      const a = (i / 32) * Math.PI * 2 - Math.PI / 2;
      if (i) g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      else g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath();
    g.stroke();
    g.lineWidth = 5;
    g.beginPath();
    g.arc(0, 0, 380, 0, 7);
    g.stroke();
    g.beginPath();
    g.arc(0, 0, 120, 0, 7);
    g.stroke();
    g.restore();
  });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(HALL_R + 4, 64),
    new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.5,
      metalness: 0.15,
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  hall.add(floor);

  const wallTex = lookTex(1024, 256, (g, w, h) => {
    g.fillStyle = P.wall;
    g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 128) {
      g.fillStyle = P.niche;
      g.beginPath();
      g.moveTo(x + 16, h - 58);
      g.lineTo(x + 16, h - 140);
      g.quadraticCurveTo(x + 16, h - 196, x + 64, h - 206);
      g.quadraticCurveTo(x + 112, h - 196, x + 112, h - 140);
      g.lineTo(x + 112, h - 58);
      g.closePath();
      g.fill();
      g.strokeStyle = P.gold;
      g.lineWidth = 3;
      g.stroke();
      g.fillStyle = "rgba(212,160,23,.45)";
      g.beginPath();
      g.arc(x + 64, h - 120, 8, 0, 7);
      g.fill();
    }
    g.fillStyle = P.band;
    g.fillRect(0, h - 58, w, 58);
    g.strokeStyle = "rgba(212,160,23,.6)";
    g.lineWidth = 2;
    for (let x = 0; x < w; x += 32) {
      g.beginPath();
      g.moveTo(x, h - 29);
      g.lineTo(x + 16, h - 45);
      g.lineTo(x + 32, h - 29);
      g.lineTo(x + 16, h - 13);
      g.closePath();
      g.stroke();
    }
    g.strokeStyle = P.gold;
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(0, 8);
    g.lineTo(w, 8);
    g.stroke();
    g.beginPath();
    g.moveTo(0, h - 60);
    g.lineTo(w, h - 60);
    g.stroke();
  });
  wallTex.wrapS = THREE.RepeatWrapping;
  wallTex.repeat.set(6, 1);
  const walls = new THREE.Mesh(
    new THREE.CylinderGeometry(HALL_R + 4, HALL_R + 4, 13, 48, 1, true),
    new THREE.MeshStandardMaterial({
      map: wallTex,
      side: THREE.BackSide,
      roughness: 0.85,
    })
  );
  walls.position.y = 6.5;
  hall.add(walls);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(HALL_R + 4, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({
      map: domeTex,
      side: THREE.BackSide,
      roughness: 0.9,
    })
  );
  dome.position.y = 13;
  hall.add(dome);
  const oculus = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.35, 12, 40),
    new THREE.MeshStandardMaterial({
      color: 0xd4a017,
      emissive: 0xd4a017,
      emissiveIntensity: 1.4,
    })
  );
  oculus.rotation.x = Math.PI / 2;
  oculus.position.y = 41.5;
  hall.add(oculus);
  const shaft = new THREE.Mesh(
    new THREE.ConeGeometry(5, 34, 24, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xffe9b8,
      transparent: true,
      opacity: 0.07,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  shaft.position.y = 23;
  hall.add(shaft);

  // Central medallion with the museum mark.
  const ped = new THREE.Mesh(
    new THREE.CylinderGeometry(1.6, 2, 1.1, 24),
    new THREE.MeshStandardMaterial({ color: P.hallPed, roughness: 0.7 })
  );
  ped.position.y = 0.55;
  ped.castShadow = ped.receiveShadow = true;
  hall.add(ped);
  const medalSide = new THREE.MeshStandardMaterial({
    color: 0xd4a017,
    metalness: 0.85,
    roughness: 0.3,
  });
  const medalFace = new THREE.MeshStandardMaterial({
    color: 0xf5f2e8,
    roughness: 0.55,
  });
  const medal = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.35, 48), [
    medalSide,
    medalFace,
    medalFace,
  ]);
  medal.position.y = 3.3;
  medal.castShadow = true;
  hall.add(medal);
  loadLogoTexture((tex) => {
    medalFace.map = tex;
    medalFace.needsUpdate = true;
  });
  const hallTitle = textSprite(t.brand_name || "Museum", { px: 72 });
  hallTitle.position.y = 6.4;
  hall.add(hallTitle);

  // Golden dust.
  const pGeo = new THREE.BufferGeometry();
  const pCount = 260;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 52;
    pPos[i * 3 + 1] = Math.random() * 14 + 1;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 52;
  }
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const dust = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      color: 0xf5d67b,
      size: 0.09,
      transparent: true,
      opacity: 0.55,
    })
  );
  dust.visible = !lite;
  hall.add(dust);

  /* ---------------- the nine wing portals ---------------- */
  const portalGroup = new THREE.Group();
  hall.add(portalGroup);
  WINGS.forEach((w, i) => {
    const a = (i / WINGS.length) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(a) * (HALL_R - 1.5);
    const z = Math.sin(a) * (HALL_R - 1.5);
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.lookAt(0, 0, 0);
    const frame = new THREE.Mesh(pointedArchFrame(6.6, 8.8, 1.1, 2.4), stoneMat);
    frame.castShadow = true;
    const door = new THREE.Mesh(
      new THREE.PlaneGeometry(4.1, 6.6),
      new THREE.MeshStandardMaterial({
        map: girihTex,
        color: w.color,
        emissive: w.color,
        emissiveIntensity: 0.32,
        emissiveMap: girihTex,
      })
    );
    door.position.y = 3.4;
    const label = textSprite(wingTitle(w.id), { px: 64 });
    labelSprites.push(label);
    // Above the arch and in front of the frame so the title reads against the hall.
    label.position.set(0, 9.2, 2.4);
    g.add(frame, door, label);
    portalGroup.add(g);
    interact.push({ obj: door, kind: "portal", wing: w, group: g });
    const wr = HALL_R - 6.5;
    const wp: Waypoint = { scene: "hall", x: Math.cos(a) * wr, z: Math.sin(a) * wr, yaw: Math.atan2(-Math.cos(a), -Math.sin(a)), wing: w };
    hallWps.push(wp);
    addStar(hall, wp);
  });
  addStar(hall, { scene: "hall", x: 0, z: 6, yaw: 0 });

  // Materials whose colour comes from the palette.
  const tints: Array<[THREE.MeshStandardMaterial, (q: Palette) => number]> = [
    [stoneMat, (q) => q.stone],
    [ped.material as THREE.MeshStandardMaterial, (q) => q.hallPed],
  ];

  /* ---------------- columns + muqarnas cornice ---------------- */
  {
    const colGeo = new THREE.CylinderGeometry(0.55, 0.68, 9, 12);
    const capGeo = new THREE.BoxGeometry(1.8, 0.55, 1.8);
    const baseGeo = new THREE.BoxGeometry(1.7, 0.5, 1.7);
    for (let i = 0; i < 9; i++) {
      const a = ((i + 0.5) / 9) * Math.PI * 2 + Math.PI / 2;
      const x = Math.cos(a) * (HALL_R - 1.5);
      const z = Math.sin(a) * (HALL_R - 1.5);
      const col = new THREE.Mesh(colGeo, stoneMat);
      col.position.set(x, 4.5, z);
      col.castShadow = true;
      hall.add(col);
      const cap = new THREE.Mesh(capGeo, stoneMat);
      cap.position.set(x, 9.2, z);
      hall.add(cap);
      const bs = new THREE.Mesh(baseGeo, stoneMat);
      bs.position.set(x, 0.25, z);
      hall.add(bs);
    }
    for (let i = 0; i < 3; i++) {
      const r = HALL_R + 4 - i * 1.4;
      const ring = new THREE.Mesh(
        new THREE.CylinderGeometry(r, r - 1.4, 1.1, 48, 1, true),
        new THREE.MeshStandardMaterial({
          color: P.rings[i % 2],
          side: THREE.DoubleSide,
          roughness: 0.8,
        })
      );
      ring.position.y = 12.4 - i * 1.05;
      hall.add(ring);
      tints.push([ring.material as THREE.MeshStandardMaterial, (q) => q.rings[i % 2]]);
    }
  }

  /* ---------------- wing halls: one room shape for all nine wings ----------------
     Objects keeps its procedural exhibits; the other eight halls are built from
     the page data when entered and freed when left. */
  const gallery = new THREE.Group();
  gallery.visible = false;
  scene.add(gallery);
  const G_W = 34;
  const G_D = 20;
  const G_H = 8;
  const trimM = new THREE.MeshStandardMaterial({ color: 0xd4a017, emissive: 0x6b4d08, emissiveIntensity: 0.4 });
  const backM = new THREE.MeshStandardMaterial({ color: P.back, emissive: 0xd4a017, emissiveIntensity: 0.25 });
  tints.push([backM, (q) => q.back]);
  // The wing's colour on the cornice trim and the way back.
  function paintGallery(w: Wing): void {
    trimM.color.setHex(w.color);
    trimM.emissive.setHex(w.color).multiplyScalar(0.5);
    backM.emissive.setHex(w.color);
  }
  const objectsRoom = new THREE.Group();
  gallery.add(objectsRoom);
  {
    const gf = new THREE.Mesh(
      new THREE.PlaneGeometry(G_W, G_D),
      new THREE.MeshStandardMaterial({ color: P.gFloor, roughness: 0.6 })
    );
    tints.push([gf.material as THREE.MeshStandardMaterial, (q) => q.gFloor]);
    gf.rotation.x = -Math.PI / 2;
    gf.receiveShadow = true;
    gallery.add(gf);
    const wallM = new THREE.MeshStandardMaterial({
      color: P.gWall,
      roughness: 0.9,
    });
    tints.push([wallM, (q) => q.gWall]);
    const mkWall = (
      w: number,
      h: number,
      x: number,
      y: number,
      z: number,
      ry: number
    ): void => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallM);
      m.position.set(x, y, z);
      m.rotation.y = ry;
      gallery.add(m);
    };
    mkWall(G_W, G_H, 0, G_H / 2, -G_D / 2, 0);
    mkWall(G_W, G_H, 0, G_H / 2, G_D / 2, Math.PI);
    mkWall(G_D, G_H, -G_W / 2, G_H / 2, 0, Math.PI / 2);
    mkWall(G_D, G_H, G_W / 2, G_H / 2, 0, -Math.PI / 2);
    const ceil = new THREE.Mesh(
      new THREE.PlaneGeometry(G_W, G_D),
      new THREE.MeshStandardMaterial({ color: P.gCeil })
    );
    tints.push([ceil.material as THREE.MeshStandardMaterial, (q) => q.gCeil]);
    ceil.rotation.x = Math.PI / 2;
    ceil.position.y = G_H;
    gallery.add(ceil);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(G_W, 0.3, G_D), trimM);
    trim.position.y = G_H - 0.4;
    gallery.add(trim);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(5, 7.4), backM);
    back.position.set(0, 3.7, G_D / 2 - 0.05);
    back.rotation.y = Math.PI;
    gallery.add(back);
    const bl = textSprite(t.gallery_back || "Back", { px: 54 });
    bl.position.set(0, 8.4, G_D / 2 - 0.1);
    bl.rotation.y = Math.PI;
    gallery.add(bl);
    interact.push({ obj: back, kind: "back" });
  }

  function buildAstrolabe(): THREE.Object3D {
    const g = new THREE.Group();
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 10, 32), brass);
    g.add(r1);
    const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.035, 8, 28), brass);
    g.add(r2);
    const bar1 = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.05, 0.05), brass);
    g.add(bar1);
    const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.0, 0.05), brass);
    g.add(bar2);
    const top = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 8, 16), brass);
    top.position.y = 0.72;
    g.add(top);
    g.rotation.x = -0.35;
    return g;
  }
  function buildManuscript(): THREE.Object3D {
    const g = new THREE.Group();
    const pg = new THREE.BoxGeometry(0.62, 0.03, 0.85);
    const l = new THREE.Mesh(pg, creamM);
    l.position.x = -0.3;
    l.rotation.z = 0.18;
    const r = new THREE.Mesh(pg, creamM);
    r.position.x = 0.3;
    r.rotation.z = -0.18;
    const cover = new THREE.Mesh(
      new THREE.BoxGeometry(1.34, 0.025, 0.92),
      new THREE.MeshStandardMaterial({ color: 0x7a2f2f, roughness: 0.6 })
    );
    cover.position.y = -0.05;
    g.add(l, r, cover);
    return g;
  }
  function buildVase(): THREE.Object3D {
    const pts: Array<[number, number]> = [
      [0, 0],
      [0.34, 0.02],
      [0.42, 0.25],
      [0.3, 0.6],
      [0.2, 0.85],
      [0.24, 1.05],
      [0.34, 1.12],
    ];
    const v = new THREE.Mesh(
      new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), 28),
      new THREE.MeshStandardMaterial({
        color: 0x2e8b9a,
        roughness: 0.25,
        metalness: 0.1,
      })
    );
    v.position.y = -0.55;
    return v;
  }
  // A stylised Umayyad-Andalus dirham face: a rim, an inscription band and a
  // central field with a period-plausible legend, drawn with the same canvas
  // technique as the plaques — still a stand-in, not a scan (the viewer's note
  // says so). Both caps get a face so turning the coin shows the reverse too.
  function dirhamFace(reverse: boolean): THREE.CanvasTexture {
    return canvasTex(512, 512, (g, w, h) => {
      const cx = w / 2;
      const cy = h / 2;
      g.fillStyle = "#c3c6cc";
      g.fillRect(0, 0, w, h);
      // Brushed-silver disc.
      const grad = g.createRadialGradient(cx - 60, cy - 60, 40, cx, cy, 260);
      grad.addColorStop(0, "#d8dbe0");
      grad.addColorStop(0.7, "#b9bcc3");
      grad.addColorStop(1, "#9fa3ab");
      g.fillStyle = grad;
      g.beginPath();
      g.arc(cx, cy, 250, 0, Math.PI * 2);
      g.fill();
      // Milled edge.
      g.strokeStyle = "#8b8f98";
      g.lineWidth = 5;
      for (let a = 0; a < 90; a++) {
        const r = (a / 90) * Math.PI * 2;
        g.beginPath();
        g.moveTo(cx + Math.cos(r) * 238, cy + Math.sin(r) * 238);
        g.lineTo(cx + Math.cos(r) * 250, cy + Math.sin(r) * 250);
        g.stroke();
      }
      const ink = "#5a5f68";
      // Inscription band between two rings.
      g.strokeStyle = ink;
      g.lineWidth = 4;
      g.beginPath();
      g.arc(cx, cy, 224, 0, Math.PI * 2);
      g.stroke();
      g.beginPath();
      g.arc(cx, cy, 118, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = ink;
      g.font = FONT(44);
      g.textAlign = "center";
      g.textBaseline = "middle";
      // The band legend — mint and place, as the real coins carry — repeated
      // around the ring (kept in short runs so Arabic shaping still joins).
      const band = reverse ? "ضرب في قرطبة" : "خلافة الأندلس";
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 - Math.PI / 2;
        g.save();
        g.translate(cx + Math.cos(a) * 171, cy + Math.sin(a) * 171);
        g.rotate(a + Math.PI / 2);
        g.fillText(band, 0, 0);
        g.restore();
      }
      // Central field.
      g.font = FONT(64);
      const field = reverse ? ["قرطبة", "الأندلس"] : ["درهم", "أموي"];
      g.fillText(field[0], cx, cy - 40);
      g.fillText(field[1], cx, cy + 40);
      // Small rosette above and below the field text.
      for (const oy of [-88, 88]) {
        g.beginPath();
        for (let k = 0; k < 12; k++) {
          const r = k % 2 ? 6 : 14;
          const a = (k / 12) * Math.PI * 2;
          if (k) g.lineTo(cx + Math.cos(a) * r, cy + oy + Math.sin(a) * r);
          else g.moveTo(cx + r, cy + oy);
        }
        g.closePath();
        g.fill();
      }
    });
  }
  function buildDirham(): THREE.Object3D {
    const g = new THREE.Group();
    const side = new THREE.MeshStandardMaterial({
      color: 0x9fa3ab,
      metalness: 0.55,
      roughness: 0.5,
    });
    const mkFace = (reverse: boolean) =>
      new THREE.MeshStandardMaterial({
        map: dirhamFace(reverse),
        metalness: 0.55,
        roughness: 0.45,
      });
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 48), [
      side,
      mkFace(false),
      mkFace(true),
    ]);
    // A slight raised rim, so the edge reads as struck silver.
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.335, 0.012, 8, 48),
      side
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.028;
    const rim2 = rim.clone();
    rim2.position.y = -0.028;
    g.add(d, rim, rim2);
    g.rotation.x = Math.PI / 2;
    return g;
  }
  function buildLamp(): THREE.Object3D {
    const pts: Array<[number, number]> = [
      [0, 0],
      [0.3, 0.02],
      [0.4, 0.12],
      [0.34, 0.3],
      [0.16, 0.42],
      [0.2, 0.55],
      [0.1, 0.62],
    ];
    const l = new THREE.Mesh(
      new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), 24),
      new THREE.MeshStandardMaterial({
        color: 0x8a6a3a,
        metalness: 0.7,
        roughness: 0.45,
      })
    );
    l.position.y = -0.3;
    return l;
  }
  const exhibitBuilders: Record<string, () => THREE.Object3D> = {
    astrolabe: buildAstrolabe,
    manuscript: buildManuscript,
    vase: buildVase,
    dirham: buildDirham,
    lamp: buildLamp,
  };
  const pedMat = new THREE.MeshStandardMaterial({
    color: P.ped,
    roughness: 0.7,
  });
  tints.push([pedMat, (q) => q.ped]);
  const EX_GAP = 6;
  EXHIBITS.forEach((ex, i) => {
    const x = (i - (EXHIBITS.length - 1) / 2) * EX_GAP;
    ex.x = x;
    const p = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 1.05, 1.2, 20),
      pedMat
    );
    p.position.set(x, 0.6, -2);
    p.castShadow = p.receiveShadow = true;
    objectsRoom.add(p);
    const art = exhibitBuilders[ex.build]();
    art.position.set(x, 2.15, -2);
    art.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).castShadow = true;
    });
    objectsRoom.add(art);
    ex.spinObj = art;
    const label = textSprite(ex.label, { px: 56 });
    label.position.set(x, 3.35, -2);
    objectsRoom.add(label);
    labelSprites.push(label);
    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 2.6, 2.2),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.position.set(x, 2, -2);
    objectsRoom.add(hit);
    interact.push({ obj: hit, kind: "exhibit", ex });
    addStar(objectsRoom, { scene: "gallery", x, z: 2.6, yaw: 0, stop: i });
    const spot = new THREE.SpotLight(0xffe9b8, 60, 12, 0.5, 0.5);
    spot.visible = !lite;
    spot.position.set(x, 7.4, 1);
    spot.target.position.set(x, 1.6, -2);
    objectsRoom.add(spot, spot.target);
  });

  // A data-built hall: a stop with `art` frames a site illustration on the back
  // wall; any other stop shows its name on a plaque under a geometric panel.
  const frameM = new THREE.MeshStandardMaterial({ color: 0x8a6a2a, metalness: 0.6, roughness: 0.4 });
  const panelM = new THREE.MeshStandardMaterial({
    map: girihTex,
    emissive: 0xffffff,
    emissiveMap: girihTex,
    emissiveIntensity: P.panelGlow,
    roughness: 0.8,
  });
  const SHARED = new Set<unknown>([girihTex, starMat, starGeo, pedMat, frameM, panelM]);
  const texLoader = new THREE.TextureLoader();
  let roomRepaints: Array<() => void> = [];
  function plaqueTex(text: string, color: number): THREE.CanvasTexture {
    return lookTex(1024, 360, (g, w, h) => {
      g.fillStyle = P.plaqueBg;
      g.fillRect(0, 0, w, h);
      g.strokeStyle = "#" + color.toString(16).padStart(6, "0");
      g.lineWidth = 14;
      g.strokeRect(14, 14, w - 28, h - 28);
      let px = 120;
      g.font = FONT(px);
      while (px > 40 && g.measureText(text).width > w - 110) g.font = FONT((px -= 6));
      g.fillStyle = P.plaqueFg;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.direction = data.dir;
      g.fillText(text, w / 2, h / 2 + px * 0.08);
    }, roomRepaints);
  }
  let hallRoom: THREE.Group | null = null;
  function freeHallRoom(): void {
    if (!hallRoom) return;
    const room = hallRoom;
    hallRoom = null;
    roomRepaints = [];
    gallery.remove(room);
    labelSprites = labelSprites.filter((sp) => {
      for (let o: THREE.Object3D | null = sp; o; o = o.parent) if (o === room) return false;
      return true;
    });
    for (let i = interact.length - 1; i >= 0; i--) {
      let o: THREE.Object3D | null = interact[i].obj;
      while (o && o !== room) o = o.parent;
      if (o) interact.splice(i, 1);
    }
    room.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh && !(o as THREE.Sprite).isSprite) return;
      if (!SHARED.has(m.geometry)) m.geometry?.dispose();
      const mat = m.material as THREE.MeshStandardMaterial;
      if (!mat || SHARED.has(mat)) return;
      if (mat.map && !SHARED.has(mat.map)) mat.map.dispose();
      mat.dispose();
    });
  }
  function buildHallRoom(w: Wing, stops: Exhibit[]): void {
    const room = new THREE.Group();
    stops.forEach((ex, i) => {
      const x = (i - (stops.length - 1) / 2) * EX_GAP;
      ex.x = x;
      let hitY = 2;
      let hitZ = -2;
      if (ex.art) {
        const z = -G_D / 2 + 0.1;
        const frame = new THREE.Mesh(new THREE.BoxGeometry(4.3, 3.0, 0.14), frameM);
        frame.position.set(x, 3.6, z);
        const tex = texLoader.load(ex.art);
        tex.colorSpace = THREE.SRGBColorSpace;
        const pic = new THREE.Mesh(
          new THREE.PlaneGeometry(3.9, 2.6),
          new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 })
        );
        pic.position.set(x, 3.6, z + 0.08);
        room.add(frame, pic);
        const label = textSprite(ex.label, { px: 56 });
        label.position.set(x, 5.75, z + 0.3);
        room.add(label);
        labelSprites.push(label);
        hitY = 3.6;
        hitZ = z + 1;
      } else {
        const pnl = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), panelM);
        pnl.position.set(x, 4.6, -G_D / 2 + 0.06);
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 1.1), pedMat);
        plinth.position.set(x, 0.55, -2);
        plinth.castShadow = plinth.receiveShadow = true;
        const plaque = new THREE.Mesh(
          new THREE.PlaneGeometry(2.6, 0.92),
          new THREE.MeshStandardMaterial({ map: plaqueTex(ex.label, w.color), roughness: 0.5 })
        );
        plaque.position.set(x, 1.65, -1.75);
        plaque.rotation.x = -0.35;
        room.add(pnl, plinth, plaque);
      }
      const hit = new THREE.Mesh(
        new THREE.BoxGeometry(ex.art ? 4.4 : 2.6, ex.art ? 3.2 : 2.6, 2.2),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hit.position.set(x, hitY, hitZ);
      room.add(hit);
      interact.push({ obj: hit, kind: "exhibit", ex });
      addStar(room, { scene: "gallery", x, z: 2.6, yaw: 0, stop: i });
      const spot = new THREE.SpotLight(0xffe9b8, 60, 12, 0.5, 0.5);
      spot.visible = !lite;
      spot.position.set(x, 7.4, 1);
      spot.target.position.set(x, ex.art ? 3.4 : 1.6, ex.art ? -G_D / 2 : -2);
      room.add(spot, spot.target);
    });
    gallery.add(room);
    hallRoom = room;
  }
  // Show wing w's hall: its stops, its colour, and only its own room contents.
  function openWingRoom(w: Wing): void {
    freeHallRoom();
    curWing = w;
    EXHIBITS = stopsOf(w.id);
    objectsRoom.visible = w.id === "objects";
    if (w.id !== "objects") buildHallRoom(w, EXHIBITS);
    paintGallery(w);
  }

  /* ---------------- time journeys: imagined scenes ----------------
     Architecture and places only — no depictions of people.        */
  function starsSky(n: number, r: number): THREE.Points {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const e = (Math.random() * Math.PI) / 2.4 + 0.08;
      pos[i * 3] = Math.cos(a) * Math.cos(e) * r;
      pos[i * 3 + 1] = Math.sin(e) * r;
      pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r;
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return new THREE.Points(
      g,
      new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.8,
        transparent: true,
        opacity: 0.9,
        fog: false,
      })
    );
  }
  function skyDome(top: string, bottom: string): THREE.Mesh {
    const tex = canvasTex(16, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, top);
      gr.addColorStop(1, bottom);
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    });
    return new THREE.Mesh(
      new THREE.SphereGeometry(130, 24, 16),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false })
    );
  }
  function groundDisc(r: number, color: number): THREE.Mesh {
    const m = new THREE.Mesh(
      new THREE.CircleGeometry(r, 44),
      new THREE.MeshStandardMaterial({ color, roughness: 0.95 })
    );
    m.rotation.x = -Math.PI / 2;
    m.receiveShadow = true;
    return m;
  }
  function minaret(h: number, r: number, color?: number): THREE.Group {
    const g = new THREE.Group();
    const m = new THREE.MeshStandardMaterial({
      color: color || 0xcfc0a0,
      roughness: 0.8,
    });
    const shaftM = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 0.68, r, h, 10),
      m
    );
    shaftM.position.y = h / 2;
    g.add(shaftM);
    const balc = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 1.6, r * 1.6, 0.5, 10),
      m
    );
    balc.position.y = h * 0.7;
    g.add(balc);
    const top = new THREE.Mesh(
      new THREE.ConeGeometry(r * 1.15, 2.6, 10),
      new THREE.MeshStandardMaterial({ color: 0x2e6f8e, roughness: 0.6 })
    );
    top.position.y = h + 1.5;
    g.add(top);
    g.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).castShadow = true;
    });
    return g;
  }
  function domeOn(r: number, color?: number): THREE.Mesh {
    const d = new THREE.Mesh(
      new THREE.SphereGeometry(r, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({
        color: color || 0x8fa3b8,
        roughness: 0.5,
      })
    );
    d.castShadow = true;
    return d;
  }
  function palmTree(h: number): THREE.Group {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.19, h, 8),
      new THREE.MeshStandardMaterial({ color: 0x7a5a36, roughness: 0.9 })
    );
    trunk.position.y = h / 2;
    trunk.castShadow = true;
    g.add(trunk);
    const fm = new THREE.MeshStandardMaterial({
      color: 0x3f7a3a,
      roughness: 0.8,
      side: THREE.DoubleSide,
    });
    for (let i = 0; i < 7; i++) {
      const f = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 2.4), fm);
      const a = (i / 7) * Math.PI * 2;
      f.position.set(Math.cos(a) * 0.95, h + 0.35, Math.sin(a) * 0.95);
      f.rotation.set(0.75, a, 0);
      g.add(f);
    }
    return g;
  }

  interface JourneyScene {
    group: THREE.Group;
    fog?: [number, number, number];
    sun?: number;
    hemi?: number;
  }
  const JOURNEY_BUILDERS: Record<string, () => JourneyScene> = {
    hira() {
      const g = new THREE.Group();
      g.add(skyDome("#040718", "#0e1c44"));
      g.add(starsSky(600, 110));
      g.add(groundDisc(80, 0x241c12));
      const moon = new THREE.Mesh(
        new THREE.CircleGeometry(3.2, 28),
        new THREE.MeshBasicMaterial({ color: 0xf5f0d8, fog: false })
      );
      moon.position.set(-34, 46, -80);
      moon.lookAt(0, 2, 14);
      g.add(moon);
      const mGeo = new THREE.ConeGeometry(21, 30, 9, 3);
      const pa = mGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pa.count; i++) {
        pa.setX(i, pa.getX(i) * (1 + (Math.random() - 0.5) * 0.3));
        pa.setZ(i, pa.getZ(i) * (1 + (Math.random() - 0.5) * 0.3));
      }
      mGeo.computeVertexNormals();
      const mountain = new THREE.Mesh(
        mGeo,
        new THREE.MeshStandardMaterial({
          color: 0x4a3d2e,
          roughness: 1,
          flatShading: true,
        })
      );
      mountain.position.set(0, 8, -30);
      mountain.castShadow = true;
      g.add(mountain);
      const glow = new THREE.Mesh(
        new THREE.PlaneGeometry(5, 6.4),
        new THREE.MeshBasicMaterial({
          color: 0xd4a017,
          transparent: true,
          opacity: 0.16,
          fog: false,
        })
      );
      glow.position.set(0, 10.5, -21.2);
      g.add(glow);
      const cave = new THREE.Mesh(
        new THREE.PlaneGeometry(4.2, 5.6),
        new THREE.MeshBasicMaterial({ color: 0x000000 })
      );
      cave.position.set(0, 10.5, -21.0);
      g.add(cave);
      return { group: g, fog: [0x0a1024, 25, 110], sun: 0.12, hemi: 0.18 };
    },
    madinah() {
      const g = new THREE.Group();
      g.add(skyDome("#6fa8dc", "#efe0b8"));
      g.add(groundDisc(70, 0xb99a68));
      const trunkM = new THREE.MeshStandardMaterial({
        color: 0x6e5233,
        roughness: 0.9,
      });
      for (let ix = -1; ix <= 1; ix++)
        for (let iz = 0; iz < 2; iz++) {
          const tr = new THREE.Mesh(
            new THREE.CylinderGeometry(0.2, 0.24, 4.6, 8),
            trunkM
          );
          tr.position.set(ix * 4.5, 2.3, -8 - iz * 5);
          tr.castShadow = true;
          g.add(tr);
        }
      const roofM = new THREE.MeshStandardMaterial({
        color: 0x4a7a3f,
        roughness: 0.9,
        side: THREE.DoubleSide,
      });
      for (let i = 0; i < 5; i++) {
        const r = new THREE.Mesh(new THREE.PlaneGeometry(15, 2.6), roofM);
        r.rotation.x = -Math.PI / 2 + 0.06;
        r.position.set(0, 4.75, -11 + i * 2.4);
        g.add(r);
      }
      const wallM = new THREE.MeshStandardMaterial({
        color: 0xa8895c,
        roughness: 0.95,
      });
      const wl = new THREE.Mesh(new THREE.BoxGeometry(16, 1.6, 0.6), wallM);
      wl.position.set(0, 0.8, -2);
      wl.castShadow = true;
      g.add(wl);
      for (let i = -2; i <= 2; i++) {
        const p = palmTree(5);
        p.position.set(i * 7, 0, 8);
        g.add(p);
      }
      return { group: g, fog: [0xd8c9a0, 35, 120], sun: 1.25, hemi: 0.6 };
    },
    baghdad() {
      const g = new THREE.Group();
      g.add(skyDome("#5f9fd6", "#f2e3bb"));
      g.add(groundDisc(80, 0xcbb37f));
      const wallM = new THREE.MeshStandardMaterial({
        color: 0xc7a86b,
        roughness: 0.9,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(
        new THREE.CylinderGeometry(30, 30, 7, 40, 1, true),
        wallM
      );
      ring.position.set(0, 3.5, -14);
      g.add(ring);
      const gate = new THREE.Mesh(
        new THREE.PlaneGeometry(6, 6.4),
        new THREE.MeshStandardMaterial({ color: 0x2a2118 })
      );
      gate.position.set(0, 3.2, 16.2);
      gate.rotation.y = Math.PI;
      g.add(gate);
      const palace = new THREE.Mesh(
        new THREE.CylinderGeometry(6, 7, 9, 16),
        new THREE.MeshStandardMaterial({ color: 0xd8c092, roughness: 0.8 })
      );
      palace.position.set(0, 4.5, -14);
      palace.castShadow = true;
      g.add(palace);
      const domeB = domeOn(6.5, 0x3f8f6a);
      domeB.position.set(0, 9, -14);
      g.add(domeB);
      const fin = new THREE.Mesh(
        new THREE.SphereGeometry(0.5, 10, 8),
        goldM
      );
      fin.position.set(0, 16.4, -14);
      g.add(fin);
      const river = new THREE.Mesh(
        new THREE.PlaneGeometry(10, 90),
        new THREE.MeshStandardMaterial({
          color: 0x3f7fc0,
          roughness: 0.25,
          metalness: 0.35,
        })
      );
      river.rotation.x = -Math.PI / 2;
      river.position.set(26, 0.03, -10);
      g.add(river);
      const gm = new THREE.MeshStandardMaterial({
        color: 0x4a8a44,
        roughness: 0.9,
      });
      for (let i = 0; i < 8; i++) {
        const tr = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3.4, 8), gm);
        tr.position.set(-24 + (i % 4) * 5, 1.7, 2 + Math.floor(i / 4) * 6);
        tr.castShadow = true;
        g.add(tr);
      }
      return { group: g, fog: [0xe3d3a8, 40, 130], sun: 1.3, hemi: 0.6 };
    },
    cordoba() {
      const g = new THREE.Group();
      g.add(groundDisc(60, 0x8a7a5c));
      const stripeTex = canvasTex(256, 64, (gg, w, hh) => {
        for (let x = 0; x < w; x += 32) {
          gg.fillStyle = x / 32 % 2 ? "#f3e9d2" : "#a03a2e";
          gg.fillRect(x, 0, 32, hh);
        }
      });
      const colM = new THREE.MeshStandardMaterial({
        color: 0xd9cbb0,
        roughness: 0.7,
      });
      const archM = new THREE.MeshStandardMaterial({
        map: stripeTex,
        roughness: 0.8,
      });
      for (let ix = 0; ix < 5; ix++)
        for (let iz = 0; iz < 4; iz++) {
          const c = new THREE.Mesh(
            new THREE.CylinderGeometry(0.55, 0.62, 7, 12),
            colM
          );
          c.position.set(-12 + ix * 6, 3.5, -24 + iz * 7);
          c.castShadow = true;
          g.add(c);
        }
      for (let iz = 0; iz < 4; iz++) {
        const beam = new THREE.Mesh(new THREE.BoxGeometry(27, 1.7, 1.2), archM);
        beam.position.set(0, 7.6, -24 + iz * 7);
        g.add(beam);
      }
      const ceil = new THREE.Mesh(
        new THREE.PlaneGeometry(44, 44),
        new THREE.MeshStandardMaterial({ color: 0x3a2c1c })
      );
      ceil.rotation.x = Math.PI / 2;
      ceil.position.y = 9.5;
      g.add(ceil);
      return { group: g, fog: [0x4a3a26, 12, 60], sun: 0.35, hemi: 0.3 };
    },
    cairo() {
      const g = new THREE.Group();
      g.add(skyDome("#2c3a6e", "#ef9a55"));
      g.add(groundDisc(80, 0xc9a06a));
      const sunDisc = new THREE.Mesh(
        new THREE.CircleGeometry(5, 28),
        new THREE.MeshBasicMaterial({ color: 0xffb347, fog: false })
      );
      sunDisc.position.set(-28, 13, -95);
      sunDisc.lookAt(0, 2, 14);
      g.add(sunDisc);
      const d1 = domeOn(4, 0x8a7a5c);
      d1.position.set(-10, 3, -32);
      g.add(d1);
      const d2 = domeOn(5.5, 0x9a8a68);
      d2.position.set(6, 3.5, -36);
      g.add(d2);
      const m1 = minaret(16, 0.9);
      m1.position.set(-18, 0, -30);
      g.add(m1);
      const m2 = minaret(19, 1);
      m2.position.set(14, 0, -33);
      g.add(m2);
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(30, 3, 8),
        new THREE.MeshStandardMaterial({ color: 0xb08a5a, roughness: 0.9 })
      );
      base.position.set(-2, 1.5, -34);
      g.add(base);
      return { group: g, fog: [0xd88a4e, 40, 130], sun: 0.8, hemi: 0.45 };
    },
    istanbul() {
      const g = new THREE.Group();
      g.add(skyDome("#1c2c5c", "#7fa3c7"));
      g.add(groundDisc(80, 0x9aa08a));
      const water = new THREE.Mesh(
        new THREE.PlaneGeometry(200, 16),
        new THREE.MeshStandardMaterial({
          color: 0x2e5f8e,
          roughness: 0.2,
          metalness: 0.4,
        })
      );
      water.rotation.x = -Math.PI / 2;
      water.position.set(0, 0.04, -4);
      g.add(water);
      const plat = new THREE.Mesh(
        new THREE.BoxGeometry(34, 2, 24),
        new THREE.MeshStandardMaterial({ color: 0xbfae8e, roughness: 0.85 })
      );
      plat.position.set(0, 1, -28);
      plat.receiveShadow = true;
      g.add(plat);
      const drum = new THREE.Mesh(
        new THREE.CylinderGeometry(8.5, 8.5, 4, 20),
        new THREE.MeshStandardMaterial({ color: 0xcfc0a0, roughness: 0.8 })
      );
      drum.position.set(0, 8, -28);
      drum.castShadow = true;
      g.add(drum);
      const big = domeOn(8.5, 0x8fa3b8);
      big.position.set(0, 10, -28);
      g.add(big);
      [-1, 1].forEach((s) => {
        const half = new THREE.Mesh(
          new THREE.SphereGeometry(4.2, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2),
          new THREE.MeshStandardMaterial({ color: 0x9db0c2, roughness: 0.6 })
        );
        half.position.set(s * 11.5, 6, -28);
        half.castShadow = true;
        g.add(half);
      });
      [
        [-15, -38],
        [15, -38],
        [-15, -18],
        [15, -18],
      ].forEach(([x, z]) => {
        const m = minaret(20, 0.8, 0xd8cba8);
        m.position.set(x, 2, z);
        g.add(m);
      });
      return { group: g, fog: [0x5a7396, 45, 140], sun: 0.7, hemi: 0.5 };
    },
    kaaba() {
      const g = new THREE.Group();
      g.add(skyDome("#5f9fd6", "#f5ecd4"));
      g.add(groundDisc(70, 0xe8e2d2));
      const kb = new THREE.Mesh(
        new THREE.BoxGeometry(7, 8, 7),
        new THREE.MeshStandardMaterial({ color: 0x0d0d0f, roughness: 0.55 })
      );
      kb.position.set(0, 4, -8);
      kb.castShadow = true;
      g.add(kb);
      const band = new THREE.Mesh(
        new THREE.BoxGeometry(7.15, 1.1, 7.15),
        new THREE.MeshStandardMaterial({
          color: 0xd4a017,
          emissive: 0xd4a017,
          emissiveIntensity: 0.5,
          roughness: 0.4,
        })
      );
      band.position.set(0, 5.8, -8);
      g.add(band);
      const door = new THREE.Mesh(
        new THREE.PlaneGeometry(1.6, 2.8),
        new THREE.MeshStandardMaterial({
          color: 0xd4a017,
          metalness: 0.8,
          roughness: 0.35,
        })
      );
      door.position.set(1.8, 2.4, -4.44);
      g.add(door);
      return { group: g, fog: [0xe8e0c8, 40, 130], sun: 1.25, hemi: 0.6 };
    },
  };

  /* ---------------- scene switching, panels, toast ---------------- */
  const fade = $("#fade");
  const locEl = $("#loc");
  const wingLabel = $("#wingLabel");
  const panel = $("#panel");
  const journeyPanel = $("#journeyPanel");
  const journeyCard = $("#journeyCard");

  // On narrow screens the top buttons wrap and the location line moves down with
  // them (Tour3D.astro). The toast and the journey card are placed from the line:
  // its lower edge goes into --under-loc whenever the bar or the line changes
  // size (the bar is as wide as the screen, so every change of width counts).
  const underLoc = new ResizeObserver(() => {
    root.style.setProperty("--under-loc", `${Math.round(locEl.getBoundingClientRect().bottom)}px`);
  });
  underLoc.observe($("#topbar"));
  underLoc.observe(locEl);
  cleanups.push(() => underLoc.disconnect());

  let journeyGroup: THREE.Group | null = null;
  // Museum lighting for the current look; journeys bring their own.
  function applyLight(): void {
    (scene.background as THREE.Color).setHex(P.bg);
    fog.color.setHex(P.bg);
    fog.near = P.fog[0];
    fog.far = P.fog[1];
    sun.intensity = P.sun;
    hemi.color.setHex(P.hemiSky);
    hemi.groundColor.setHex(P.hemiGround);
    // Lighter graphics swap the stop spotlights for brighter even light.
    hemi.intensity = P.hemi + (lite ? 0.4 : 0);
  }
  function setLook(next: Look): void {
    look = next;
    P = LOOKS[look];
    root.setAttribute("data-look", look);
    lookBtn.setAttribute("aria-pressed", String(look === "day"));
    for (const [m, pick] of tints) m.color.setHex(pick(P));
    panelM.emissiveIntensity = P.panelGlow;
    repaints.forEach((f) => f());
    roomRepaints.forEach((f) => f());
    if (!journeyGroup) applyLight();
  }
  function setLite(on: boolean): void {
    lite = on;
    for (const el of liteBoxes) el.checked = on;
    renderer.shadowMap.enabled = !on;
    renderer.setPixelRatio(on ? 1 : Math.min(devicePixelRatio, 2));
    renderer.setSize(innerWidth, innerHeight);
    dust.visible = !on;
    scene.traverse((o) => {
      if ((o as THREE.SpotLight).isSpotLight) o.visible = !on;
      const m = (o as THREE.Mesh).material;
      if (m) (Array.isArray(m) ? m : [m]).forEach((x) => (x.needsUpdate = true));
    });
    if (!journeyGroup) applyLight();
  }
  const lookBtn = $<HTMLButtonElement>("#lookBtn");
  lookBtn.setAttribute("aria-pressed", String(look === "day"));
  listen(lookBtn, "click", (() => setLook(look === "day" ? "evening" : "day")) as EventListener);
  const liteBoxes = [$<HTMLInputElement>("#liteEnter"), $<HTMLInputElement>("#liteHelp")];
  for (const el of liteBoxes) {
    el.checked = lite;
    listen(el, "change", (() => setLite(el.checked)) as EventListener);
  }
  // Closed label/narration cards must leave both the focus and accessibility trees.
  function setTourCardVisible(card: HTMLElement, visible: boolean): void {
    card.inert = !visible;
    card.classList.toggle("show", visible);
  }
  function clearJourney(): void {
    const restoreFocus = journeyCard.contains(document.activeElement);
    if (journeyGroup) {
      scene.remove(journeyGroup);
      journeyGroup = null;
    }
    applyLight();
    setTourCardVisible(journeyCard, false);
    if (restoreFocus) renderer.domElement.focus({ preventScroll: true });
  }

  type SceneName = "hall" | "gallery" | "journey";
  // Stop links: #<wing>, #<wing>/<stop>, #journey/<id>, #hall/<wing>; the hall clears the hash.
  function setHash(h: string): void {
    try {
      history.replaceState(history.state, "", h ? `#${h}` : location.pathname + location.search);
    } catch {
      /* sandboxed or file: URL — links just don't update */
    }
  }
  function setScene(name: SceneName, ref?: Wing | JourneyView, stop?: number): void {
    closeCloser(false);
    fade.style.opacity = "1";
    window.setTimeout(
      () => {
        clearJourney();
        if (name === "gallery" && ref && "color" in ref) openWingRoom(ref);
        else freeHallRoom();
        hall.visible = name === "hall";
        gallery.visible = name === "gallery";
        player.scene = name;
        player.target = null;
        closePanel(false);
        closeMap(false);
        setTourCardVisible(journeyCard, false);
        nearEx = null;
        nearDoor = null;
        stopIdx = -1;
        setHint(null);
        if (name === "hall") {
          setHash("");
          player.pos.set(0, 1.7, 16);
          player.yaw = 0;
          player.pitch = 0;
          locEl.textContent = t.loc_hall || "";
          wingLabel.textContent = t.hall_sub || "";
        } else if (name === "gallery" && ref && "color" in ref) {
          const wt = wingTitle(ref.id);
          player.pos.set(0, 1.7, 6);
          player.yaw = 0;
          player.pitch = 0;
          locEl.textContent = (t.gallery_hall || "{wing}").replace("{wing}", wt);
          wingLabel.textContent = (t.gallery_sub || "{wing}")
            .replace("{wing}", wt)
            .replace("{tour}", t.hall_sub || "");
          setHash(ref.id);
          if (stop !== undefined && EXHIBITS[stop]) placeAtStop(stop);
        } else if (name === "journey" && ref && "lines" in ref) {
          const builder = JOURNEY_BUILDERS[ref.build];
          if (!builder) return;
          const built = builder();
          journeyGroup = built.group;
          scene.add(journeyGroup);
          if (built.fog) {
            fog.color.setHex(built.fog[0]);
            fog.near = built.fog[1];
            fog.far = built.fog[2];
          }
          if (built.sun !== undefined) sun.intensity = built.sun;
          if (built.hemi !== undefined) hemi.intensity = built.hemi;
          setHash(`journey/${ref.id}`);
          player.pos.set(0, 1.7, 16);
          player.yaw = 0;
          player.pitch = 0;
          locEl.textContent = ref.title;
          wingLabel.textContent = t.journey_tag
            ? `${ref.sub} · ${t.journey_tag}`
            : ref.sub;
          $("#jTitle").textContent = ref.title;
          $("#jSub").textContent = ref.sub;
          const jLines = $("#jLines");
          jLines.textContent = "";
          // Narration comes from the page data — never hardcoded.
          for (const line of ref.lines) {
            const p = document.createElement("p");
            p.textContent = "✦ " + line;
            jLines.appendChild(p);
          }
          setTourCardVisible(journeyCard, true);
        }
        refreshStrip();
        fade.style.opacity = "0";
      },
      REDUCED() ? 60 : 700
    );
  }

  let toastTimer = 0;
  function toast(html: { text: string; linkText: string; href: string }): void {
    const el = $("#toast");
    el.textContent = "";
    const span = document.createElement("span");
    span.textContent = html.text;
    const br = document.createElement("br");
    const a = document.createElement("a");
    a.href = html.href;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = html.linkText;
    el.append(span, br, a);
    el.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => el.classList.remove("show"), 5000);
  }

  // Offer lighter graphics once, with a button, when the first seconds run slowly.
  function offerLite(): void {
    const el = $("#toast");
    el.textContent = "";
    const span = document.createElement("span");
    span.textContent = t.lite_offer || "";
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = t.lite_offer_btn || "";
    b.addEventListener("click", () => {
      setLite(true);
      el.classList.remove("show");
      renderer.domElement.focus({ preventScroll: true });
    });
    el.append(span, document.createElement("br"), b);
    el.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => el.classList.remove("show"), 12000);
  }

  function enterPortal(wing: Wing): void {
    if (stopsOf(wing.id).length) {
      setScene("gallery", wing);
      return;
    }
    toast({
      text: (t.portal_toast || "{wing}").replace("{wing}", wingTitle(wing.id)),
      linkText: t.portal_explore || "",
      href: wingHref(wing.id),
    });
  }

  // Label card: one stop at a time, "n of N" with previous/next. Focus moves into
  // the card when it opens and returns to where it was when it closes.
  // Western digits, as the record dates use.
  const numFmt = { format: (n: number): string => String(n) };
  let stopIdx = -1;
  let panelReturn: HTMLElement | null = null;
  function showPanel(ex: Exhibit): void {
    stopIdx = EXHIBITS.indexOf(ex);
    $("#panelCount").textContent = (t.stop_of || "{n} / {total}")
      .replace("{n}", numFmt.format(stopIdx + 1))
      .replace("{total}", numFmt.format(EXHIBITS.length));
    $("#panelTitle").textContent = ex.label;
    $("#panelMeta").textContent = [ex.date, ex.material, ex.museum].filter(Boolean).join(" · ");
    $("#panelNote").textContent = ex.note || "";
    // Illustrated stops: the AI-illustration note plus the illustration's alt text.
    $("#panelArt").textContent = ex.art ? [t.art_note, ex.artAlt].filter(Boolean).join(": ") : "";
    $("#panelDesc").textContent = ex.desc;
    ($<HTMLAnchorElement>("#panelLink")).href = ex.href;
    $("#panelCloser").hidden = !canCloser(ex);
    if (!panel.classList.contains("show")) {
      const active = document.activeElement as HTMLElement | null;
      panelReturn = active && active !== document.body && !panel.contains(active) ? active : null;
    }
    setTourCardVisible(panel, true);
    setHash(`${curWing.id}/${ex.id}`);
    refreshStrip();
    if (!panel.contains(document.activeElement)) $("#panelTitle").focus({ preventScroll: true });
  }
  function closePanel(restore = true): void {
    if (!panel.classList.contains("show")) return;
    const hadFocus = panel.contains(document.activeElement);
    setTourCardVisible(panel, false);
    if (player.scene === "gallery") setHash(curWing.id);
    if (restore && hadFocus) {
      (panelReturn && root.contains(panelReturn) ? panelReturn : renderer.domElement).focus({ preventScroll: true });
    }
    panelReturn = null;
  }
  // Stand in front of exhibit i and open its label.
  function placeAtStop(i: number): void {
    const n = EXHIBITS.length;
    const ex = EXHIBITS[((i % n) + n) % n];
    player.pos.set(ex.x, 1.7, 2.6);
    player.yaw = 0;
    player.pitch = 0;
    player.target = null;
    showPanel(ex);
  }
  function stepStop(delta: number): void {
    if (player.scene !== "gallery" || !EXHIBITS.length) return;
    placeAtStop(stopIdx < 0 ? (delta > 0 ? 0 : EXHIBITS.length - 1) : stopIdx + delta);
  }
  // Jump to a floor waypoint: a short fade, instant with reduced motion.
  function jumpTo(wp: Waypoint): void {
    if (wp.stop !== undefined) return placeAtStop(wp.stop);
    const go = (): void => {
      player.pos.set(wp.x, 1.7, wp.z);
      player.yaw = wp.yaw;
      player.pitch = 0;
      player.target = null;
      // Keys belong to the tour, not the strip button that launched the jump.
      renderer.domElement.focus({ preventScroll: true });
    };
    if (REDUCED()) return go();
    fade.style.opacity = "1";
    window.setTimeout(() => {
      go();
      fade.style.opacity = "0";
    }, 300);
  }

  // Walking up to an exhibit offers its label (keyboard: Enter).
  const hintEl = $("#hint");
  const baseHint = (): string =>
    (document.body.classList.contains("touch") ? t.hint_touch : t.hint_desktop) || "";
  let nearEx: Exhibit | null = null;
  let nearDoor: Wing | null = null;
  function setHint(ex: Exhibit | null): void {
    const touchUi = document.body.classList.contains("touch");
    hintEl.textContent = ex
      ? `${ex.label} · ${(touchUi ? t.near_prompt_touch : t.near_prompt) || ""}`
      : nearDoor
        ? `${wingTitle(nearDoor.id)} · ${(touchUi ? t.near_door_touch : t.near_door) || ""}`
        : baseHint();
  }

  const helpPanel = $("#helpPanel");
  let helpReturn: HTMLElement | null = null;
  function openHelp(): void {
    closeMap(false);
    helpReturn = document.activeElement as HTMLElement | null;
    helpPanel.classList.add("show");
    requestAnimationFrame(() => $("#helpTitle").focus({ preventScroll: true }));
  }
  function closeHelp(): void {
    if (!helpPanel.classList.contains("show")) return;
    helpPanel.classList.remove("show");
    (helpReturn && root.contains(helpReturn) ? helpReturn : $("#helpBtn")).focus({ preventScroll: true });
    helpReturn = null;
  }

  /* ---------------- close-up viewer ---------------- */
  // "Look closer": an exhibit's model alone in a small studio scene, or a stop's
  // illustration full screen. Both are freed on close.
  const closer = $("#closer");
  const closerStage = $("#closerStage");
  const closerImg = $<HTMLImageElement>("#closerImg");
  const closeCam = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.05, 50);
  let closeScene: THREE.Scene | null = null;
  let closeObj: THREE.Object3D | null = null;
  let closerEx: Exhibit | null = null;
  let closerReturn: HTMLElement | null = null;
  const cv = { yaw: 0, pitch: 0.15, zoom: 1, r: 1, panX: 0, panY: 0 };
  const resetView = (): void => void Object.assign(cv, { yaw: 0, pitch: 0.15, zoom: 1, panX: 0, panY: 0 });
  function canCloser(ex: Exhibit | null | undefined): ex is Exhibit {
    return !!ex && (!!exhibitBuilders[ex.build] || !!ex.art);
  }
  const keepMats = new Set<THREE.Material>([brass, goldM, creamM, stoneMat]);
  function disposeCloseScene(): void {
    closeScene?.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.geometry.dispose();
      (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => {
        if (!keepMats.has(x)) {
          (x as THREE.MeshStandardMaterial).map?.dispose();
          x.dispose();
        }
      });
    });
    closeCam.clear();
    closeCam.removeFromParent();
    closeScene = null;
    closeObj = null;
  }
  function closerView(): void {
    const z = numFmt.format(Math.round(cv.zoom * 10) / 10);
    let text: string;
    if (closeObj) {
      const q = ((Math.round(cv.yaw / (Math.PI / 2)) % 4) + 4) % 4;
      const side = cv.pitch > 0.6 ? t.closer_above : [t.closer_front, t.closer_side_r, t.closer_rear, t.closer_side_l][q];
      text = (t.closer_view || "").replace("{side}", side || "").replace("{z}", z);
    } else {
      text = (t.closer_zoom || "").replace("{z}", z);
      closerImg.style.transform = `translate(${cv.panX}px, ${cv.panY}px) scale(${cv.zoom})`;
    }
    $("#closerView").textContent = text;
  }
  function openCloser(ex: Exhibit): void {
    if (!canCloser(ex)) return;
    closeMap(false);
    helpPanel.classList.remove("show");
    closerEx = ex;
    if (!closer.contains(document.activeElement)) closerReturn = document.activeElement as HTMLElement | null;
    resetView();
    disposeCloseScene();
    const model = exhibitBuilders[ex.build] as (() => THREE.Object3D) | undefined;
    if (model) {
      closeScene = new THREE.Scene();
      closeScene.background = new THREE.Color(P.bg);
      closeScene.add(new THREE.HemisphereLight(0xfff6e0, 0x3a2c18, 1.1));
      const key = new THREE.DirectionalLight(0xffffff, 1.6);
      key.position.set(2, 3, 4);
      closeScene.add(key);
      // a soft light from the viewer, so every side turned to the front is lit
      const fill = new THREE.PointLight(0xffffff, 1.1, 0, 0);
      closeCam.add(fill);
      closeScene.add(closeCam);
      closeObj = model();
      const box = new THREE.Box3().setFromObject(closeObj);
      closeObj.position.sub(box.getCenter(new THREE.Vector3()));
      cv.r = box.getSize(new THREE.Vector3()).length() / 2;
      closeScene.add(closeObj);
      closerImg.hidden = true;
      closerImg.removeAttribute("src");
    } else {
      closerImg.src = ex.art || "";
      closerImg.alt = ex.artAlt || "";
      closerImg.hidden = false;
    }
    closer.classList.toggle("img", !model);
    for (const id of ["closerLeft", "closerRight", "closerUp", "closerDown"]) $(`#${id}`).hidden = !model;
    $("#closerTitle").textContent = ex.label;
    $("#closerNote").textContent = model ? t.closer_note || "" : [t.art_note, ex.artAlt].filter(Boolean).join(": ");
    const photos = $<HTMLAnchorElement>("#closerPhotos");
    photos.hidden = !ex.photos;
    if (ex.photos) photos.href = ex.photos;
    closerView();
    closer.classList.add("show");
    root.classList.add("closing");
    setHash(`${curWing.id}/${ex.id}/closer`);
    requestAnimationFrame(() => $("#closerTitle").focus({ preventScroll: true }));
  }
  function closeCloser(restore = true): void {
    if (!closer.classList.contains("show")) return;
    closer.classList.remove("show");
    root.classList.remove("closing");
    disposeCloseScene();
    closerImg.removeAttribute("src");
    if (closerEx && player.scene === "gallery")
      setHash(panel.classList.contains("show") ? `${curWing.id}/${closerEx.id}` : curWing.id);
    closerEx = null;
    if (restore)
      (closerReturn && root.contains(closerReturn) && closerReturn.offsetParent ? closerReturn : renderer.domElement).focus({
        preventScroll: true,
      });
    closerReturn = null;
  }
  const turn = (dy: number, dp: number): void => {
    cv.yaw += dy;
    cv.pitch = Math.max(-0.6, Math.min(1.2, cv.pitch + dp));
    closerView();
  };
  const zoomBy = (f: number): void => {
    cv.zoom = Math.max(1, Math.min(closeObj ? 3 : 4, cv.zoom * f));
    if (cv.zoom === 1) cv.panX = cv.panY = 0;
    closerView();
  };
  const pan = (dx: number, dy: number): void => {
    if (cv.zoom === 1) return;
    cv.panX += dx;
    cv.panY += dy;
    closerView();
  };
  const STEP = Math.PI / 8;
  const closerCtl: Array<[string, () => void]> = [
    ["closerLeft", () => turn(-STEP, 0)],
    ["closerRight", () => turn(STEP, 0)],
    ["closerUp", () => turn(0, 0.2)],
    ["closerDown", () => turn(0, -0.2)],
    ["closerIn", () => zoomBy(1.25)],
    ["closerOut", () => zoomBy(0.8)],
    ["closerReset", () => (resetView(), closerView())],
    ["closerBack", () => closeCloser()],
    ["panelCloser", () => EXHIBITS[stopIdx] && openCloser(EXHIBITS[stopIdx])],
  ];
  for (const [id, fn] of closerCtl) listen($(`#${id}`), "click", (() => fn()) as EventListener);
  // the viewer covers the tour, so Tab cycles inside it instead of reaching hidden controls
  listen(closer, "keydown", ((e: KeyboardEvent) => {
    if (e.key !== "Tab") return;
    const f = [...closer.querySelectorAll<HTMLElement>("button, a[href]")].filter((el) => !el.hidden && el.offsetParent);
    if (!f.length) return;
    const i = f.indexOf(document.activeElement as HTMLElement);
    if (e.shiftKey ? i <= 0 : i === f.length - 1) {
      e.preventDefault();
      f[e.shiftKey ? f.length - 1 : 0].focus();
    }
  }) as EventListener);
  // Drag turns the model or moves the picture; two fingers or the wheel zoom.
  const pts = new Map<number, { x: number; y: number }>();
  let pinch = 0;
  listen(closerStage, "pointerdown", ((e: PointerEvent) => {
    closerStage.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
  }) as EventListener);
  listen(closerStage, "pointermove", ((e: PointerEvent) => {
    const p = pts.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch) zoomBy(d / pinch);
      pinch = d;
      return;
    }
    if (closeObj) turn(dx * 0.008, dy * 0.006);
    else pan(dx, dy);
  }) as EventListener);
  const lift = ((e: PointerEvent) => {
    pts.delete(e.pointerId);
    pinch = 0;
  }) as EventListener;
  listen(closerStage, "pointerup", lift);
  listen(closerStage, "pointercancel", lift);
  listen(closerStage, "wheel", ((e: WheelEvent) => {
    e.preventDefault();
    zoomBy(e.deltaY < 0 ? 1.1 : 0.9);
  }) as EventListener, { passive: false });

  /* ---------------- overview map ---------------- */
  // A 2D plan with the entrance at the bottom (+x right, +z down). The drawing
  // is decorative; every place on it is a real button, and a text line says
  // where you are.
  const mapPanel = $("#mapPanel");
  const mapPlan = $("#mapPlan");
  const mapBtn = $<HTMLButtonElement>("#mapBtn");
  let mapReturn: HTMLElement | null = null;
  const hex = (c: number): string => "#" + c.toString(16).padStart(6, "0");
  const doorName = (w: Wing): string => (t.map_door || "{wing}").replace("{wing}", wingTitle(w.id));
  const stopName = (i: number): string =>
    (t.map_stop || "{label}")
      .replace("{label}", EXHIBITS[i].label)
      .replace("{n}", numFmt.format(i + 1))
      .replace("{total}", numFmt.format(EXHIBITS.length));
  const curStop = (): Exhibit | null => nearEx;
  function mapBox(): { x0: number; z0: number; w: number; h: number } {
    return player.scene === "gallery"
      ? { x0: -G_W / 2, z0: -G_D / 2, w: G_W, h: G_D }
      : { x0: -HALL_R - 1, z0: -HALL_R - 1, w: 2 * HALL_R + 2, h: 2 * HALL_R + 2 };
  }
  function mapMark(x: number, z: number, text: string, name: string, key: string, act: () => void): void {
    const b = mapBox();
    const el = document.createElement("button");
    el.type = "button";
    el.className = "mk";
    el.textContent = text;
    if (name !== text) el.setAttribute("aria-label", name);
    el.dataset.k = key;
    el.style.left = `${((x - b.x0) / b.w) * 100}%`;
    el.style.top = `${((z - b.z0) / b.h) * 100}%`;
    el.addEventListener("click", () => {
      closeMap(false);
      renderer.domElement.focus({ preventScroll: true });
      act();
    });
    mapPlan.appendChild(el);
  }
  function updateMapDot(): void {
    const d = mapPlan.querySelector("[data-dot]");
    d?.setAttribute(
      "transform",
      `translate(${player.pos.x.toFixed(2)} ${player.pos.z.toFixed(2)}) rotate(${((-player.yaw * 180) / Math.PI).toFixed(1)})`
    );
  }
  function drawMap(): void {
    const b = mapBox();
    const gal = player.scene === "gallery";
    mapPlan.classList.toggle("gallery", gal);
    const shape = gal
      ? `<rect x="${b.x0}" y="${b.z0}" width="${b.w}" height="${b.h}" rx="0.6"/>` +
        EXHIBITS.map((ex) => `<circle cx="${ex.x}" cy="-2" r="1.1" fill="#d4a017" fill-opacity=".35"/>`).join("") +
        `<rect x="-2.5" y="${G_D / 2 - 0.7}" width="5" height="0.7" fill="#d4a017"/>`
      : `<circle cx="0" cy="0" r="${HALL_R}"/><circle cx="0" cy="0" r="2.1" fill="#d4a017" fill-opacity=".35"/>` +
        WINGS.map((w, i) => {
          const a = (i / WINGS.length) * Math.PI * 2 + Math.PI / 2;
          const r = HALL_R - 1.5;
          return `<circle cx="${(Math.cos(a) * r).toFixed(2)}" cy="${(Math.sin(a) * r).toFixed(2)}" r="1.6" fill="${hex(w.color)}"/>`;
        }).join("");
    // Numbers and colours only: no page text goes through innerHTML.
    mapPlan.innerHTML =
      `<svg viewBox="${b.x0} ${b.z0} ${b.w} ${b.h}" aria-hidden="true" focusable="false">` +
      `<g fill="rgba(30,44,74,.6)" stroke="#d4a017" stroke-width="0.3">${shape}</g>` +
      `<g data-dot><circle r="1" fill="#f5d67b" stroke="#0d1b2e" stroke-width="0.3"/>` +
      `<path d="M0 -2.8 L1 -1 L-1 -1 Z" fill="#f5d67b"/></g></svg>`;
    if (gal) {
      EXHIBITS.forEach((ex, i) =>
        mapMark(ex.x, -2, numFmt.format(i + 1), stopName(i), ex.id, () => placeAtStop(i))
      );
      const back = t.gallery_back || "";
      mapMark(0, G_D / 2 - 2, back, back, "back", () => setScene("hall"));
    } else {
      WINGS.forEach((w, i) =>
        mapMark(hallWps[i].x, hallWps[i].z, wingTitle(w.id), doorName(w), w.id, () => jumpTo(hallWps[i]))
      );
    }
    syncMap();
    updateMapDot();
  }
  // Keep the location line and the current marker in step as you move.
  function syncMap(): void {
    const cur = player.scene === "hall" ? nearDoor : curStop();
    mapPlan.querySelectorAll<HTMLButtonElement>(".mk").forEach((b) => {
      if (cur && b.dataset.k === cur.id) b.setAttribute("aria-current", "location");
      else b.removeAttribute("aria-current");
    });
    const here =
      player.scene === "gallery"
        ? nearEx
          ? stopName(EXHIBITS.indexOf(nearEx))
          : locEl.textContent || ""
        : nearDoor
          ? doorName(nearDoor)
          : t.loc_hall || "";
    $("#mapHere").textContent = (t.map_here || "{place}").replace("{place}", here);
  }
  function openMap(): void {
    if (player.scene === "journey") return;
    closeHelp();
    const active = document.activeElement as HTMLElement | null;
    mapReturn = active && !panel.contains(active) && !mapPanel.contains(active) ? active : mapBtn;
    closePanel(false);
    journeyPanel.classList.remove("show");
    drawMap();
    // Sit below the top bar, which wraps to two rows on narrow phones.
    mapPanel.style.top = `${Math.round($("#topbar").getBoundingClientRect().bottom) + 4}px`;
    mapPanel.style.maxHeight = `calc(100vh - ${Math.round($("#topbar").getBoundingClientRect().bottom) + 70}px)`;
    mapPanel.classList.add("show");
    $("#mapTitle").focus({ preventScroll: true });
  }
  function closeMap(restore = true): void {
    if (!mapPanel.classList.contains("show")) return;
    mapPanel.classList.remove("show");
    if (restore) (mapReturn && root.contains(mapReturn) ? mapReturn : mapBtn).focus({ preventScroll: true });
    mapReturn = null;
  }

  /* ---------------- room strip ---------------- */
  const strip = $("#strip");
  const stripItems = $<HTMLUListElement>("#stripItems");
  const stripToggle = $<HTMLButtonElement>("#stripToggle");
  let stripFor: SceneName | null = null;
  function stripItem(key: string, fill: (b: HTMLButtonElement) => void, act: () => void): void {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.k = key;
    fill(b);
    b.addEventListener("click", act);
    li.appendChild(b);
    stripItems.appendChild(li);
  }
  function refreshStrip(): void {
    const journey = player.scene === "journey";
    strip.hidden = journey;
    mapBtn.hidden = journey;
    if (stripFor !== player.scene) {
      stripFor = player.scene;
      stripItems.textContent = "";
      if (player.scene === "hall") {
        WINGS.forEach((w, i) =>
          stripItem(w.id, (b) => {
            const sw = document.createElement("span");
            sw.className = "sw";
            sw.setAttribute("aria-hidden", "true");
            sw.style.background = hex(w.color);
            b.append(sw, wingTitle(w.id));
          }, () => jumpTo(hallWps[i]))
        );
      } else if (player.scene === "gallery") {
        EXHIBITS.forEach((ex, i) =>
          stripItem(ex.id, (b) => (b.textContent = `${numFmt.format(i + 1)} · ${ex.label}`), () => placeAtStop(i))
        );
        stripItem("back", (b) => (b.textContent = t.gallery_back || ""), () => setScene("hall"));
      }
    }
    const cur = player.scene === "hall" ? nearDoor?.id : curStop()?.id;
    stripItems.querySelectorAll<HTMLButtonElement>("button").forEach((b) => {
      if (cur && b.dataset.k === cur) b.setAttribute("aria-current", "location");
      else b.removeAttribute("aria-current");
    });
    if (mapPanel.classList.contains("show")) syncMap();
  }
  listen(stripToggle, "click", (() => {
    const open = stripItems.hidden;
    stripItems.hidden = !open;
    stripToggle.setAttribute("aria-expanded", String(open));
    stripToggle.textContent = (open ? t.strip_hide : t.strip_show) || "";
  }) as EventListener);

  /* ---------------- journey chooser ---------------- */
  function startJourney(j: JourneyView): void {
    journeyPanel.classList.remove("show");
    setScene("journey", j);
  }
  {
    // Journey kinds are Arabic in tour/journeys.yaml: حدث | مكان | زمن.
    const KIND_ORDER = ["حدث", "مكان", "زمن"];
    const KIND_LABEL: Record<string, string> = {
      "حدث": t.kind_event || "Events",
      "مكان": t.kind_place || "Places",
      "زمن": t.kind_time || "Eras",
    };
    const wrap = $("#journeyChips");
    wrap.textContent = ""; // rebuild cleanly if the visitor exits and re-enters
    for (const k of KIND_ORDER) {
      const js = data.journeys.filter((j) => j.kind === k);
      if (!js.length) continue;
      const h3 = document.createElement("h3");
      h3.textContent = KIND_LABEL[k];
      wrap.appendChild(h3);
      const div = document.createElement("div");
      div.className = "jchips";
      for (const j of js) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "jchip";
        const nm = document.createElement("span");
        nm.textContent = j.title;
        const small = document.createElement("small");
        small.textContent = j.sub;
        b.append(nm, small);
        b.addEventListener("click", () => startJourney(j));
        div.appendChild(b);
      }
      wrap.appendChild(div);
    }
  }

  /* ---------------- player: keyboard + drag + touch + tap ---------------- */
  const player: {
    pos: THREE.Vector3;
    yaw: number;
    pitch: number;
    target: THREE.Vector3 | null;
    scene: SceneName;
  } = {
    pos: new THREE.Vector3(0, 1.7, 16),
    yaw: 0,
    pitch: 0,
    target: null,
    scene: "hall",
  };
  const keys: Record<string, boolean> = {};

  // A panel or dialog is open — Enter/Space on its controls activate them
  // natively; the doorway/exhibit shortcuts must not swallow them.
  const exitDlg = $("#exitDlg");
  const dialogOpen = (): boolean =>
    panel.classList.contains("show") ||
    mapPanel.classList.contains("show") ||
    helpPanel.classList.contains("show") ||
    journeyPanel.classList.contains("show") ||
    journeyCard.classList.contains("show") ||
    exitDlg.classList.contains("show");

  listen(window, "keydown", ((e: KeyboardEvent) => {
    if (e.key === "Escape") {
      // Escape closes open panels — focus is never trapped.
      if (exitDlg.classList.contains("show")) {
        closeExit();
        return;
      }
      if (closer.classList.contains("show")) {
        closeCloser();
        return;
      }
      if (mapPanel.classList.contains("show")) {
        closeMap();
        return;
      }
      if (helpPanel.classList.contains("show")) {
        closeHelp();
        return;
      }
      if (panel.classList.contains("show")) {
        closePanel();
        return;
      }
      if (journeyPanel.classList.contains("show")) {
        journeyPanel.classList.remove("show");
        return;
      }
      if (journeyCard.classList.contains("show")) {
        // Dismiss the narration first; the visitor stays in the journey scene.
        setTourCardVisible(journeyCard, false);
        renderer.domElement.focus({ preventScroll: true });
        return;
      }
      return;
    }
    // In the close-up view, arrows turn the model (or move the picture) and + / - zoom.
    if (closer.classList.contains("show")) {
      const k = e.key;
      const arrows: Record<string, [number, number, number, number]> = {
        ArrowLeft: [-STEP, 0, 40, 0],
        ArrowRight: [STEP, 0, -40, 0],
        ArrowUp: [0, 0.2, 0, 40],
        ArrowDown: [0, -0.2, 0, -40],
      };
      if (arrows[k]) {
        e.preventDefault();
        const [y, p, x, v] = arrows[k];
        return closeObj ? turn(y, p) : pan(x, v);
      }
      if (k === "+" || k === "=") return zoomBy(1.25);
      if (k === "-" || k === "\u2212") return zoomBy(0.8);
      return;
    }
    const onControl = !!(e.target as HTMLElement | null)?.closest?.("button, a, input, select, textarea");
    if (e.code === "KeyI" && !e.altKey && !e.ctrlKey && !e.metaKey && player.scene === "gallery") {
      const ex = panel.classList.contains("show") ? EXHIBITS[stopIdx] : nearEx;
      if (canCloser(ex)) return openCloser(ex);
    }
    if (player.scene === "gallery" && !e.altKey && !e.ctrlKey && !e.metaKey) {
      if (e.key === "]") return stepStop(1);
      if (e.key === "[") return stepStop(-1);
      const digit = /^Digit([1-9])$/.exec(e.code);
      if (digit && Number(digit[1]) <= EXHIBITS.length) return placeAtStop(Number(digit[1]) - 1);
      if (e.key === "Enter" && !onControl && nearEx) {
        e.preventDefault();
        return showPanel(nearEx);
      }
    }
    if (player.scene === "hall" && !e.altKey && !e.ctrlKey && !e.metaKey) {
      const digit = /^Digit([1-9])$/.exec(e.code);
      if (digit && hallWps[Number(digit[1]) - 1]) return jumpTo(hallWps[Number(digit[1]) - 1]);
      // The caption promises Enter crosses the doorway you're facing — so it
      // works even while a top-bar or strip button holds focus (e.g. straight
      // after entry or a strip jump). Buttons inside an open dialog keep their
      // native activation; nothing intercepts there.
      if (e.key === "Enter" && nearDoor && (!onControl || !dialogOpen())) {
        e.preventDefault();
        return enterPortal(nearDoor);
      }
    }
    if (e.code === "KeyL" && !e.altKey && !e.ctrlKey && !e.metaKey && !(e.target as HTMLElement | null)?.closest?.("input"))
      return setLook(look === "day" ? "evening" : "day");
    if (e.code === "KeyM" && !e.altKey && !e.ctrlKey && !e.metaKey && player.scene !== "journey")
      return mapPanel.classList.contains("show") ? closeMap() : openMap();
    if (onControl && (e.code === "Space" || e.key === "Enter")) return;
    keys[e.code] = true;
    if (
      ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(
        e.code
      )
    ) {
      e.preventDefault();
    }
    player.target = null;
  }) as EventListener);
  listen(window, "keyup", ((e: KeyboardEvent) => {
    keys[e.code] = false;
  }) as EventListener);

  // Drag-to-look (mouse + touch).
  let dragging = false;
  let px = 0;
  let py = 0;
  let downT = 0;
  let moved = 0;
  const cvs = renderer.domElement;
  cvs.style.touchAction = "none";
  cvs.addEventListener(
    "pointerdown",
    (e) => {
      dragging = true;
      px = e.clientX;
      py = e.clientY;
      downT = performance.now();
      moved = 0;
    },
    { passive: true }
  );
  listen(window, "pointermove", ((e: PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - px;
    const dy = e.clientY - py;
    moved += Math.abs(dx) + Math.abs(dy);
    px = e.clientX;
    py = e.clientY;
    if (e.pointerType === "touch" && joyActive) return; // joystick owns movement
    player.yaw -= dx * 0.0032;
    player.pitch = Math.max(
      -1.25,
      Math.min(1.25, player.pitch - dy * 0.0032)
    );
  }) as EventListener);
  listen(window, "pointerup", ((e: PointerEvent) => {
    const wasTap = dragging && moved < 8 && performance.now() - downT < 350;
    dragging = false;
    if (wasTap && e.target === cvs) handleTap(e.clientX, e.clientY);
  }) as EventListener);

  // Touch joystick.
  let joyActive = false;
  const joyVec = { x: 0, y: 0 };
  const joy = $("#joy");
  const knob = $("#joyKnob");
  function joyMove(e: PointerEvent): void {
    const r = joy.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const m = Math.hypot(dx, dy);
    const max = r.width / 2 - 10;
    if (m > max) {
      dx *= max / m;
      dy *= max / m;
    }
    knob.style.transform = `translate(${dx}px,${dy}px)`;
    joyVec.x = dx / max;
    joyVec.y = dy / max;
    player.target = null;
  }
  const joyEnd = (): void => {
    joyActive = false;
    joyVec.x = joyVec.y = 0;
    knob.style.transform = "translate(0px,0px)";
  };
  listen(joy, "pointerdown", ((e: PointerEvent) => {
    joyActive = true;
    try {
      joy.setPointerCapture(e.pointerId);
    } catch {
      /* pointer capture unsupported */
    }
    joyMove(e);
  }) as EventListener);
  listen(joy, "pointermove", ((e: PointerEvent) => {
    if (joyActive) joyMove(e);
  }) as EventListener);
  listen(joy, "pointerup", joyEnd as EventListener);
  listen(joy, "pointercancel", joyEnd as EventListener);

  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  function handleTap(x: number, y: number): void {
    ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    // Only objects still attached to the scene and in a visible room are targets.
    const shown = (o: THREE.Object3D | null): boolean => {
      for (; o; o = o.parent) {
        if (!o.visible) return false;
        if (o === scene) return true;
      }
      return false;
    };
    const targets = interact
      .filter((i) => shown(i.obj))
      .filter((i) =>
        i.kind === "waypoint"
          ? i.wp.scene === player.scene
          : player.scene === "hall"
            ? i.kind === "portal"
            : i.kind === "exhibit" || i.kind === "back"
      )
      .map((i) => i.obj);
    const hits = ray.intersectObjects(targets, false);
    if (hits.length) {
      const it = interact.find((i) => i.obj === hits[0].object);
      if (it?.kind === "portal") return enterPortal(it.wing);
      if (it?.kind === "exhibit") return showPanel(it.ex);
      if (it?.kind === "back") return setScene("hall");
      if (it?.kind === "waypoint") return jumpTo(it.wp);
    }
    // Smooth walk to the tapped floor point.
    const pt = new THREE.Vector3();
    if (ray.ray.intersectPlane(floorPlane, pt)) {
      if (player.scene === "hall") {
        const lim = HALL_R - 2;
        const r = Math.hypot(pt.x, pt.z);
        if (r > lim) {
          pt.multiplyScalar(lim / r);
          pt.y = 0;
        }
      } else if (player.scene === "gallery") {
        pt.x = Math.max(-G_W / 2 + 1.5, Math.min(G_W / 2 - 1.5, pt.x));
        pt.z = Math.max(-G_D / 2 + 1.5, Math.min(G_D / 2 - 1.5, pt.z));
      } else {
        const r = Math.hypot(pt.x, pt.z);
        if (r > 21) {
          pt.x *= 21 / r;
          pt.z *= 21 / r;
        }
      }
      player.target = pt;
    }
  }

  function updatePlayer(dt: number): void {
    const fwd =
      (keys.KeyW || keys.ArrowUp ? 1 : 0) -
      (keys.KeyS || keys.ArrowDown ? 1 : 0) -
      joyVec.y;
    const str =
      (keys.KeyD || keys.ArrowRight ? 1 : 0) -
      (keys.KeyA || keys.ArrowLeft ? 1 : 0) +
      joyVec.x;
    const sp = 5.2;
    if (fwd || str) {
      player.target = null;
      const sin = Math.sin(player.yaw);
      const cos = Math.cos(player.yaw);
      player.pos.x += (-sin * fwd + cos * str) * sp * dt;
      player.pos.z += (-cos * fwd - sin * str) * sp * dt;
    } else if (player.target) {
      const d = new THREE.Vector3().subVectors(player.target, player.pos);
      d.y = 0;
      if (d.length() < 0.25) player.target = null;
      else {
        d.normalize();
        player.pos.addScaledVector(d, Math.min(sp * dt, d.length()));
      }
    }
    if (player.scene === "hall") {
      const r = Math.hypot(player.pos.x, player.pos.z);
      const max = HALL_R - 2.4;
      if (r > max) {
        player.pos.x *= max / r;
        player.pos.z *= max / r;
      }
      // Walk-through entry: stepping close to a portal enters it.
      const gp = new THREE.Vector3();
      for (const it of interact) {
        if (it.kind !== "portal") continue;
        it.group.getWorldPosition(gp);
        if (Math.hypot(player.pos.x - gp.x, player.pos.z - gp.z) < 2.2) {
          enterPortal(it.wing);
          break;
        }
      }
      let door: Wing | null = null;
      for (const wp of hallWps)
        if (wp.wing && Math.hypot(player.pos.x - wp.x, player.pos.z - wp.z) < 3) door = wp.wing;
      if (door !== nearDoor) {
        nearDoor = door;
        setHint(null);
        setHash(door ? `hall/${door.id}` : "");
        refreshStrip();
      }
    } else if (player.scene === "gallery") {
      player.pos.x = Math.max(
        -G_W / 2 + 1.2,
        Math.min(G_W / 2 - 1.2, player.pos.x)
      );
      player.pos.z = Math.max(
        -G_D / 2 + 1.2,
        Math.min(G_D / 2 - 1.2, player.pos.z)
      );
      if (player.pos.z > G_D / 2 - 2.4 && Math.abs(player.pos.x) < 3)
        setScene("hall");
      let near: Exhibit | null = null;
      for (const ex of EXHIBITS) {
        if (Math.abs(player.pos.x - ex.x) < EX_GAP / 2 && player.pos.z < 4.5) near = ex;
      }
      if (near !== nearEx) {
        nearEx = near;
        setHint(near);
        refreshStrip();
      }
    } else {
      const r = Math.hypot(player.pos.x, player.pos.z);
      const max = 21;
      if (r > max) {
        player.pos.x *= max / r;
        player.pos.z *= max / r;
      }
    }
    camera.position.copy(player.pos);
    camera.rotation.set(player.pitch, player.yaw, 0);
  }

  /* ---------------- panel / journey UI wiring ---------------- */
  listen($<HTMLButtonElement>("#panelClose"), "click", (() => closePanel()) as EventListener);
  listen($<HTMLButtonElement>("#panelPrev"), "click", (() => stepStop(-1)) as EventListener);
  listen($<HTMLButtonElement>("#panelNext"), "click", (() => stepStop(1)) as EventListener);
  listen($<HTMLButtonElement>("#helpBtn"), "click", (() =>
    helpPanel.classList.contains("show") ? closeHelp() : openHelp()) as EventListener);
  listen($<HTMLButtonElement>("#helpClose"), "click", (() => closeHelp()) as EventListener);
  listen(mapBtn, "click", (() =>
    mapPanel.classList.contains("show") ? closeMap() : openMap()) as EventListener);
  listen($<HTMLButtonElement>("#mapClose"), "click", (() => closeMap()) as EventListener);
  listen($<HTMLButtonElement>("#journeyBtn"), "click", (() => {
    closeMap(false);
    journeyPanel.classList.add("show");
  }) as EventListener);
  listen($<HTMLButtonElement>("#journeyClose"), "click", (() =>
    journeyPanel.classList.remove("show")) as EventListener);
  listen($<HTMLButtonElement>("#jBack"), "click", (() =>
    setScene("hall")) as EventListener);
  listen($<HTMLButtonElement>("#jDismiss"), "click", (() => {
    setTourCardVisible(journeyCard, false);
    (renderer.domElement as HTMLElement).focus({ preventScroll: true });
  }) as EventListener);

  listen(window, "resize", (() => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  }) as EventListener);

  // Floating exhibit/wing labels are world-scale sprites, so a long name near a
  // screen edge can run off the viewport. Each frame the clamp caps a label's
  // width at 60% of the screen at its depth, shrinking it further as its anchor
  // nears an edge, and fades it out entirely before it would clip — no label is
  // ever shown half-cut at the frame. It restores to natural size when there's
  // room again.
  const _lv = new THREE.Vector3();
  function clampLabels(): void {
    for (const sp of labelSprites) {
      let shown = true;
      for (let o: THREE.Object3D | null = sp; o; o = o.parent)
        if (!o.visible) {
          shown = false;
          break;
        }
      const m = sp.material as THREE.SpriteMaterial;
      if (!shown) {
        if (m.opacity !== 0) m.opacity = 0;
        continue;
      }
      sp.getWorldPosition(_lv);
      const d = camera.position.distanceTo(_lv);
      if (d < 0.2) continue;
      _lv.project(camera);
      if (_lv.z > 1) {
        if (m.opacity !== 0) m.opacity = 0;
        continue;
      }
      // Fade out as the anchor leaves the frame: full opacity to |x|<=0.85,
      // gone by 1.05 — a label never renders half-clipped at the edge.
      const fade = Math.max(0, Math.min(1, (1.05 - Math.abs(_lv.x)) / 0.2));
      const op = fade * (sp.userData.baseOp ?? 1);
      if (Math.abs(m.opacity - op) > 0.02) m.opacity = op;
      if (fade <= 0) continue;
      const fullW = 2 * d * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
      const room = Math.max(0.15, 1 - Math.abs(_lv.x));
      const maxW = fullW * Math.min(0.6, room * 0.9);
      const w = Math.min(sp.userData.nw as number, maxW);
      if (Math.abs(w - sp.scale.x) > 0.001)
        sp.scale.set(w, ((sp.userData.nh as number) / (sp.userData.nw as number)) * w, 1);
    }
  }

  /* ---------------- animate ---------------- */
  const clock = new THREE.Clock();
  let raf = 0;
  let firstFrame = true;
  let fpsWatch = !lite;
  let fpsFrames = 0;
  function animate(): void {
    raf = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const tsec = clock.elapsedTime;
    if (!REDUCED()) {
      medal.rotation.y = tsec * 0.35;
      medal.position.y = 3.3 + Math.sin(tsec * 1.2) * 0.15;
      dust.rotation.y = tsec * 0.012;
      EXHIBITS.forEach((ex, i) => {
        if (ex.spinObj) ex.spinObj.rotation.y = tsec * (0.4 + i * 0.08);
      });
      portalGroup.children.forEach((p, i) => {
        const door = p.children[1] as THREE.Mesh;
        const m = door.material as THREE.MeshStandardMaterial;
        m.emissiveIntensity = 0.3 + Math.sin(tsec * 2 + i) * 0.12;
      });
    }
    updatePlayer(dt);
    if (player.scene !== "journey") clampLabels();
    if (mapPanel.classList.contains("show")) updateMapDot();
    if (closeScene) {
      // Centre the model in the space above the control bar and fit it there:
      // the camera frames a taller virtual view whose middle is that space.
      const w = innerWidth;
      const h = innerHeight;
      const bar = Math.min($("#closerBar").offsetHeight + 14, h * 0.6);
      const half = Math.tan(THREE.MathUtils.degToRad(20));
      const fit = Math.min(Math.atan(half), Math.atan((half * w) / (h - bar)));
      const d = ((cv.r / Math.sin(fit)) * 1.1) / cv.zoom;
      closeCam.position.set(
        Math.sin(cv.yaw) * Math.cos(cv.pitch) * d,
        Math.sin(cv.pitch) * d,
        Math.cos(cv.yaw) * Math.cos(cv.pitch) * d
      );
      closeCam.lookAt(0, 0, 0);
      closeCam.fov = 2 * THREE.MathUtils.radToDeg(Math.atan((half * (h + bar)) / (h - bar)));
      closeCam.aspect = w / (h + bar);
      closeCam.setViewOffset(w, h + bar, 0, bar, w, h);
      closeCam.updateProjectionMatrix();
      renderer.render(closeScene, closeCam);
    } else renderer.render(scene, camera);
    if (fpsWatch && !lite && !document.hidden) {
      // Measure frames between 1 s and 5 s after the first one.
      if (tsec > 1) fpsFrames++;
      if (tsec > 5) {
        fpsWatch = false;
        if (fpsFrames / (tsec - 1) < 24) offerLite();
      }
    }
    if (firstFrame) {
      firstFrame = false;
      loading.style.display = "none";
      fade.style.opacity = "0";
    }
  }
  player.pos.set(0, 1.7, 16);
  player.yaw = 0;
  camera.position.copy(player.pos);
  camera.rotation.set(0, 0, 0);
  renderer.domElement.setAttribute("role", "img");
  renderer.domElement.tabIndex = 0;
  renderer.domElement.setAttribute("aria-label", t.canvas_label || "");
  refreshStrip();
  animate();

  // Open at the stop named in the link, if any.
  {
    const [kind, id, sub] = decodeURIComponent(location.hash.slice(1)).split("/");
    const wing = WINGS.find((w) => w.id === kind);
    if (wing && stopsOf(wing.id).length) {
      const i = stopsOf(wing.id).findIndex((e) => e.id === id);
      setScene("gallery", wing, i >= 0 ? i : undefined);
      if (sub === "closer" && i >= 0) window.setTimeout(() => openCloser(stopsOf(wing.id)[i]), 800);
    } else if (kind === "journey") {
      const j = data.journeys.find((x) => x.id === id);
      if (j) setScene("journey", j);
    } else if (kind === "hall") {
      const wp = hallWps[WINGS.findIndex((w) => w.id === id)];
      if (wp) {
        player.pos.set(wp.x, 1.7, wp.z);
        player.yaw = wp.yaw;
      }
    }
  }

  /* ---------------- teardown (Exit button) ---------------- */
  let exited = false;
  function teardown(): void {
    if (exited) return;
    exited = true;
    closeCloser(false);
    cancelAnimationFrame(raf);
    cleanups.forEach((fn) => fn());
    // Free GPU resources so a later re-entry starts clean.
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh || (o as THREE.Sprite).isSprite) {
        (mesh as THREE.Mesh).geometry?.dispose();
        const mats = Array.isArray((o as THREE.Mesh).material)
          ? ((o as THREE.Mesh).material as THREE.Material[])
          : [((o as THREE.Mesh).material || (o as THREE.Sprite).material) as THREE.Material];
        mats.forEach((m) => {
          if (!m) return;
          const sm = m as THREE.MeshStandardMaterial;
          if (sm.map) sm.map.dispose();
          if (sm.emissiveMap) sm.emissiveMap.dispose();
          m.dispose();
        });
      }
    });
    try {
      renderer.dispose();
    } catch {
      /* already gone */
    }
    renderer.domElement.remove();
    journeyPanel.classList.remove("show");
    setTourCardVisible(journeyCard, false);
    setTourCardVisible(panel, false);
    helpPanel.classList.remove("show");
    mapPanel.classList.remove("show");
    stripItems.textContent = "";
    $("#toast").classList.remove("show");
    enterCard.classList.remove("hide");
    enterBtn.disabled = false;
    enterBtn.focus();
  }

  return { teardown };
}
