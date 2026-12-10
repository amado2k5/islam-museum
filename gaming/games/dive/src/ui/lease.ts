// One dive at a time in this browser (the fifth outside review, D5-08). Two tabs each building and drawing the whole
// sea can ask more of the machine than it has, and in testing a second DIVE page started while a first was running
// never finished starting. So a dive holds a lock of this site's own (the Web Locks API: it is local to the browser
// and the site, and tells no one anything) for as long as its tab is open. A second tab finds the lock held and asks
// the visitor whether to move the dive to it; if they do, it takes the lock, and the first tab stops drawing, lets go
// of its graphics and says where the dive went. Where a browser has no Web Locks, every tab dives, as before.

const NAME = "islam-museum-dive";
/** set by the button "Dive here instead" before the reload, so that the next start takes the lock from the other tab */
const HERE = "dive.here";

export type Lease = "held" | "busy" | "none";

interface Locks {
  request(name: string, options: { ifAvailable?: boolean; steal?: boolean }, callback: (lock: unknown) => Promise<void>): Promise<void>;
}

/** Ask for the dive. `taken` is called if another tab later takes it from this one. A lock still held is asked for
 * again for two seconds before the dive is called busy: a page reloaded in the same tab (to start again, or to build
 * the sea at another level) can start before the browser has let go of the lock its last page held. */
export async function takeLease(taken: () => void, patience = 2000): Promise<Lease> {
  const locks = (navigator as unknown as { locks?: Locks }).locks;
  if (!locks) return "none";
  let steal = false;
  try {
    steal = sessionStorage.getItem(HERE) === "1";
    sessionStorage.removeItem(HERE);
  } catch {
    /* no storage: the lock is asked for in the ordinary way */
  }
  const until = performance.now() + patience;
  for (;;) {
    const got = await ask(locks, steal, taken);
    if (got !== "busy" || performance.now() >= until) return got;
    await new Promise((r) => setTimeout(r, 200));
  }
}

function ask(locks: Locks, steal: boolean, taken: () => void): Promise<Lease> {
  return new Promise<Lease>((answer) => {
    locks
      .request(NAME, steal ? { steal: true } : { ifAvailable: true }, async (lock) => {
        if (!lock) {
          answer("busy");
          return;
        }
        answer("held");
        // held for as long as the tab lives
        await new Promise<void>(() => {});
      })
      .catch((e: unknown) => {
        // a lock taken by another tab ends this one's request with an AbortError
        if ((e as { name?: string } | null)?.name === "AbortError") taken();
        else answer("none");
      });
  });
}

/** Reload this tab to dive here, taking the dive from the other tab. */
export function diveHere(): void {
  try {
    sessionStorage.setItem(HERE, "1");
  } catch {
    /* without storage the lock cannot be taken across the reload: the other tab must be closed instead */
  }
  location.reload();
}
