// Starts and stops Phaser. One game, one room at a time (the workshop, or al-Jazari's workshop); the canvas is sized to the device up to the limit the chosen effects
// preset allows, and Phaser's own keyboard, gamepad and audio are left off: the page has its own (input/, audio/),
// so that the same input code serves the canvas and the accessible page around it.
import * as Phaser from "phaser";
import { WORLD } from "../content/workshop";
import type { Quality } from "../save/save";
import { QUALITY, type RoomHost, type RoomScene } from "../scenes/room";
import { WorkshopScene, type SceneHost } from "../scenes/workshop";

export interface Running<S extends RoomScene = WorkshopScene> {
  game: Phaser.Game;
  scene(): S | null;
  /** Calls to the graphics card in the last frame, counted only when asked for (?perf=1). */
  drawCalls(): number | null;
  stop(): void;
}

export interface StartOptions {
  perf: boolean;
  onLost(): void;
  onRestored(): void;
}
/** Starts the flying scene: Ibn al-Haytham's workshop. */
export function start(parent: HTMLElement, host: SceneHost, quality: Quality, opts: StartOptions): Running<WorkshopScene> {
  return startRoom(parent, host, quality, opts, "workshop", WorkshopScene);
}
/** Starts a room on the room engine (scenes/room.ts), under its own scene key. */
export function startRoom<S extends RoomScene<H>, H extends RoomHost>(parent: HTMLElement, host: H, quality: Quality, opts: StartOptions, key: string, Scene: new () => S): Running<S> {
  // As many pixels as the stage really shows, up to the limit of the chosen effects: never more than it can show.
  const shown = ((parent.clientWidth || WORLD.view.width) * (window.devicePixelRatio || 1)) / WORLD.view.width;
  const ratio = Math.min(Math.max(1, shown), QUALITY[quality].pixelRatio);
  // Phaser adds listeners when a game starts that it never removes when the game is destroyed: "visibilitychange" on
  // the page, "contextmenu" and "wheel" on its canvas. So every room opened left them behind (the four-hour soak of
  // 30 November 2026 counted them growing for ever). Those added to the page or to a canvas while the game starts are
  // noted here and removed when the room stops.
  const noted: Array<[EventTarget, string, EventListenerOrEventListenerObject, boolean | EventListenerOptions | undefined]> = [];
  const proto = EventTarget.prototype;
  const realAdd = proto.addEventListener;
  const noting = function (this: EventTarget, type: string, fn: EventListenerOrEventListenerObject | null, o?: boolean | AddEventListenerOptions) {
    if (fn && (this === document || this instanceof HTMLCanvasElement)) noted.push([this, type, fn, typeof o === "object" ? { capture: o.capture } : o]);
    return realAdd.call(this, type, fn as EventListenerOrEventListenerObject, o);
  };
  proto.addEventListener = noting;
  const stopNoting = () => {
    if (proto.addEventListener === noting) proto.addEventListener = realAdd;
  };
  const game = new Phaser.Game({
    type: Phaser.WEBGL,
    parent,
    width: Math.round(WORLD.view.width * ratio),
    height: Math.round(WORLD.view.height * ratio),
    backgroundColor: "#081530",
    banner: false,
    disableContextMenu: true,
    audio: { noAudio: true },
    input: { keyboard: false, gamepad: false, mouse: true, touch: true },
    render: { antialias: true, powerPreference: "high-performance" },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    fps: { target: 60 },
  });
  game.scene.add(key, Scene, true, { host });
  // Phaser adds its page listener after READY, when the game starts its loop: noting stops at the first step.
  game.events.once(Phaser.Core.Events.POST_STEP, stopNoting);

  let calls: number | null = null;
  let counting = 0;
  if (opts.perf) {
    game.events.once(Phaser.Core.Events.READY, () => {
      const gl = game.canvas.getContext("webgl2") ?? game.canvas.getContext("webgl");
      if (!gl) return;
      for (const name of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"] as const) {
        const real = (gl as unknown as Record<string, (...a: unknown[]) => unknown>)[name];
        if (typeof real !== "function") continue;
        (gl as unknown as Record<string, unknown>)[name] = function (this: unknown, ...a: unknown[]) {
          counting++;
          return real.apply(gl, a);
        };
      }
      game.events.on(Phaser.Core.Events.POST_RENDER, () => {
        calls = counting;
        counting = 0;
      });
    });
  }
  const lost = (e: Event) => {
    e.preventDefault();
    opts.onLost();
  };
  const restored = () => opts.onRestored();
  game.canvas?.addEventListener("webglcontextlost", lost);
  game.canvas?.addEventListener("webglcontextrestored", restored);
  return {
    game,
    scene: () => (game.scene.isActive(key) || game.scene.isPaused(key) ? (game.scene.getScene(key) as S) : null),
    drawCalls: () => calls,
    stop: () => {
      game.canvas?.removeEventListener("webglcontextlost", lost);
      game.canvas?.removeEventListener("webglcontextrestored", restored);
      game.destroy(true);
      stopNoting();
      for (const [target, type, fn, o] of noted.splice(0)) target.removeEventListener(type, fn, o);
    },
  };
}
