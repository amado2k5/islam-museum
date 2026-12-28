import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import YAML from "yaml";
import { MUQATTAAT_COMBINATIONS, MUQATTAAT_INTERPRETATIONS, checkMuqattaatArithmetic, muqattaatInterpretationsFor } from "./muqattaat.js";

const passageNode = (sura: number, aya: number) => {
  const data = YAML.parse(readFileSync(`data/passage/quran-${sura}-${aya}.yaml`, "utf8"));
  return { id: data.id, class: "passage", data };
};

describe("muqattaat interpretation catalogue", () => {
  it("has unique entries, valid frames and valid combination targets", () => {
    const ids = MUQATTAAT_INTERPRETATIONS.map((i) => i.id);
    const combos = new Set(MUQATTAAT_COMBINATIONS.map((c) => c.slug));
    const frames = new Set(["early", "classical", "sufi", "modern-muslim", "academic", "numerical"]);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThanOrEqual(69);
    for (const entry of MUQATTAAT_INTERPRETATIONS) {
      expect(frames.has(entry.frame)).toBe(true);
      expect(entry.who.ar.length).toBeGreaterThan(0);
      expect(entry.who.en.length).toBeGreaterThan(0);
      expect(entry.position.ar.length).toBeGreaterThan(0);
      expect(entry.position.en.length).toBeGreaterThan(0);
      expect(entry.sources.length).toBeGreaterThan(0);
      expect(entry.sources.every((s) => s.startsWith("source/"))).toBe(true);
      for (const combo of entry.combos ?? []) expect(combos.has(combo)).toBe(true);
    }
  });

  it("puts combination-specific reports before the general chronological catalogue", () => {
    const qaf = muqattaatInterpretationsFor("qaf");
    const khy = muqattaatInterpretationsFor("kaf-ha-ya-ain-sad");
    expect(qaf[0].id).toBe("qaf-emerald-mountain");
    expect(qaf.some((i) => i.id === "kaheel-qaf")).toBe(true);
    expect(khy.some((i) => i.id === "dahhak-kaf-ha-ya")).toBe(true);
    expect(khy.some((i) => i.id === "kaheel-kaf-ha-ya")).toBe(true);
    for (const entries of [qaf, khy]) {
      const firstGeneral = entries.findIndex((i) => !i.combos);
      expect(entries.slice(firstGeneral).every((i) => !i.combos)).toBe(true);
    }
    expect(qaf.some((i) => i.id === "kaheel-kaf-ha-ya")).toBe(false);
    expect(khy.some((i) => i.id === "kaheel-qaf")).toBe(false);
  });

  it("reproduces the countable claims against the frozen Tanzil passage records", () => {
    const nodes = [
      ...Array.from({ length: 53 }, (_, i) => passageNode(42, i + 1)),
      ...Array.from({ length: 45 }, (_, i) => passageNode(50, i + 1)),
      ...[30, 31, 32, 33].map((aya) => passageNode(19, aya)),
    ];
    expect(checkMuqattaatArithmetic(nodes)).toEqual({
      qaf: { q42: 57, q50: 57, total: 114 },
      jesusSpeech: { words: 33, counts: { kaf: 4, ha: 3, ya: 18, ain: 6, sad: 2 }, total: 33 },
    });
  });
});
