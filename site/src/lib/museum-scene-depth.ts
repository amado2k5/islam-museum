// Deliberate presentation-only chapters. Do not add an interactive camera,
// calendar, map or explorer merely because its container happens to fit.
export const SCENE_DEPTH_IDS: readonly string[] = [
  "museum-entrance", "museum-discovery", "museum-today", "museum-world", "museum-art",
];

export function sceneDepthFits(width: number, height: number, header: number, body: number, trail: number): boolean {
  if (![width, height, header, body, trail].every(Number.isFinite)) return false;
  return width >= 1101 && height >= 650 && header >= 0 && body > 0 && trail >= 0
    // offsetHeight rounds to integer pixels; the two-pixel tolerance accounts
    // for that measurement, not an allowance to crop text or hide controls.
    && body + trail <= height - header + 2;
}
