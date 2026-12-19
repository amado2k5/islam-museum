// The appearance a reader brings from the museum.
//
// The museum, the School and this site are three sites, and a browser keeps each one's settings apart: this
// site cannot read the appearance chosen at the museum. So the museum adds it to its links here, in the
// fragment (`#theme=light`), which is never sent to a server. The first-paint script in `tools/lib/pages.mjs`
// shows it and takes it out of the address; `main.ts` saves it. Both follow the rule below.
//
// A reader who opens this site on its own, with no such fragment, is not touched by any of this.

/** What the museum can send: its four choices. Sepia is this site's own and never arrives. */
export const BROUGHT = ["system", "light", "dark", "white"];
const OWN = ["light", "dark", "white", "sepia"];

/**
 * The reader's choice after arriving from the museum, or null when it stays as it is.
 *
 * The museum's appearance is taken only when this site would otherwise open in the opposite of it: dark
 * where the museum is light, or light where the museum is dark. A reader whose choice here already agrees
 * keeps it, so Sepia and White outlast a visit to a light museum. The museum's White is always taken:
 * it is a choice of surface, and this site has the same one.
 */
export function arriving(current: string | undefined, brought: unknown, deviceDark: boolean): string | null {
  if (typeof brought !== "string" || !BROUGHT.includes(brought)) return null;
  const now = OWN.includes(current || "") ? current! : "system";
  const dark = (look: string): boolean => look === "dark" || (look === "system" && deviceDark);
  return (brought === "white" ? now !== "white" : dark(brought) !== dark(now)) ? brought : null;
}
