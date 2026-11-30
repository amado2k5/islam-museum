// The painted art's choices (art/painted.ts): which frame the bird and the explorer show, which look each explorer
// choice gives, which files a room asks for, and how a painted object fits a drawn one's frame.
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BIRD_FEET, BIRD_FLY, ROOM_ART, UI_ART, birdFrame, castKeeperFrame, fitProp, talkPose, TALK_FADE, journeySky, keeperFrame, keeperLook, roomFiles } from "../art/painted";

const still = { air: false, gliding: false, running: false, calm: false, t: 0, mood: null, crest: false, peck: false };

describe("the painted bird", () => {
  it("flaps through the six flying frames, and glides on the open-winged one", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 60; i++) seen.add(birdFrame({ ...still, air: true, t: i / 60 }));
    expect([...seen].sort()).toEqual([...BIRD_FLY]);
    expect(birdFrame({ ...still, air: true, gliding: true, t: 0.3 })).toBe("fly-3");
  });
  it("walks through four frames on the ground, and shows the mood it speaks with", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 60; i++) seen.add(birdFrame({ ...still, running: true, t: i / 60 }));
    expect([...seen].sort()).toEqual(["walk-1", "walk-2", "walk-3", "walk-4"]);
    expect(birdFrame({ ...still, mood: "glad" })).toBe("happy");
    expect(birdFrame({ ...still, mood: "think" })).toBe("thinking");
    expect(birdFrame({ ...still, mood: "alarm" })).toBe("surprised");
    expect(birdFrame({ ...still, peck: true })).toBe("peck");
    expect(birdFrame({ ...still, crest: true })).toBe("crest-raised");
    expect(birdFrame(still)).toBe("crest-down");
  });
  it("holds one still pose when movement is kept still: no wing or walk cycling", () => {
    const frames = new Set<string>();
    for (let i = 0; i < 60; i++) {
      frames.add(birdFrame({ ...still, calm: true, air: true, t: i / 60 }));
      frames.add(birdFrame({ ...still, calm: true, running: true, t: i / 60 }));
      frames.add(birdFrame({ ...still, calm: true, mood: "glad", peck: true, t: i / 60 }));
    }
    expect([...frames].sort()).toEqual(["crest-down", "fly-3"]);
  });
  it("knows where the feet are in every ground frame", () => {
    for (let i = 0; i < 40; i++) {
      const f = birdFrame({ ...still, running: i % 2 === 0, t: i / 40, mood: (["glad", "think", "alarm", null] as const)[i % 4]!, peck: i % 5 === 0, crest: i % 3 === 0 });
      expect(f.startsWith("fly-") || BIRD_FEET[f] !== undefined, f).toBe(true);
    }
  });
});

describe("the painted explorer", () => {
  it("gives each choice on the first screen a look: the girl, and a boy by the outfit", () => {
    expect(keeperLook({ kind: 1, skin: 0, outfit: 2, hair: 0 })).toBe("c");
    expect([0, 1, 2].map((outfit) => keeperLook({ kind: 0, skin: 0, outfit, hair: 0 }))).toEqual(["b", "d", "a"]);
  });
  it("steps only while walking, and stands still when movement is kept still", () => {
    expect(keeperFrame(false, 1, false)).toBe("stand");
    expect(keeperFrame(true, 1, true)).toBe("stand");
    expect(keeperFrame(true, 1, false)).toBe("walk-1");
    expect(keeperFrame(true, 4, false)).toBe("walk-2");
  });
});

