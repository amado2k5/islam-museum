// DIVE's page: loads the compiled ocean, starts the stage and hands the frame loop to the layers.
// (First light: the sea, the floor and a free camera. The records, the instruments and the words come next.)
import { Terrain } from "./data/terrain";
import type { Chunk, WorldIndex, WorldManifest } from "./data/types";
import { QUALITY, Stage, type Pose, type Tier } from "./view/stage";
import { furnish } from "./view/gardens";
import { Landmarks } from "./view/landmarks";
import { Things } from "./view/things";

interface Hook {
  ready: boolean;
  error?: string;
  stage?: Stage;
  setPose(p: Partial<Pose> & { above?: number }): Promise<void> | void;
  freeze(t: number | null): void;
  frame(): void;
  info(): unknown;
}
declare global {
  interface Window {
    __DV__?: Hook;
  }
}

const query = new URLSearchParams(location.search);
const boot = document.getElementById("boot")!;
const bootText = document.getElementById("boot-text")!;
const canvas = document.getElementById("sea") as HTMLCanvasElement;
/** Where the compiled ocean is served from: beside the page while developing, a snapshot folder in a release. */
const DATA = (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_DIVE_DATA ?? "./data/generated/";

async function start(): Promise<void> {
  bootText.textContent = "…";
  const world = (await (await fetch(`${DATA}world.json`)).json()) as WorldManifest;
  const terrain = new Terrain(world.seed, world.clusters);
  const tier = (query.get("q") as Tier | null) ?? "high";
  const stage = await Stage.create(canvas, terrain, { quality: QUALITY[tier] ?? QUALITY.high, seed: world.seed, comfort: query.has("comfort") });
  const index = (await (await fetch(`${DATA}index.json`)).json()) as WorldIndex;
  const sight = Math.min(190, stage.quality.reach * 0.45);
  const recordNo = new Map(index.ids.map((id, i) => [id, i]));
  const landmarks = new Landmarks(world.signatures, (id) => recordNo.get(id) ?? -1, stage.medium);
  const things = new Things(index, stage.medium, sight, new Set(landmarks.list.map((l) => l.record).filter((i) => i >= 0)));
  const { index: furniture, gardens } = furnish(world.clusters, terrain, world.seed);
  const props = new Things(furniture, stage.medium, sight);
  stage.scene.add(things.group, props.group, landmarks.group);
  // the Stacks are shelved the first time the diver comes within sight of the great hall
  const hall = world.signatures.find((s) => s.key === "great-hall");
  let stacks: Promise<void> | null = null;
  const shelve = (x: number, z: number): Promise<void> | null => {
    if (!hall || stacks || Math.hypot(hall.p[0] - x, hall.p[2] - z) > 520) return stacks;
    const keys = world.chunks.filter((c) => c.spines > 0).map((c) => c.key);
    stacks = Promise.all(keys.map(async (k) => (await (await fetch(`${DATA}chunks/${k}.json`)).json()) as Chunk)).then((chunks) => landmarks.shelve(chunks.flatMap((c) => c.spines ?? [])));
    return stacks;
  };
  const place = (): void => {
    things.update(pose.x, pose.y, pose.z);
    props.update(pose.x, pose.y, pose.z);
    landmarks.update(pose.x, pose.y, pose.z, sight);
    void shelve(pose.x, pose.z);
  };
  const pose: Pose = { x: 0, y: -6, z: 60, yaw: 0, pitch: 0.2 };
  const num = (k: string, v: number) => (query.has(k) ? Number(query.get(k)) : v);
  pose.x = num("x", pose.x);
  pose.y = num("y", pose.y);
  pose.z = num("z", pose.z);
  pose.yaw = (num("yaw", 0) * Math.PI) / 180;
  pose.pitch = (num("pitch", 12) * Math.PI) / 180;
  let frozen: number | null = query.has("t") ? Number(query.get("t")) : null;
  let last = performance.now();
  const keys = new Set<string>();
  addEventListener("keydown", (e: KeyboardEvent) => keys.add(e.code));
  addEventListener("keyup", (e: KeyboardEvent) => keys.delete(e.code));
  let drag: { x: number; y: number } | null = null;
  canvas.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointerup", () => (drag = null));
  canvas.addEventListener("pointermove", (e) => {
    if (!drag) return;
    pose.yaw += (e.clientX - drag.x) * 0.004;
    pose.pitch = Math.max(-1.5, Math.min(1.5, pose.pitch - (e.clientY - drag.y) * 0.004));
    drag = { x: e.clientX, y: e.clientY };
  });
  addEventListener("resize", () => stage.resize());
  const step = (dt: number) => {
    const f = (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) - (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0);
    const s = (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0) - (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0);
    const u = (keys.has("Space") || keys.has("KeyE") ? 1 : 0) - (keys.has("KeyC") || keys.has("KeyQ") ? 1 : 0);
    const v = (keys.has("ShiftLeft") ? 22 : 7) * dt;
    const cp = Math.cos(pose.pitch);
    pose.x += (Math.sin(pose.yaw) * cp * f + Math.cos(pose.yaw) * s) * v;
    pose.z += (-Math.cos(pose.yaw) * cp * f + Math.sin(pose.yaw) * s) * v;
    pose.y += (Math.sin(pose.pitch) * f + u) * v;
    pose.y = Math.max(stage.floorAt(pose.x, pose.z) + 1.2, Math.min(3, pose.y));
  };
  const frame = (now: number) => {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (frozen === null) stage.time += dt;
    else stage.time = frozen;
    step(dt);
    stage.setPose(pose);
    place();
    stage.render(dt);
  };
  stage.setPose(pose);
  place();
  stage.fillFloor();
  stage.settle();
  window.__DV__ = {
    ready: false,
    stage,
    setPose: (p) => {
      Object.assign(pose, p);
      // `above`: metres over the sea surface as it stands at this moment, instead of a height on the map
      const above = (p as { above?: number }).above;
      if (above !== undefined) { stage.time = frozen ?? stage.time; pose.y = stage.surfaceAt(pose.x, pose.z).y + above; }
      stage.setPose(pose);
      place();
      stage.fillFloor();
      stage.settle();
      return (shelve(pose.x, pose.z) ?? Promise.resolve()).then(() => place());
    },
    freeze: (t) => (frozen = t),
    frame: () => frame(performance.now()),
    info: () => ({ ...stage.info(), pose, world: world.digest.slice(0, 16), records: world.counts.records, near: things.near.length, props: props.near.length, gardens: gardens.length, landmarkTriangles: landmarks.triangles }),
  };
  stage.renderer.setAnimationLoop((now: number) => {
    frame(now);
    if (!window.__DV__!.ready) {
      window.__DV__!.ready = true;
      boot.classList.add("leaving");
      setTimeout(() => (boot.hidden = true), 950);
    }
  });
}

start().catch((e: unknown) => {
  const message = e instanceof Error ? `${e.message}\n${e.stack ?? ""}` : String(e);
  window.__DV__ = { ready: false, error: message, setPose: () => {}, freeze: () => {}, frame: () => {}, info: () => ({ error: message }) };
  bootText.textContent = message;
  console.error(e);
});