describe("the painted rooms", () => {
  it("asks for the bird, the explorer and the room's own files, and every one is in the art manifest", () => {
    const manifest = JSON.parse(readFileSync(new URL("../../../../art/manifest.json", import.meta.url), "utf8")) as { assets: { id: string; files: { path: string }[] }[] };
    const art = new Set(manifest.assets.find((a) => a.id === "hudhud/art")!.files.map((f) => f.path));
    for (const scene of [...Object.keys(ROOM_ART), "no-such-room"]) {
      const files = roomFiles(scene, { kind: 0, skin: 0, outfit: 1, hair: 0 });
      for (const url of Object.values(files)) {
        const path = url.slice(url.indexOf("hudhud/"));
        expect(art.has(path), path).toBe(true);
      }
      const room = ROOM_ART[scene];
      expect("pa:door-closed" in files).toBe(!!room);
      expect("pa:background-far" in files).toBe(!!room?.backdrop);
      expect("pa:background-mid" in files).toBe(!!room?.mid);
    }
  });
  it("gives every room of the journey its painted art, under the scene's own key", () => {
    const keys = readdirSync(new URL("../scenes/", import.meta.url))
      .map((f) => /super\("([a-z]+)"/.exec(readFileSync(new URL(`../scenes/${f}`, import.meta.url), "utf8"))?.[1])
      .filter((k): k is string => !!k);
    expect(keys.length).toBe(13);
    expect(Object.keys(ROOM_ART).sort()).toEqual([...keys].sort());
  });
  it("gives the talk painted faces: the bird's, the explorer's, and the figure's where one has come", () => {
    const files = roomFiles("jazari", { kind: 1, skin: 0, outfit: 0, hair: 0 });
    expect(Object.keys(files).filter((k) => k.startsWith("pa:face:")).sort()).toEqual(["pa:face:apprentice", "pa:face:hudhud", "pa:face:jazari", "pa:face:keeper"]);
    expect(files["pa:face:keeper"]).toMatch(/keeper\/c-portrait\.webp$/);
  });
  it("puts each painted face on a speaker the room really has", () => {
    for (const [scene, room] of Object.entries(ROOM_ART)) {
      const code = readFileSync(new URL(`../scenes/${scene}.ts`, import.meta.url), "utf8");
      for (const speaker of Object.keys(room.faces ?? {})) expect(code.includes(`urls.${speaker} = portrait(`), `${scene}: ${speaker}`).toBe(true);
    }
  });
  it("has a sky for every world of the Atlas, the page's painted pieces, and every animal's box inside its picture", () => {
    const manifest = JSON.parse(readFileSync(new URL("../../../../art/manifest.json", import.meta.url), "utf8")) as { assets: { id: string; files: { path: string }[] }[] };
    const art = new Set(manifest.assets.find((a) => a.id === "hudhud/art")!.files.map((f) => f.path));
    const path = (url: string) => url.slice(url.indexOf("hudhud/"));
    for (let w = 1; w <= 10; w++) expect(art.has(path(journeySky(w))), `sky ${w}`).toBe(true);
    for (const make of Object.values(UI_ART)) expect(art.has(path(make())), make()).toBe(true);
    for (const room of Object.values(ROOM_ART))
      for (const sp of Object.values(room.sprites ?? {})) expect(sp.box.x >= 0 && sp.box.y >= 0 && sp.box.x + sp.box.w <= 1254 && sp.box.y + sp.box.h <= 1254).toBe(true);
  });
  it("fits a painted object inside the drawn one's frame, standing on its bottom edge", () => {
    const at = fitProp({ x: 0, y: 0, w: 100, h: 200 }, 80, 80);
    expect(at).toEqual({ x: 20, y: 0, w: 40, h: 80 });
    const wide = fitProp({ x: 0, y: 0, w: 200, h: 100 }, 80, 80);
    expect(wide.y + wide.h).toBe(80);
    expect(wide.w).toBe(80);
  });
});

describe("a speaker's gestures", () => {
  it("opens with a gesture, then rests and gestures in turn, each pose held a second or more", () => {
    for (const seed of [1, 2, 3, 7]) {
      expect(talkPose(0, seed)).toBe("talk-a");
      let last = talkPose(0, seed);
      let since = 0;
      const held: number[] = [];
      const seen = new Set<string>();
      for (let ms = 10; ms <= 20000; ms += 10) {
        const p = talkPose(ms / 1000, seed);
        seen.add(p);
        if (p !== last) {
          held.push(ms / 1000 - since);
          since = ms / 1000;
          last = p;
        }
      }
      // No more five swaps a second: every pose is held at least a second, at most 1.6.
      expect(held.length).toBeGreaterThan(8);
      for (const s of held) expect(s).toBeGreaterThanOrEqual(0.99);
      for (const s of held) expect(s).toBeLessThanOrEqual(1.61);
      expect([...seen].sort()).toEqual(["rest", "talk-a", "talk-b"]);
    }
    // Two speakers are not in step.
    const a = Array.from({ length: 100 }, (_, i) => talkPose(i / 5, 2)).join();
    const b = Array.from({ length: 100 }, (_, i) => talkPose(i / 5, 3)).join();
    expect(a).not.toBe(b);
    expect(TALK_FADE).toBeGreaterThan(0.1);
    expect(TALK_FADE).toBeLessThan(0.3);
  });
  it("gives the explorer the same calm talking, still when movement is kept still", () => {
    expect(castKeeperFrame(false, 0, false, true, 0)).toBe("talk-a");
    expect(["idle", "talk-a", "talk-b"]).toContain(castKeeperFrame(false, 0, false, true, 1.5));
    expect(castKeeperFrame(false, 0, true, true, 0)).toBe("idle");
    expect(castKeeperFrame(false, 0, false, false, 3)).toBe("idle");
  });
});
